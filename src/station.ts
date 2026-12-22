import {
  type Heading,
  SPEED,
  settleStep,
  DEPTH,
  heading,
  groundDistance,
  walkFrame,
} from "./core/stride";
import { floorPoint } from "./core/gallery";
import { stationRenderer } from "./render/station";

const directions = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]);
const bindings = new Map([
  ["a", "ArrowLeft"],
  ["d", "ArrowRight"],
  ["w", "ArrowUp"],
  ["s", "ArrowDown"],
]);

function fitStation(canvas: HTMLCanvasElement) {
  const dpr = window.devicePixelRatio;
  const scale = Math.floor(dpr * Math.min(innerWidth / 640, innerHeight / 360));
  canvas.style.width = scale >= 2 ? `${(640 * scale) / dpr}px` : "";
  canvas.style.height = scale >= 2 ? `${(360 * scale) / dpr}px` : "";
}

export async function openStation(canvas: HTMLCanvasElement, onWalk: () => void) {
  const draw = await stationRenderer(canvas);
  fitStation(canvas);
  window.addEventListener("resize", () => fitStation(canvas));
  let feet = { x: 320, y: 318 };
  let facing: Heading = "down";
  const keys = new Set<string>();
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
    if (!keys.size) last = performance.now();
    onWalk();
    wake();
  }
  function update(now: number) {
    frame = 0;
    const active = keys.size || walked;
    if (now <= last || (!active && !reduced.matches && now - lastDraw < 50)) {
      wake();
      return;
    }
    lastDraw = now;
    const distance = Math.min(0.05, (now - last) / 1000) * SPEED;
    last = now;
    const dx = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
    const dy = Number(keys.has("ArrowDown")) - Number(keys.has("ArrowUp"));
    const travel = distance / Math.max(1, Math.hypot(dx, dy));
    const row = floorPoint({ x: feet.x, y: feet.y + dy * travel * DEPTH }).y;
    const candidate = floorPoint({ x: feet.x + dx * travel, y: row });
    const next = candidate.y === row ? candidate : { x: feet.x, y: row };
    const x = next.x - feet.x;
    const y = next.y - feet.y;
    if (x || y) facing = heading(x, y);
    feet = next;
    const moving = keys.size > 0;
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
    const code = bindings.get(event.key.toLowerCase()) ?? event.key;
    if (
      !directions.has(code) ||
      (event.type === "keydown" && (event.altKey || event.ctrlKey || event.metaKey))
    )
      return;
    event.preventDefault();
    if (event.type === "keydown") {
      beginWalk();
      keys.add(code);
    } else {
      keys.delete(code);
      wake();
    }
  }
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", () => {
    keys.clear();
    wake();
  });
  reduced.addEventListener("change", wake);
  draw(feet, facing, null, 0, reduced.matches);
  if (!reduced.matches) wake();
  canvas.dataset.ready = "true";
}
