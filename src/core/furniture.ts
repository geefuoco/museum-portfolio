import type { Point } from "./geometry";
import type { Shade } from "./palette";
import { materialAt, type MaterialFrame, type Shape } from "./raster";
import {
  OUTLINE,
  cells,
  lathe,
  merge,
  outlined,
  paint,
  ellipseCells,
  polygonCells,
  shadeOf,
  type Cells,
  type LatheRow,
} from "./sculpt";
import { rect } from "./shapes";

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

export const PEDESTAL_SIZE = { width: 43, height: 52 } as const;
export const STANCHION_HEIGHT = 30;

const PEDESTAL_HALF = 21;
const PEDESTAL_RISE = 24;
const TOP_FACE_BASE = 13;
const POST_SPREAD = 33;
const BACK_FEET_BELOW = 6;
const FRONT_FEET_BELOW = 36;
const ROPE_BELOW_TOP = 9;

function outline(x: number, y: number, width: number, height: number): Shape {
  return rect(x, y, width, height, OUTLINE.ramp, OUTLINE.shade);
}

function wood(x: number, y: number, width: number, height: number, shade: Shade): Shape {
  return rect(x, y, width, height, "wood", shade);
}

export function pedestalTop(at: Point): Point {
  return { x: at.x, y: at.y - PEDESTAL_RISE + TOP_FACE_BASE };
}

function plaque(centreX: number, top: number): Shape[] {
  return [
    rect(centreX - 9, top - 1, 19, 9, "ink", 6),
    rect(centreX - 8, top, 17, 7, "brass", 4),
    rect(centreX - 8, top, 17, 1, "brass", 7),
    rect(centreX - 8, top, 1, 7, "brass", 6),
    rect(centreX - 8, top + 6, 17, 1, "brass", 2),
    rect(centreX + 8, top + 1, 1, 6, "brass", 3),
    rect(centreX - 7, top + 1, 15, 5, "bone", 7),
    rect(centreX - 7, top + 1, 15, 1, "bone", 8),
    rect(centreX - 5, top + 2, 11, 1, "bone", 3),
    rect(centreX - 3, top + 4, 7, 1, "bone", 4),
  ];
}

export function pedestal(at: Point): Shape[] {
  const left = at.x - PEDESTAL_HALF;
  const top = at.y - PEDESTAL_RISE;
  const width = PEDESTAL_SIZE.width;
  const right = left + width - 1;
  return [
    outline(left, top, width, 24),
    wood(left + 1, top + 1, width - 2, 18, 7),
    wood(left + 2, top + 2, width - 4, 2, 6),
    wood(left + 1, top + 1, width - 2, 1, 8),
    wood(left + 1, top + 2, 1, 17, 8),
    wood(right - 1, top + 2, 1, 17, 6),
    wood(left + 1, top + 19, width - 2, 1, 8),
    wood(left + 1, top + 20, width - 2, 2, 5),
    wood(left + 1, top + 22, width - 2, 1, 4),
    outline(left + 2, top + 24, width - 4, 22),
    wood(left + 3, top + 24, width - 6, 21, 4),
    wood(left + 3, top + 24, width - 6, 1, 1),
    wood(left + 3, top + 25, width - 6, 1, 2),
    wood(left + 3, top + 26, 1, 19, 5),
    wood(right - 3, top + 26, 1, 19, 3),
    wood(left + 6, top + 28, width - 12, 15, 2),
    wood(left + 7, top + 29, width - 13, 14, 5),
    wood(left + 7, top + 29, width - 14, 13, 3),
    ...plaque(at.x, top + 31),
    outline(left, top + 45, width, 7),
    wood(left + 1, top + 46, width - 2, 5, 3),
    wood(left + 1, top + 46, width - 2, 1, 5),
    wood(left + 1, top + 50, width - 2, 1, 2),
  ];
}

const STANCHION_PROFILE: readonly LatheRow[] = [
  { half: 1.5, bias: 1.5 },
  { half: 2.5, bias: 1 },
  { half: 3.5, bias: 0.5 },
  { half: 3.5, bias: 0 },
  { half: 3.5, bias: -0.5 },
  { half: 2.5, bias: -1.5 },
  { half: 1.5, bias: 0 },
  { half: 2.5, bias: 0.5 },
  { half: 2.5, bias: -1 },
  ...Array.from({ length: 13 }, () => ({ half: 1.5 })),
  { half: 1.5, bias: 0 },
  { half: 2.5, bias: 0.5 },
  { half: 5, bias: 1 },
  { half: 6.5, bias: 0.5 },
  { half: 6.5, bias: -1 },
  { half: 5.5, bias: -2 },
];

