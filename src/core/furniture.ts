import type { Point } from "./geometry";
import type { RampName, Shade } from "./palette";
import { materialAt, type MaterialFrame, type Shape } from "./raster";
import { pattern, pixel, rect, tones } from "./shapes";

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Enclosure {
  behind: Shape[];
  inFront: Shape[];
}

export const PEDESTAL_SIZE = { width: 21, height: 26 } as const;
export const STANCHION_HEIGHT = 15;

const OUTLINE: RampName = "wood";
const OUTLINE_SHADE: Shade = 0;
const OUTLINE_MATERIAL = { ramp: OUTLINE, shade: OUTLINE_SHADE } as const;
const PAPER = { ...tones("marble", "mnpqw"), k: OUTLINE_MATERIAL } as const;
const PEDESTAL_HALF = 10;
const PEDESTAL_RISE = 11;
const TOP_FACE_ROWS = 10;
const ROPE_SAG = 5;
const ROPE_DROP_FROM_FOOT = 11;

function outline(x: number, y: number, width: number, height: number): Shape {
  return rect(x, y, width, height, OUTLINE, OUTLINE_SHADE);
}

export function pedestalTop(at: Point): Point {
  return { x: at.x, y: at.y - Math.ceil(TOP_FACE_ROWS / 2) };
}

export function pedestal(at: Point): Shape[] {
  const left = at.x - PEDESTAL_HALF;
  const top = at.y - PEDESTAL_RISE;
  const width = PEDESTAL_SIZE.width;
  return [
    outline(left, top, width, 14),
    rect(left + 1, top + 1, width - 2, TOP_FACE_ROWS, "wood", 4),
    rect(left + 2, top + 2, width - 4, TOP_FACE_ROWS - 3, "wood", 3),
    rect(left + 2, top + 9, width - 4, 1, "wood", 3),
    rect(left + 1, top + 11, width - 2, 1, "wood", 3),
    rect(left + 1, top + 12, width - 2, 1, "wood", 2),
    outline(left + 1, top + 14, width - 2, 9),
    rect(left + 2, top + 14, width - 4, 8, "wood", 2),
    rect(left + 2, top + 14, width - 4, 1, "wood", 1),
    rect(left + 4, top + 16, width - 8, 5, "wood", 1),
    rect(left + 5, top + 17, width - 10, 4, "wood", 2),
    rect(left + 2, top + 15, 1, 6, "wood", 3),
    rect(at.x - 3, top + 16, 7, 4, "brass", 1),
    rect(at.x - 2, top + 17, 5, 2, "bone", 3),
    rect(at.x - 2, top + 17, 5, 1, "bone", 4),
    rect(at.x - 1, top + 18, 3, 1, "bone", 1),
    outline(left, top + 22, width, 4),
    rect(left + 1, top + 23, width - 2, 2, "wood", 2),
    rect(left + 1, top + 23, width - 2, 1, "wood", 3),
  ];
}

const STANCHION = [
  "  kk  ",
  " kGgk ",
  " kghk ",
  "  Gh  ",
  "  Gh  ",
  "  gh  ",
  "  gh  ",
  "  gh  ",
  "  gh  ",
  "  gh  ",
  "  gh  ",
  " kGhk ",
  "kGGghk",
  "khhhak",
  " kkkk ",
];

const STANCHION_LEGEND = { ...tones("brass", "akhgG"), k: OUTLINE_MATERIAL } as const;

export function stanchion(foot: Point): Shape[] {
  return [pattern(foot.x - 2, foot.y - STANCHION_HEIGHT + 1, STANCHION, STANCHION_LEGEND)];
}

