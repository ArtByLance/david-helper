# Passive daily cues branch

This is David’s standalone, noninteractive daily cue display. It is a separate
app from the existing PC movie-watching app. Do not treat this checkout as that
app or carry movie-player features or requirements into this project.

This checkout is on `passive-door-display`. The original Shelves folder is unchanged.
The home page displays the door helper’s default cues with no tap prompt, click
navigation, or keyboard controls. It refreshes every minute using the shared
schedule and meal logic, including nighttime reminders.

Preview: run `python3 -m http.server 8001` in this folder, then open
http://localhost:8001/. Use `?debugNow=2026-03-04T10:20:00` to preview a time.

The commit immediately before these changes preserves the current Shelves snapshot.

---

# David's Stuff

A portrait tablet companion app for David.

The app is meant to feel like one familiar physical place: David's personal shelf unit. The home screen shows three shelves:

- Today Shelf
- Shows Shelf
- Books Shelf

Tapping a shelf expands it. Books and shows come off the shelf before David chooses `READ`, `WATCH`, or `PUT BACK`.

## Local development

From the project folder:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

The production door-helper route is:

```text
https://davidsshelves.netlify.app/helper/door
```

Python's basic local server does not provide Netlify's route fallback. Use this
equivalent local preview URL:

```text
http://localhost:8000/?helper=door
```

### Test a fake point in time

```text
http://localhost:8000/?debugNow=2026-03-04T10:20:00
```

Combine `helper=door` and `debugNow` to test helper messages at a specific time.

## Netlify Deployment

Production URL:

```text
https://davidsshelves.netlify.app/
```

This is a static Netlify deploy from the repo root. The deployment includes:

- `_redirects` so `/today`, `/shows`, `/books`, and refreshes fall back to `index.html`.
- `_headers` and `robots.txt` so the family utility stays out of search indexes.
- `sw.js` and `manifest.webmanifest` so the tablet keeps the app shell and media assets cached after first load.
- `netlify/functions/voice-monkey.js` so the browser can launch shows without exposing the VoiceMonkey token.

Set this Netlify environment variable before switching `data/config.json` from `OFFSITE` to `LIVE`:

```text
VOICEMONKEY_TOKEN
```

Optional override:

```text
VOICEMONKEY_ENDPOINT
```

### Tablet performance mode

Old/low-power tablets automatically use lite rendering. You can force it and
save the preference on the tablet with:

```text
https://davidsshelves.netlify.app/?perf=lite
```

To force the full renderer again:

```text
https://davidsshelves.netlify.app/?perf=full
```

## Current Structure

- `index.html` provides the kiosk-safe portrait stage and compact meal timer.
- `js/main.js` owns app state, shelf expansion, reader flow, watch handoff, and meal timing.
- `data/schedule/01-daily.json`, `02-weekly.json`, and `03-monthly.json` are the only schedule sources for meals, helper events, and Today cards.
- `js/playback.js` contains the playback abstraction and current VoiceMonkey adapter.
- `css/layout.css` and `css/text.css` define the physical shelf, paper, and card styling.
- `data/shows.json` owns the show shelf categories, art ids, and VoiceMonkey commands.
- `netlify/functions/voice-monkey.js` owns the private VoiceMonkey token handoff.

## Meal Timer

The persistent meal timer shows the next event marked as a meal in the merged
daily, weekly, and monthly JSON schedule.

Meals use two-hour serving windows. During the first hour the timer says the
current meal is being served and names the following meal. During the second
hour it returns to the normal next-meal countdown.

After supper it shows `REST WHEN READY`.

## Playback

The shelf UI calls `launchVideoItem(item)`. In `OFFSITE` mode it shows the Netlify Function URL on the handoff note for testing. In `LIVE` mode it calls the Netlify Function, which adds `VOICEMONKEY_TOKEN` server-side and triggers VoiceMonkey.

## Day and night scenery

Daytime preview: http://localhost:8001/?debugNow=2026-12-04T10:00:00
Nighttime preview: http://localhost:8001/?debugNow=2026-12-04T22:00:00
Remove debugNow to return to the live clock. Quiet hours are 21:00–06:00.

Generated with the built-in imagegen tool. Assets are saved in
`assets/scenes/passive-sunny-day.png` and `assets/scenes/passive-moonlit-night.png`.

Day prompt: photorealistic portrait background, pale blue sky, soft clouds, warm
sunshine at upper right, distant meadow at bottom, washed-out high-key pastels,
almost-white quiet center for dark text; no people, lettering, clocks, or UI.

Night prompt: photorealistic portrait background, nearly black sky, sparse stars,
soft crescent moon at upper right, quiet black center for white cues and a red stop
sign; no people, lettering, UI, or dramatic galaxy.

### Background revision 2

Built-in imagegen edits saved to `assets/scenes/passive-sunny-day-v2.png`
and `assets/scenes/passive-moonlit-night-v2.png`; originals retained.
Day edit prompt: preserve meadow and clouds, make sky more blue, move sun about
100 screen pixels down and make it brighter with a recognizable glowing disc.
Night edit prompt: preserve black sky and crescent, add clearly visible stars,
move moon about 50 screen pixels down and left, keep center quiet for cues.
Night layout: enlarged raised-hand sign and STOP heading above a smaller,
lower bedtime text block.

### Evening cues

`data/config.json` → `helper.eveningStart` sets the dark scenery transition
(default `17:00`). `helper.bedtimeReference` is an adjustable approximation
(default `20:00`), never a displayed deadline. Within about 2½ hours of that
reference, the cue says “Bedtime in about 2 hours,” then “Bedtime in about an
hour” within 90 minutes, then “It’s about time for bed” within 30 minutes.
The overnight stop reminder and minute refresh remain active.

Evening preview: http://localhost:8001/?debugNow=2026-12-14T19:00:00
