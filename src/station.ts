import { openRooms, ropedOffDoors } from "./core/construction";
import { drawList } from "./core/draw-list";
import { isHidden, type Target, targetAt, targetWithinReach } from "./core/interaction";
import type { MuseumRoom } from "./core/museum";
import { startAt } from "./core/start";
import { type Heading, settleStep, groundDistance, walkFrame } from "./core/stride";
import { takeStep, type Visit } from "./core/visit";
import { furnishedMuseum } from "./museum-displays";
import type { Plaque } from "./plaque";
import { layer, roomPainter } from "./render/station";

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

const FADE = 250;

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
  if (!furnishedMuseum.ok) throw Error(furnishedMuseum.errors.join("\n"));
  const { rooms, displays: everyDisplay } = furnishedMuseum;
  const displaysIn = ({ id }: MuseumRoom) => everyDisplay.filter(({ room }) => room === id);
  const open = openRooms(rooms, everyDisplay);
  const painterFor = (room: MuseumRoom) =>
    roomPainter(room.layout, displaysIn(room), ropedOffDoors(room, open), siteRoot);
  const start = startAt(location.pathname, rooms, everyDisplay);
  let visit: Visit = { room: start.room, avatar: start.avatar, barred: new Set() };
  let displays = displaysIn(visit.room);
  let paint = await painterFor(visit.room);
  canvas.width = 1280;
  canvas.height = 720;
  const context = canvas.getContext("2d");
  if (!context) throw Error("Canvas unavailable");
  const ctx = context;
  ctx.imageSmoothingEnabled = false;
  fitStation(canvas);
  window.addEventListener("resize", () => fitStation(canvas));
  const commands = new Set<Heading>();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastDraw = 0;
  let last = 0;
  let walked = 0;
  let idleSince = performance.now();
  let frame = 0;
  let stopping: number | null = null;
  let entering = false;
  let fade: { from: HTMLCanvasElement; since: number } | null = null;
  async function enterRoom(next: Visit) {
    entering = true;
    try {
      const painter = await painterFor(next.room);
      const from = layer(canvas.width, canvas.height);
      from.drawImage(canvas, 0, 0);
      paint = painter;
      fade = { from: from.canvas, since: performance.now() };
      visit = next;
      displays = displaysIn(next.room);
    } catch (error) {
      console.error(error);
      visit = { ...visit, barred: new Set(commands) };
    }
    entering = false;
    wake();
  }
  function drawFade(now: number) {
    if (!fade) return;
    const left = 1 - (now - fade.since) / FADE;
    if (left <= 0 || reduced.matches) {
      fade = null;
      return;
    }
    ctx.globalAlpha = Math.min(1, left);
    ctx.drawImage(fade.from, 0, 0);
    ctx.globalAlpha = 1;
  }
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
    const active = commands.size || walked || fade;
    if (now <= last || (!active && !reduced.matches && now - lastDraw < 50)) {
      wake();
      return;
    }
    lastDraw = now;
    if (plaque.isOpen()) commands.clear();
    const from = visit.avatar.position;
    if (!entering) {
      const next = takeStep(visit, open, commands, (now - last) / 1000);
      if (next.room === visit.room) visit = next;
      else void enterRoom(next);
    }
    const { room, avatar } = visit;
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
      ctx,
      drawList({
        displays,
        plaques: room.plaques,
        collision: room.collision,
        ropedOff: ropedOffDoors(room, open),
        avatar,
        walkFrame: pose,
        seconds: now / 1000,
        idleSeconds: (now - idleSince) / 1000,
        reducedMotion: reduced.matches,
      }),
    );
    drawFade(now);
    canvas.dataset.room = room.id;
    canvas.dataset.x = String(Math.round(feet.x));
    canvas.dataset.y = String(Math.round(feet.y));
    canvas.dataset.facing = facing;
    const reached = targetWithinReach(feet, displays, room.plaques);
    canvas.dataset.display = reached && "exhibit" in reached ? reached.name : "";
    canvas.dataset.moving = String(pose !== null);
    if (!reduced.matches || (moving && advancing) || pose !== null) wake();
  }
  function stopWalking() {
    commands.clear();
    wake();
  }
  function key(event: KeyboardEvent) {
    if (event.key === "Meta") return stopWalking();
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
      visit = { ...visit, barred: new Set([...visit.barred].filter((held) => held !== command)) };
      wake();
    }
  }
  function interact(event: KeyboardEvent) {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || plaque.isOpen()) return;
    if (!canvas.isConnected) return;
    const [target] = event.composedPath();
    const onControl = target instanceof Element && target.matches("a, button");
    if (event.key.toLowerCase() !== "e" && (event.key !== "Enter" || onControl)) return;
    const reached = targetWithinReach(visit.avatar.position, displays, visit.room.plaques);
    if (!reached) return;
    event.preventDefault();
    openPlaque(reached);
  }
  function openPlaque(target: Target) {
    if ("exhibit" in target) plaque.open(target.exhibit);
    else if (target.name === "cornerstone") plaque.openCornerstone();
    else plaque.openFounderStatue();
  }
  function roomPoint({ clientX, clientY }: MouseEvent) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const x = ((clientX - left) / width) * 640;
    const y = ((clientY - top) / height) * 360;
    return { x, y };
  }
  canvas.addEventListener("click", (event) => {
    const target = targetAt(roomPoint(event), displays, visit.room.plaques);
    if (target) openPlaque(target);
  });
  canvas.addEventListener("pointermove", (event) => {
    const target = targetAt(roomPoint(event), displays, visit.room.plaques);
    canvas.style.cursor = target && !isHidden(target) ? "pointer" : "";
  });
  window.addEventListener("keydown", interact);
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", stopWalking);
  reduced.addEventListener("change", wake);
  paint(
    ctx,
    drawList({
      displays,
      plaques: visit.room.plaques,
      collision: visit.room.collision,
      ropedOff: ropedOffDoors(visit.room, open),
      avatar: visit.avatar,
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
