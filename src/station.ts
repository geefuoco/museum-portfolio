import { type Heading, settleStep, groundDistance, walkFrame } from "./core/stride";
import { type Avatar, walk } from "./core/walk";
import { mainGallery } from "./main-gallery";
import { stationRenderer } from "./render/station";

const bindings = new Map<string, Heading>([
  ["arrowleft", "left"],
  ["arrowright", "right"],
  ["arrowup", "up"],
  ["arrowdown", "down"],
  ["a", "left"],
  ["d", "right"],
  ["w", "up"],
  ["s", "down"],
]);

function fitStation(canvas: HTMLCanvasElement) {
  const dpr = window.devicePixelRatio;
  const scale = Math.floor(dpr * Math.min(innerWidth / 640, innerHeight / 360));
  canvas.style.width = scale >= 2 ? `${(640 * scale) / dpr}px` : "";
  canvas.style.height = scale >= 2 ? `${(360 * scale) / dpr}px` : "";
}

export async function openStation(canvas: HTMLCanvasElement, onWalk: () => void) {
  if (!mainGallery.ok) throw Error(mainGallery.errors.join("\n"));
  const { room } = mainGallery;
  const draw = await stationRenderer(canvas);
  fitStation(canvas);
  window.addEventListener("resize", () => fitStation(canvas));
  let avatar: Avatar = { position: { x: 320, y: 318 }, heading: "down" };
  const commands = new Set<Heading>();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastDraw = 0;
  let last = 0;
  let walked = 0;
  let idleSince = performance.now();
  let frame = 0;
  let stopping: number | null = null;
  function wake() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function beginWalk() {
    if (!commands.size) last = performance.now();
    onWalk();
    wake();
  }
  function update(now: number) {
    frame = 0;
    const active = commands.size || walked;
    if (now <= last || (!active && !reduced.matches && now - lastDraw < 50)) {
      wake();
      return;
    }
    lastDraw = now;
    const from = avatar.position;
    avatar = walk(avatar, room, commands, (now - last) / 1000);
    last = now;
    const { position: feet, heading: facing } = avatar;
    const x = feet.x - from.x;
    const y = feet.y - from.y;
    const moving = commands.size > 0;
    const advancing = Boolean(x || y);
    let pose: number | null = null;
    if (advancing) {
      walked += groundDistance(x, y);
      pose = walkFrame(walked);
      stopping = null;
    } else if (walked) {
      if (stopping === null) {
        stopping = now;
        walked = settleStep(walked);
      }
      if (walked && now - stopping < 75) pose = walkFrame(walked);
      if (pose === null) {
        walked = 0;
        stopping = null;
      }
    }

    if (pose !== null) idleSince = now;
    draw(
      feet,
      facing,
      pose,
      reduced.matches ? 0 : now / 1000,
      reduced.matches,
      reduced.matches ? 0 : (now - idleSince) / 1000,
    );
    canvas.dataset.x = String(Math.round(feet.x));
    canvas.dataset.y = String(Math.round(feet.y));
    canvas.dataset.facing = facing;
    canvas.dataset.moving = String(pose !== null);
    if (!reduced.matches || (moving && advancing) || pose !== null) wake();
  }
  function key(event: KeyboardEvent) {
    const command = bindings.get(event.key.toLowerCase());
    if (!command || (event.type === "keydown" && (event.altKey || event.ctrlKey || event.metaKey)))
      return;
    event.preventDefault();
    if (event.type === "keydown") {
      beginWalk();
      commands.add(command);
    } else {
      commands.delete(command);
      wake();
    }
  }
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", () => {
    commands.clear();
    wake();
  });
  reduced.addEventListener("change", wake);
  draw(avatar.position, avatar.heading, null, 0, reduced.matches);
  if (!reduced.matches) wake();
  canvas.dataset.ready = "true";
}
