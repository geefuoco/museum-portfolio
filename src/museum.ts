import { createPlaque } from "./plaque";
import { openStation } from "./station";
import { showWalkHint } from "./walk-hint";
import { fixtureRoomFrame, fixtureRoomLighting } from "./fixture-room";
import { WebGLRenderer, WebGLUnavailableError } from "./render/webgl-renderer";

function showWebGLMissing(canvas: HTMLCanvasElement): void {
  canvas.hidden = true;
  const message = document.getElementById("webgl-missing");
  if (message) {
    message.hidden = false;
  }
}

function startMuseum(canvas: HTMLCanvasElement): void {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer(canvas);
  } catch (error) {
    if (error instanceof WebGLUnavailableError) {
      showWebGLMissing(canvas);
      return;
    }
    throw error;
  }
  renderer.draw(fixtureRoomFrame(), fixtureRoomLighting());
  canvas.dataset.ready = "true";
}

const canvas = document.getElementById("museum");
const dialog = document.getElementById("plaque");
if (canvas instanceof HTMLCanvasElement && dialog instanceof HTMLDialogElement) {
  if (new URLSearchParams(location.search).has("fixture")) startMuseum(canvas);
  else {
    canvas.classList.add("station");
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application");
    canvas.setAttribute(
      "aria-label",
      "The Lamplight Museum. Walk with arrow keys or WASD. Press E or Enter at a Display to open its Plaque.",
    );
    const hint = document.getElementById("walk-hint");
    let fadeHint = () => {};
    void openStation(canvas, createPlaque(dialog, canvas), () => fadeHint())
      .then(() => {
        if (hint) fadeHint = showWalkHint(hint);
      })
      .catch((error) => {
        console.error(error);
        startMuseum(canvas);
      });
  }
}
