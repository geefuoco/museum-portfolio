import type { Point, Rect } from "./geometry";
import type { Room } from "./room";
import { DEPTH, type Heading, SPEED, heading } from "./stride";

const LONGEST_STEP = 0.05;

export interface Avatar {
  position: Point;
  heading: Heading;
}

export function direction(commands: ReadonlySet<Heading>): Point {
  return {
    x: Number(commands.has("right")) - Number(commands.has("left")),
    y: Number(commands.has("down")) - Number(commands.has("up")),
  };
}

export function walk(
  avatar: Avatar,
  room: Room,
  commands: ReadonlySet<Heading>,
  seconds: number,
): Avatar {
  const { x: dx, y: dy } = direction(commands);
  const time = Number.isFinite(seconds) ? Math.min(LONGEST_STEP, Math.max(0, seconds)) : 0;
  const travel = (time * SPEED) / Math.max(1, Math.hypot(dx, dy));
  const from = avatar.position;
  const y = slideDown(from, dy * travel * DEPTH, room.collision);
  const x = slideAcross({ x: from.x, y }, dx * travel, room.collision);
  if (x === from.x && y === from.y) return avatar;
  return { position: { x, y }, heading: heading(x - from.x, y - from.y) };
}

function slideAcross({ x, y }: Point, distance: number, obstacles: Rect[]) {
  const inTheWay = obstacles.filter((rect) => y > rect.y && y < rect.y + rect.height);
  return slide(
    x,
    distance,
    inTheWay.map((rect) => ({ near: rect.x, far: rect.x + rect.width })),
  );
}

function slideDown({ x, y }: Point, distance: number, obstacles: Rect[]) {
  const inTheWay = obstacles.filter((rect) => x > rect.x && x < rect.x + rect.width);
  return slide(
    y,
    distance,
    inTheWay.map((rect) => ({ near: rect.y, far: rect.y + rect.height })),
  );
}

function slide(from: number, distance: number, spans: { near: number; far: number }[]) {
  const target = from + distance;
  if (distance > 0)
    return Math.min(target, ...spans.filter(({ near }) => near >= from).map(({ near }) => near));
  return Math.max(target, ...spans.filter(({ far }) => far <= from).map(({ far }) => far));
}