export function rope(fromX: number, toX: number, y: number, sag: number): Shape[] {
  const shapes: Shape[] = [];
  const span = toX - fromX;
  for (let x = fromX; x <= toX; x += 1) {
    const t = span === 0 ? 0 : (x - fromX) / span;
    const drop = Math.round(sag * 4 * t * (1 - t));
    shapes.push(
      pixel(x, y + drop, "velvet", 3),
      pixel(x, y + drop + 1, "velvet", 1),
      pixel(x, y + drop + 2, OUTLINE, OUTLINE_SHADE),
    );
  }
  return [
    ...shapes,
    pixel(fromX, y, "brass", 3),
    pixel(fromX, y + 1, "brass", 1),
    pixel(toX, y, "brass", 3),
    pixel(toX, y + 1, "brass", 1),
  ];
}

export function ropedEnclosure(at: Point): Enclosure {
  const leftPost = at.x - 17;
  const rightPost = at.x + 16;
  const backFoot = at.y + 5;
  const frontFoot = at.y + 21;
  const row = (footY: number): Shape[] => [
    ...rope(leftPost + 2, rightPost - 1, footY - ROPE_DROP_FROM_FOOT, ROPE_SAG),
    ...stanchion({ x: leftPost, y: footY }),
    ...stanchion({ x: rightPost, y: footY }),
  ];
  return { behind: row(backFoot), inFront: row(frontFoot) };
}

export function sideBench(at: Point): Shape[] {
  const left = at.x - 5;
  const top = at.y - 11;
  return [
    outline(left, top, 11, 24),
    rect(left + 1, top + 1, 9, 20, "wood", 3),
    rect(left + 1, top + 1, 9, 1, "wood", 4),
    rect(left + 1, top + 2, 1, 19, "wood", 4),
    rect(left + 4, top + 2, 1, 19, "wood", 2),
    rect(left + 5, top + 2, 1, 19, "wood", 4),
    rect(left + 7, top + 2, 1, 19, "wood", 2),
    rect(left + 8, top + 2, 1, 19, "wood", 4),
    pixel(left + 2, top + 7, "wood", 2),
    pixel(left + 6, top + 14, "wood", 2),
    pixel(left + 9, top + 5, "wood", 2),
    rect(left + 1, top + 21, 9, 1, "wood", 2),
    rect(left + 1, top + 22, 9, 1, "wood", 1),
    outline(left, top + 24, 3, 5),
    outline(left + 8, top + 24, 3, 5),
    outline(left + 3, top + 24, 5, 2),
    rect(left + 1, top + 24, 1, 4, "wood", 1),
    rect(left + 9, top + 24, 1, 4, "wood", 1),
    rect(left + 2, top + 24, 7, 1, "wood", 0),
  ];
}

export function floorBench(at: Point): Shape[] {
  const left = at.x - 15;
  const width = 31;
  return [
    outline(left, at.y - 7, width, 11),
    rect(left + 1, at.y - 6, width - 2, 6, "wood", 3),
    rect(left + 1, at.y - 6, width - 2, 1, "wood", 4),
    rect(left + 1, at.y - 3, width - 2, 1, "wood", 2),
    rect(left + 1, at.y - 2, width - 2, 1, "wood", 4),
    pixel(left + 8, at.y - 5, "wood", 2),
    pixel(left + 21, at.y - 1, "wood", 2),
    rect(left + 1, at.y, width - 2, 3, "wood", 2),
    rect(left + 1, at.y, width - 2, 1, "wood", 1),
    rect(left + 3, at.y + 1, width - 6, 1, "wood", 1),
    outline(left, at.y + 4, 3, 3),
    outline(left + width - 3, at.y + 4, 3, 3),
    rect(left + 1, at.y + 4, 1, 2, "wood", 1),
    rect(left + width - 2, at.y + 4, 1, 2, "wood", 1),
  ];
}