export function stanchion(foot: Point): Shape[] {
  const top = foot.y - STANCHION_PROFILE.length;
  return outlined(lathe(foot.x + 0.5, top, STANCHION_PROFILE, "brass", 1, 8));
}

const ROPE_ROWS: readonly Shade[] = [6, 4, 2];

export function rope(fromX: number, toX: number, y: number, sag: number): Shape[] {
  const part = cells();
  const span = toX - fromX;
  for (let x = fromX; x <= toX; x += 1) {
    const t = span === 0 ? 0 : (x - fromX) / span;
    const drop = Math.round(sag * 4 * t * (1 - t));
    const twist = (x - fromX) % 4 === 0 ? 1 : 0;
    ROPE_ROWS.forEach((shade, row) => {
      paint(part, x, y + drop + row, {
        ramp: "velvet",
        shade: shadeOf(shade + (row === 1 ? twist : 0)),
      });
    });
  }
  return outlined(part);
}

export function ropedEnclosure(at: Point): Enclosure {
  const leftPost = at.x - POST_SPREAD;
  const rightPost = at.x + POST_SPREAD;
  const row = (footY: number, sag: number): Shape[] => [
    ...rope(leftPost, rightPost, footY - STANCHION_HEIGHT + ROPE_BELOW_TOP, sag),
    ...stanchion({ x: leftPost, y: footY }),
    ...stanchion({ x: rightPost, y: footY }),
  ];
  return {
    behind: row(at.y + BACK_FEET_BELOW, 5),
    inFront: row(at.y + FRONT_FEET_BELOW, 8),
  };
}

export function enclosureFootY(at: Point): number {
  return at.y + FRONT_FEET_BELOW;
}

export function pedestalFootY(at: Point): number {
  return at.y - PEDESTAL_RISE + PEDESTAL_SIZE.height - 1;
}

const GRAIN: readonly (readonly [number, number, number])[] = [
  [5, 2, 6],
  [19, 6, 4],
  [33, 3, 7],
  [44, 9, 5],
  [12, 10, 5],
  [27, 11, 3],
  [50, 2, 4],
];

export function floorBench(at: Point): Shape[] {
  const width = 62;
  const left = at.x - 31;
  const top = at.y - 14;
  const right = left + width - 1;
  const grain = GRAIN.map(([x, y, length]) => wood(left + 6 + x * 0.9, top + 1 + y, length, 1, 5));
  return [
    outline(left + 1, top + 18, 7, 9),
    outline(right - 7, top + 18, 7, 9),
    wood(left + 2, top + 18, 5, 8, 3),
    wood(left + 2, top + 18, 1, 8, 4),
    wood(right - 6, top + 18, 5, 8, 2),
    wood(right - 6, top + 18, 1, 8, 3),
    wood(left + 2, top + 18, 5, 1, 1),
    wood(right - 6, top + 18, 5, 1, 1),
    outline(left, top, width, 19),
    wood(left + 1, top + 1, width - 2, 12, 6),
    wood(left + 1, top + 1, width - 2, 1, 7),
    wood(left + 1, top + 5, width - 2, 1, 4),
    wood(left + 1, top + 6, width - 2, 1, 7),
    wood(left + 1, top + 9, width - 2, 1, 4),
    wood(left + 1, top + 10, width - 2, 1, 7),
    ...grain,
    wood(left + 1, top + 1, 6, 12, 7),
    wood(left + 1, top + 1, 6, 1, 8),
    outline(left + 7, top + 1, 1, 12),
    wood(right - 6, top + 1, 6, 12, 6),
    wood(right - 6, top + 1, 6, 1, 8),
    outline(right - 7, top + 1, 1, 12),
    wood(left + 1, top + 13, width - 2, 1, 8),
    wood(left + 1, top + 14, width - 2, 3, 4),
    wood(left + 1, top + 17, width - 2, 1, 3),
  ];
}

export function floorBenchFootY(at: Point): number {
  return at.y + 12;
}

