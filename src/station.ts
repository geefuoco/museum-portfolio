import { drawList } from "./core/draw-list";
import { displayAt, displayWithinReach } from "./core/interaction";
import { clearEmptyDisplays } from "./core/placement";
import { startAt } from "./core/start";
import { type Heading, settleStep, groundDistance, walkFrame } from "./core/stride";
import { walk } from "./core/walk";
import { mainGallery } from "./main-gallery";
import { museumDisplays } from "./museum-displays";
import type { Plaque } from "./plaque";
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

export async function openStation(
  canvas: HTMLCanvasElement,
  plaque: Plaque,
  siteRoot: string,
  onWalk: () => void,
) {
  if (!mainGallery.ok) throw Error(mainGallery.errors.join("\n"));
  if (!museumDisplays.ok) throw Error(museumDisplays.errors.join("\n"));
  const { displays } = museumDisplays;
  const room = clearEmptyDisplays(mainGallery.room, displays);
  const paint = await stationRenderer(canvas, displays, siteRoot);
  fitStation(canvas);
  window.addEventListener("resize", () => fitStation(canvas));
  const start = startAt(location.pathname, room, displays);
  let { avatar } = start;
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
    if (!canvas.isConnected) return;
    const active = commands.size || walked;
    if (now <= last || (!active && !reduced.matches && now - lastDraw < 50)) {
      wake();
      return;
    }
    lastDraw = now;
    if (plaque.isOpen()) commands.clear();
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
    paint(
      drawList({
        displays,
        avatar,
        walkFrame: pose,
        seconds: now / 1000,
        idleSeconds: (now - idleSince) / 1000,
        reducedMotion: reduced.matches,
      }),
    );
    canvas.dataset.x = String(Math.round(feet.x));
    canvas.dataset.y = String(Math.round(feet.y));
    canvas.dataset.facing = facing;
    canvas.dataset.display = displayWithinReach(feet, displays)?.name ?? "";
    canvas.dataset.moving = String(pose !== null);
    if (!reduced.matches || (moving && advancing) || pose !== null) wake();
  }
  function key(event: KeyboardEvent) {
    const command = bindings.get(event.key.toLowerCase());
    if (!command || (event.type === "keydown" && (event.altKey || event.ctrlKey || event.metaKey)))
      return;
    if (event.type === "keydown" && (plaque.isOpen() || !canvas.isConnected)) return;
    event.preventDefault();
    if (event.type === "keydown") {
      beginWalk();
      commands.add(command);
    } else {
      commands.delete(command);
      wake();
    }
  }
  function interact(event: KeyboardEvent) {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || plaque.isOpen()) return;
    if (!canvas.isConnected) return;
    const [target] = event.composedPath();
    const onControl = target instanceof Element && target.matches("a, button");
    if (event.key.toLowerCase() !== "e" && (event.key !== "Enter" || onControl)) return;
    const display = displayWithinReach(avatar.position, displays);
    if (!display) return;
    event.preventDefault();
    plaque.open(display.exhibit);
  }
  function pointedDisplay({ clientX, clientY }: MouseEvent) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const x = ((clientX - left) / width) * 640;
    const y = ((clientY - top) / height) * 360;
    return displayAt({ x, y }, displays);
  }
  canvas.addEventListener("click", (event) => {
    const display = pointedDisplay(event);
    if (display) plaque.open(display.exhibit);
  });
  canvas.addEventListener("pointermove", (event) => {
    canvas.style.cursor = pointedDisplay(event) ? "pointer" : "";
  });
  window.addEventListener("keydown", interact);
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", () => {
    commands.clear();
    wake();
  });
  reduced.addEventListener("change", wake);
  paint(
    drawList({
      displays,
      avatar,
      walkFrame: null,
      seconds: 0,
      idleSeconds: 0,
      reducedMotion: reduced.matches,
    }),
  );
  if (!reduced.matches) wake();
  canvas.dataset.ready = "true";
  return { exhibit: start.exhibit, wake };
}
