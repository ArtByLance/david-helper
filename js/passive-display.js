// Keep the existing K102 portrait canvas at 800 × 1280 (5:8).
// Center the scaled canvas using its visible size, not its unscaled box.
function fitStageToViewport() {
  const shell = document.getElementById("app-shell");
  const stage = document.getElementById("tv-stage");
  const scale = Math.min(shell.clientWidth / 800, shell.clientHeight / 1280);
  stage.style.position = "absolute";
  stage.style.left = `${(shell.clientWidth - 800 * scale) / 2}px`;
  stage.style.top = `${(shell.clientHeight - 1280 * scale) / 2}px`;
  stage.style.transform = `scale(${scale})`;
  shell.style.position = "relative";
  shell.style.background = "#252525";
}
import { startDoorHelper } from "./helper-door.js";

window.addEventListener("resize", fitStageToViewport);
fitStageToViewport();
startDoorHelper().catch((error) => {
  console.error("Unable to load daily cues", error);
  document.getElementById("app-main").textContent =
    "Today’s reminders could not load. Please ask for help.";
});