export function sideBench(at: Point): Shape[] {
  const width = 22;
  const left = at.x - 11;
  const top = at.y - 22;
  const right = left + width - 1;
  const grain = [
    [5, 10, 5],
    [9, 24, 7],
    [14, 14, 4],
    [17, 30, 6],
    [6, 34, 3],
    [12, 5, 4],
  ].map(([x = 0, y = 0, length = 0]) => wood(left + x, top + y, 1, length, 5));
  return [
    outline(left + 1, top + 50, 6, 8),
    outline(right - 6, top + 50, 6, 8),
    wood(left + 2, top + 50, 4, 7, 3),
    wood(right - 5, top + 50, 4, 7, 2),
    outline(left + 6, top + 52, width - 12, 3),
    wood(left + 6, top + 53, width - 12, 1, 3),
    outline(left, top, width, 51),
    wood(left + 1, top + 1, width - 2, 46, 6),
    wood(left + 1, top + 7, 1, 37, 7),
    ...grain,
    wood(left + 1, top + 1, width - 2, 5, 7),
    wood(left + 1, top + 1, width - 2, 1, 8),
    outline(left + 1, top + 6, width - 2, 1),
    outline(left + 1, top + 42, width - 2, 1),
    wood(left + 1, top + 43, width - 2, 4, 7),
    wood(left + 1, top + 43, width - 2, 1, 8),
    wood(left + 1, top + 47, width - 2, 3, 4),
    wood(right - 1, top + 7, 1, 35, 5),
  ];
}

export function sideBenchFootY(at: Point): number {
  return at.y + 35;
}

const SIGN_BASE: readonly LatheRow[] = [
  { half: 1.5, bias: 0 },
  { half: 3.5, bias: 1 },
  { half: 5.5, bias: 0.5 },
  { half: 6.5, bias: 0 },
  { half: 6.5, bias: -1.5 },
];

export function signStand(foot: Point): Shape[] {
  const x = foot.x;
  const top = foot.y - 32;
  const post = lathe(
    x + 0.5,
    top + 16,
    Array.from({ length: 11 }, () => ({ half: 1.5 })),
    "stone",
    2,
    6,
  );
  const base = lathe(x + 0.5, foot.y - SIGN_BASE.length, SIGN_BASE, "stone", 1, 6);
  return [
    ...outlined(merge(post, base)),
    outline(x - 11, top, 23, 17),
    wood(x - 10, top + 1, 21, 15, 4),
    wood(x - 10, top + 1, 21, 1, 6),
    wood(x - 10, top + 1, 1, 15, 5),
    wood(x - 10, top + 15, 21, 1, 2),
    outline(x - 8, top + 3, 17, 11),
    rect(x - 7, top + 4, 15, 9, "marble", 7),
    rect(x - 7, top + 4, 15, 1, "marble", 8),
    rect(x - 5, top + 6, 10, 1, "stone", 4),
    rect(x - 5, top + 8, 8, 1, "stone", 5),
    rect(x - 5, top + 10, 5, 1, "stone", 5),
    rect(x + 3, top + 10, 3, 1, "stone", 3),
  ];
}

interface Frond {
  tip: Point;
  arch: number;
  front: boolean;
}

const FRONDS: readonly Frond[] = [
  { tip: { x: -13, y: -32 }, arch: 3, front: false },
  { tip: { x: 13, y: -33 }, arch: 3, front: false },
  { tip: { x: 1, y: -24 }, arch: 0, front: false },
  { tip: { x: -22, y: -17 }, arch: 6, front: true },
  { tip: { x: 23, y: -15 }, arch: 6, front: true },
  { tip: { x: -17, y: 2 }, arch: 11, front: true },
  { tip: { x: 19, y: 1 }, arch: 11, front: true },
];

function frondPoint(base: Point, shape: Frond, t: number): Point {
  return {
    x: base.x + shape.tip.x * t,
    y: base.y + shape.tip.y * t - shape.arch * 4 * t * (1 - t),
  };
}