export function signStand(foot: Point): Shape[] {
  const x = foot.x;
  const top = foot.y - 16;
  return [
    outline(x - 5, top, 11, 9),
    rect(x - 4, top + 1, 9, 7, "wood", 2),
    rect(x - 3, top + 2, 7, 5, "marble", 3),
    rect(x - 3, top + 2, 7, 1, "marble", 4),
    rect(x - 2, top + 3, 4, 1, "stone", 3),
    rect(x - 2, top + 5, 5, 1, "stone", 3),
    outline(x - 1, top + 9, 3, 5),
    rect(x, top + 9, 1, 4, "stone", 2),
    outline(x - 4, top + 13, 9, 3),
    rect(x - 3, top + 13, 7, 2, "stone", 2),
    rect(x - 3, top + 13, 7, 1, "stone", 3),
  ];
}

interface Frond {
  tip: Point;
  arch: number;
  front: boolean;
}

const FRONDS: readonly Frond[] = [
  { tip: { x: -7, y: -17 }, arch: 2, front: false },
  { tip: { x: 8, y: -17 }, arch: 2, front: false },
  { tip: { x: 0, y: -14 }, arch: 0, front: true },
  { tip: { x: -13, y: -5 }, arch: 4, front: true },
  { tip: { x: 13, y: -5 }, arch: 4, front: true },
];

const NEIGHBOURS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function frondPoint(base: Point, shape: Frond, t: number): Point {
  return {
    x: base.x + shape.tip.x * t,
    y: base.y + shape.tip.y * t - shape.arch * 4 * t * (1 - t),
  };
}

function frond(base: Point, shape: Frond): Shape[] {
  const fill = new Map<string, { x: number; y: number; shade: Shade }>();
  const put = (x: number, y: number, shade: Shade): void => {
    const key = `${x},${y}`;
    const existing = fill.get(key);
    if (!existing || shade < existing.shade) {
      fill.set(key, { x, y, shade });
    }
  };
  const lift = shape.front ? 1 : 0;
  const steps = Math.ceil(Math.hypot(shape.tip.x, shape.tip.y));
  for (let step = 2; step <= steps; step += 1) {
    const t = step / steps;
    const here = frondPoint(base, shape, t);
    const ahead = frondPoint(base, shape, Math.min(1, t + 0.05));
    const behind = frondPoint(base, shape, t - 0.05);
    const length = Math.hypot(ahead.x - behind.x, ahead.y - behind.y);
    const nx = -(ahead.y - behind.y) / length;
    const ny = (ahead.x - behind.x) / length;
    const reach = t < 0.3 || t > 0.88 ? 0 : step % 3 === 0 ? 2 : 1;
    for (let side = -reach; side <= reach; side += 1) {
      const shade = side === 0 ? 1 + lift : Math.abs(side) === 2 ? 3 + lift : 2 + lift;
      put(Math.round(here.x + nx * side), Math.round(here.y + ny * side), shade as Shade);
    }
  }
  const cells = [...fill.values()];
  const outlineCells = new Map<string, Point>();
  for (const cell of cells) {
    for (const [ox, oy] of NEIGHBOURS) {
      const key = `${cell.x + ox},${cell.y + oy}`;
      if (!fill.has(key)) {
        outlineCells.set(key, { x: cell.x + ox, y: cell.y + oy });
      }
    }
  }
  return [
    ...[...outlineCells.values()].map((cell) => pixel(cell.x, cell.y, "foliage", 0)),
    ...cells.map((cell) => pixel(cell.x, cell.y, "foliage", cell.shade)),
  ];
}

const BARREL_LEGEND = {
  ...tones("wood", "abcde"),
  k: OUTLINE_MATERIAL,
  s: { ramp: "hair", shade: 0 },
  H: { ramp: "stone", shade: 0 },
  h: { ramp: "stone", shade: 1 },
} as const;

const BARREL = [
  " kkkkkkkkkk ",
  "kdssssssssck",
  "kdcssssssbck",
  "kedcdcdccbbk",
  "khHHHHHHHHHk",
  "kedcddcdcbak",
  "kedddcddcbak",
  "kedcddcdcbak",
  "khHHHHHHHHHk",
  " kdcdcdcbak ",
  "  kkkkkkkk  ",
];

