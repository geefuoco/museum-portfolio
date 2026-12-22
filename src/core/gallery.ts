import type { Point } from "./geometry";
import { groundDistance } from "./stride";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

const limits = [
  { left: 150, right: 490, y: 219, above: true },
  { left: 195, right: 485, y: 244, above: false },
];

export function floorPoint({ x, y }: Point): Point {
  x = clamp(x, 34, 606);
  y = clamp(y, 172, 328);
  for (const limit of limits) {
    if (x < limit.left || x > limit.right)
      y = limit.above ? Math.max(y, limit.y) : Math.min(y, limit.y);
  }
  return { x, y };
}

function waypoint(at: Point, goal: Point) {
  let next = goal;
  for (const { left, right, y, above } of limits) {
    for (const x of [left, right]) {
      const outside = (value: number) => (x === left ? value < x : value > x);
      if (outside(at.x) === outside(next.x)) continue;
      if (at.x === x && at.y === y) continue;
      if (next.x === x && next.y === y) continue;
      const crossing = at.y + ((next.y - at.y) * (x - at.x)) / (next.x - at.x);
      if (above ? crossing < y : crossing > y) next = { x, y };
    }
  }
  return next;
}

export function stepVisitor(at: Point, goal: Point, distance: number): Point {
  const next = waypoint(at, goal);
  const dx = next.x - at.x,
    dy = next.y - at.y;
  const length = groundDistance(dx, dy);
  if (length <= distance) return next;
  return { x: at.x + (dx * distance) / length, y: at.y + (dy * distance) / length };
}