function frond(base: Point, shape: Frond): Shape[] {
  const part = cells();
  const lift = shape.front ? 0 : -1;
  const put = (x: number, y: number, shade: number): void => {
    paint(part, Math.round(x), Math.round(y), { ramp: "foliage", shade: shadeOf(shade + lift) });
  };
  const steps = Math.ceil(Math.hypot(shape.tip.x, shape.tip.y));
  for (let step = 3; step <= steps; step += 1) {
    const t = step / steps;
    const here = frondPoint(base, shape, t);
    const ahead = frondPoint(base, shape, Math.min(1, t + 0.04));
    const behind = frondPoint(base, shape, t - 0.04);
    const length = Math.hypot(ahead.x - behind.x, ahead.y - behind.y);
    const along = { x: (ahead.x - behind.x) / length, y: (ahead.y - behind.y) / length };
    const normal = { x: -along.y, y: along.x };
    const taper = Math.min(1, 0.35 + t * 2.5, 0.25 + (1 - t) * 3);
    const width = (shape.front ? 5 : 4.5) * taper;
    const gap = step % 3 === 0;
    for (const side of [-1, 1]) {
      const upper = normal.y * side < 0 || (Math.abs(normal.y) < 0.3 && side < 0);
      const reach = gap ? Math.min(1, width) : width;
      for (let d = 0.5; d <= reach; d += 0.5) {
        const x = here.x + (normal.x * side + along.x * 0.55) * d;
        const y = here.y + (normal.y * side + along.y * 0.55) * d;
        put(x, y, upper ? 7 : 5);
      }
    }
  }
  for (let step = 3; step <= steps; step += 1) {
    const here = frondPoint(base, shape, step / steps);
    put(here.x, here.y, 3);
  }
  return outlined(part, { ramp: "foliage", shade: 0 });
}

const BARREL_ROWS: readonly LatheRow[] = [
  { half: 12, bias: 1.5 },
  { half: 12, bias: 0.5 },
  { half: 12, bias: 0 },
  { half: 12, bias: 0 },
  { half: 12, bias: 0 },
  { half: 12, bias: 0, ramp: "stone" },
  { half: 12, bias: -1, ramp: "stone" },
  { half: 11.5, bias: 0 },
  { half: 11.5, bias: 0 },
  { half: 11.5, bias: 0 },
  { half: 11.5, bias: 0 },
  { half: 11.5, bias: 0 },
  { half: 11, bias: 0 },
  { half: 11, bias: -0.5 },
  { half: 11, bias: 0, ramp: "stone" },
  { half: 11, bias: -1, ramp: "stone" },
  { half: 10.5, bias: -0.5 },
  { half: 10.5, bias: -1 },
  { half: 10, bias: -1 },
  { half: 10, bias: -1.5 },
];

function barrel(foot: Point): Cells {
  const top = foot.y - BARREL_ROWS.length;
  const centreX = foot.x;
  const part = lathe(centreX, top, BARREL_ROWS, "wood", 2, 7);
  for (const cell of part.values()) {
    const staveEdge = (cell.x - centreX + 22) % 5 === 0;
    if (cell.material.ramp === "wood" && staveEdge && cell.y > top + 1) {
      cell.material = { ramp: "wood", shade: shadeOf(cell.material.shade - 2) };
    }
  }
  const soil = ellipseCells({ x: centreX, y: top + 1.5 }, 10, 2, (nx) => ({
    ramp: "hair",
    shade: shadeOf(1 + (nx < 0 ? 1 : 0)),
  }));
  return merge(part, soil);
}

export function barrelPlant(foot: Point): Shape[] {
  const top = foot.y - BARREL_ROWS.length;
  const base: Point = { x: foot.x, y: top + 1 };
  const back = FRONDS.filter((f) => !f.front);
  const front = FRONDS.filter((f) => f.front);
  return [
    ...back.flatMap((f) => frond(base, f)),
    ...outlined(barrel(foot)),
    ...front.flatMap((f) => frond({ x: base.x, y: base.y + 1 }, f)),
  ];
}

function paperSheet(left: number, top: number): Shape[] {
  const part = cells();
  for (let row = 0; row < 16; row += 1) {
    const shift = Math.floor(row / 4);
    for (let column = 0; column < 10; column += 1) {
      const line = row % 3 === 1 && row > 1 && row < 14 && column > 1 && column < (row % 2 ? 8 : 7);
      paint(part, left + shift + column, top + row, {
        ramp: line ? "stone" : "marble",
        shade: line ? 5 : column > 7 ? 6 : 7,
      });
    }
  }
  for (let column = 0; column < 12; column += 1) {
    paint(part, left + 3 + column, top + 16, { ramp: "stone", shade: column < 2 ? 5 : 3 });
  }
  return outlined(part);
}