export function barrelPlant(foot: Point): Shape[] {
  const left = foot.x - 6;
  const top = foot.y - BARREL.length + 1;
  const base: Point = { x: foot.x, y: top + 1 };
  const back = FRONDS.filter((f) => !f.front);
  const front = FRONDS.filter((f) => f.front);
  return [
    pattern(left, top, BARREL, BARREL_LEGEND),
    ...back.flatMap((f) => frond(base, f)),
    ...front.flatMap((f) => frond(base, f)),
  ];
}

export function receptionDesk(topLeft: Point): Shape[] {
  const x = topLeft.x;
  const y = topLeft.y;
  const frontFace: Shape[] = [];
  for (let row = 0; row < 9; row += 1) {
    const inset = Math.min(3, Math.floor(row / 2));
    const fy = y + 16 + row;
    if (row === 8) {
      frontFace.push(outline(x + inset, fy, 29 - inset, 1));
      continue;
    }
    frontFace.push(
      outline(x + inset, fy, 29 - inset, 1),
      rect(x + inset + 1, fy, 27 - inset, 1, "wood", row === 0 ? 1 : 2),
    );
  }
  return [
    outline(x + 2, y, 12, 1),
    outline(x + 1, y + 1, 13, 1),
    outline(x, y + 2, 14, 14),
    outline(x, y + 9, 29, 7),
    rect(x + 2, y + 1, 11, 8, "wood", 3),
    rect(x + 1, y + 2, 12, 12, "wood", 3),
    rect(x + 2, y + 1, 11, 1, "wood", 4),
    rect(x + 1, y + 2, 1, 12, "wood", 4),
    outline(x + 7, y + 4, 6, 1),
    rect(x + 7, y + 5, 6, 4, "wood", 1),
    rect(x + 7, y + 5, 6, 1, "wood", 0),
    rect(x + 7, y + 10, 21, 4, "wood", 3),
    rect(x + 13, y + 10, 15, 1, "wood", 4),
    rect(x + 1, y + 14, 27, 1, "wood", 2),
    rect(x + 2, y + 15, 26, 1, "wood", 2),
    pixel(x + 1, y + 15, OUTLINE, OUTLINE_SHADE),
    ...frontFace,
    rect(x + 6, y + 18, 20, 4, "wood", 1),
    rect(x + 7, y + 19, 18, 2, "wood", 2),
    pattern(
      x + 2,
      y + 3,
      ["kkk   ", "kqqkk ", "kpqqqk", "kpnnqk", "kppqqk", "kpnnqk", "kppqqk", " kpnqk", "  kkkk"],
      PAPER,
    ),
    outline(x + 16, y + 7, 8, 7),
    rect(x + 17, y + 8, 6, 2, "stone", 3),
    rect(x + 18, y + 8, 3, 1, "stone", 4),
    rect(x + 17, y + 10, 6, 3, "stone", 1),
    rect(x + 17, y + 10, 6, 1, "stone", 2),
    pixel(x + 18, y + 11, "stone", 3),
    pixel(x + 20, y + 11, "stone", 3),
  ];
}

export function castShadow(frame: MaterialFrame, area: Area, depth = 1): void {
  const radiusX = area.width / 2;
  const radiusY = area.height / 2;
  for (let y = area.y; y < area.y + area.height; y += 1) {
    for (let x = area.x; x < area.x + area.width; x += 1) {
      const nx = (x + 0.5 - area.x - radiusX) / radiusX;
      const ny = (y + 0.5 - area.y - radiusY) / radiusY;
      const material = materialAt(frame, x, y);
      if (nx * nx + ny * ny > 1 || material === undefined) {
        continue;
      }
      const index = y * frame.width + x;
      frame.shades[index] = Math.max(0, material.shade - depth);
    }
  }
}
