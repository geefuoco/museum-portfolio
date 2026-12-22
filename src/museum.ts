import { openMuseum } from "./open-museum";
import { fixtureRoomFrame, fixtureRoomLighting } from "./fixture-room";
import { WebGLRenderer } from "./render/webgl-renderer";

function drawFixtureRoom(): void {
  const canvas = document.querySelector("canvas");
  if (!canvas) throw Error("The fixture Room needs a canvas");
  new WebGLRenderer(canvas).draw(fixtureRoomFrame(), fixtureRoomLighting());
  canvas.dataset.ready = "true";
}

async function start(): Promise<void> {
  if (new URLSearchParams(location.search).has("fixture")) drawFixtureRoom();
  else (await openMuseum(document, "./")).greet();
}

start().catch((error) => {
  console.error(error);
  document.body.classList.add("closed");
});