function register(left: number, top: number): Shape[] {
  return [
    outline(left, top, 15, 11),
    rect(left + 1, top + 1, 13, 4, "stone", 3),
    rect(left + 1, top + 1, 13, 1, "stone", 5),
    rect(left + 3, top + 2, 9, 2, "stone", 1),
    rect(left + 4, top + 2, 4, 1, "teal", 3),
    rect(left + 1, top + 5, 13, 5, "stone", 4),
    rect(left + 1, top + 5, 13, 1, "stone", 6),
    rect(left + 4, top + 7, 7, 2, "stone", 6),
    rect(left + 1, top + 9, 13, 1, "stone", 2),
  ];
}

const DESK_TOP: readonly Point[] = [
  { x: 5, y: 0 },
  { x: 28, y: 0 },
  { x: 28, y: 19 },
  { x: 56, y: 19 },
  { x: 56, y: 32 },
  { x: 5, y: 32 },
  { x: 0, y: 27 },
  { x: 0, y: 5 },
];

const DESK_FRONT: readonly Point[] = [
  { x: 0, y: 27 },
  { x: 5, y: 32 },
  { x: 56, y: 32 },
  { x: 56, y: 48 },
  { x: 4, y: 48 },
  { x: 0, y: 44 },
];

const HUTCH_FACE: readonly Point[] = [
  { x: 17, y: 8 },
  { x: 28, y: 8 },
  { x: 28, y: 19 },
  { x: 20, y: 19 },
  { x: 17, y: 16 },
];

export function receptionDesk(topLeft: Point): Shape[] {
  const at = (points: readonly Point[]): Point[] =>
    points.map((point) => ({ x: topLeft.x + point.x, y: topLeft.y + point.y }));
  const surface = polygonCells(at(DESK_TOP), (x, y) => {
    const dx = x - topLeft.x;
    const dy = y - topLeft.y;
    const rim = dy >= 30 || dx + dy <= 6 || dx <= 1 || dy <= 1;
    const grain = (dy === 23 && dx > 30 && dx < 40) || (dy === 26 && dx > 12 && dx < 22);
    return { ramp: "wood", shade: rim ? 8 : grain ? 6 : 7 };
  });
  const front = polygonCells(at(DESK_FRONT), (x, y) => {
    const dx = x - topLeft.x;
    const dy = y - topLeft.y;
    if (dy === 32) {
      return OUTLINE;
    }
    if (dx < 5 && dx + 32 - dy > 1) {
      return { ramp: "wood", shade: 4 };
    }
    const panel = dx >= 8 && dx <= 52 && dy >= 35 && dy <= 45;
    const panelTopLeft = panel && (dx === 8 || dy === 35);
    const panelBottomRight = panel && (dx === 52 || dy === 45);
    const shade = panelTopLeft ? 1 : panelBottomRight ? 4 : panel ? 2 : dy === 33 ? 5 : 3;
    return { ramp: "wood", shade };
  });
  const hutch = polygonCells(at(HUTCH_FACE), (_x, y) => {
    const dy = y - topLeft.y;
    return { ramp: "wood", shade: dy <= 9 ? 5 : dy >= 17 ? 2 : 3 };
  });
  const desk = merge(front, surface);
  for (const cell of hutch.values()) {
    paint(desk, cell.x, cell.y, cell.material);
  }
  for (let y = 8; y <= 16; y += 1) {
    paint(desk, topLeft.x + 17 - (y > 16 ? 1 : 0), topLeft.y + y, OUTLINE);
  }
  for (let x = 20; x <= 27; x += 1) {
    paint(desk, topLeft.x + x, topLeft.y + 19, OUTLINE);
  }
  return [
    ...outlined(desk),
    ...paperSheet(topLeft.x + 5, topLeft.y + 8),
    ...register(topLeft.x + 35, topLeft.y + 16),
  ];
}

export function receptionDeskFootY(topLeft: Point): number {
  return topLeft.y + 48;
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

export function softShadow(frame: MaterialFrame, area: Area): void {
  castShadow(frame, area, 1);
  const inset = { x: Math.round(area.width / 6), y: Math.round(area.height / 5) };
  castShadow(
    frame,
    {
      x: area.x + inset.x,
      y: area.y + inset.y,
      width: area.width - inset.x * 2,
      height: area.height - inset.y * 2,
    },
    1,
  );
}
