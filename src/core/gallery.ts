import type { Point } from "./geometry";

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
