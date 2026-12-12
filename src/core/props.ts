import type { Lamp } from "./lighting";
import type { Material, RampName, Shade } from "./palette";
import { offsetShape, type Shape } from "./raster";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Prop {
  width: number;
  height: number;
  shapes: Shape[];
}

export interface FramedProp extends Prop {
  interior: Rect;
}

export const TILE_SIZE = 16;
export const WALL_HEIGHT = 56;

function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  ramp: RampName,
  shade: Shade,
): Shape {
  return { kind: "rect", x, y, width, height, material: { ramp, shade } };
}

function pixel(x: number, y: number, ramp: RampName, shade: Shade): Shape {
  return { kind: "pixel", x, y, material: { ramp, shade } };
}

function line(x0: number, y0: number, x1: number, y1: number, ramp: RampName, shade: Shade): Shape {
  return { kind: "line", x0, y0, x1, y1, material: { ramp, shade } };
}

function ellipse(
  x: number,
  y: number,
  width: number,
  height: number,
  ramp: RampName,
  shade: Shade,
): Shape {
  return { kind: "ellipse", x, y, width, height, material: { ramp, shade } };
}

function pattern(
  x: number,
  y: number,
  rows: readonly string[],
  legend: Readonly<Record<string, Material>>,
): Shape {
  return { kind: "pattern", x, y, rows, legend };
}

function tones(ramp: RampName, darkToLight: string): Record<string, Material> {
  const legend: Record<string, Material> = {};
  [...darkToLight].forEach((character, shade) => {
    legend[character] = { ramp, shade: shade as Shade };
  });
  return legend;
}

export function floorTile(): Prop {
  const size = TILE_SIZE;
  return {
    width: size,
    height: size,
    shapes: [
      rect(0, 0, size, size, "stone", 2),
      rect(0, 0, size, 1, "stone", 3),
      rect(0, 0, 1, size, "stone", 3),
      rect(size - 1, 0, 1, size, "stone", 1),
      rect(0, size - 1, size, 1, "stone", 1),
      pixel(5, 4, "stone", 1),
      pixel(11, 9, "stone", 3),
      pixel(9, 12, "stone", 1),
    ],
  };
}

const DAMASK = ["..m..", ".mmm.", "m.m.m", "mmmmm", "m.m.m", ".mmm.", "..m.."];

const CROWN_DEPTH = 5;
const DADO_ROW = 38;
const BASEBOARD_ROW = WALL_HEIGHT - 3;

function wallpaper(width: number, top: number, bottom: number): Shape[] {
  const shapes: Shape[] = [rect(0, top, width, bottom - top, "velvet", 1)];
  const legend = { m: { ramp: "velvet", shade: 2 } } as const;
  for (let y = top + 2; y < bottom - 6; y += 10) {
    const x = ((y - top - 2) / 10) % 2 === 0 ? 1 : 9;
    shapes.push(pattern(x, y, DAMASK, legend));
  }
  return shapes;
}

export function wallSegment(): Prop {
  const width = TILE_SIZE;
  const height = WALL_HEIGHT;
  return {
    width,
    height,
    shapes: [
      rect(0, 0, width, 1, "wood", 3),
      rect(0, 1, width, 2, "wood", 2),
      rect(0, 3, width, 1, "wood", 1),
      rect(0, 4, width, 1, "wood", 0),
      ...wallpaper(width, CROWN_DEPTH, DADO_ROW),
      rect(0, CROWN_DEPTH, width, 1, "velvet", 0),
      rect(0, DADO_ROW, width, 1, "wood", 3),
      rect(0, DADO_ROW + 1, width, 1, "wood", 1),
      rect(0, DADO_ROW + 2, width, BASEBOARD_ROW - DADO_ROW - 2, "wood", 2),
      rect(2, DADO_ROW + 4, 12, 1, "wood", 1),
      rect(2, DADO_ROW + 4, 1, 8, "wood", 1),
      rect(3, DADO_ROW + 11, 11, 1, "wood", 3),
      rect(13, DADO_ROW + 5, 1, 7, "wood", 3),
      rect(0, BASEBOARD_ROW, width, 1, "wood", 3),
      rect(0, BASEBOARD_ROW + 1, width, 1, "wood", 1),
      rect(0, BASEBOARD_ROW + 2, width, 1, "wood", 0),
    ],
  };
}

export const FRAME_BORDER = 3;

export function wallFrame(width: number, height: number): FramedProp {
  const interior: Rect = {
    x: FRAME_BORDER,
    y: FRAME_BORDER,
    width: width - FRAME_BORDER * 2,
    height: height - FRAME_BORDER * 2,
  };
  const right = width - 1;
  const bottom = height - 1;
  const corners: Shape[] = [
    [1, 1],
    [right - 1, 1],
    [1, bottom - 1],
    [right - 1, bottom - 1],
  ].flatMap(([x = 0, y = 0]) => [pixel(x, y, "brass", 4)]);
  const beads: Shape[] = [];
  for (let x = 4; x < width - 4; x += 3) {
    beads.push(pixel(x, 1, "brass", 4), pixel(x, bottom - 1, "brass", 3));
  }
  for (let y = 4; y < height - 4; y += 3) {
    beads.push(pixel(1, y, "brass", 4), pixel(right - 1, y, "brass", 3));
  }
  return {
    width,
    height,
    interior,
    shapes: [
      rect(0, 0, width, height, "brass", 0),
      rect(1, 1, width - 2, height - 2, "brass", 2),
      rect(1, 1, width - 2, 1, "brass", 3),
      rect(1, 1, 1, height - 2, "brass", 3),
      rect(1, bottom - 1, width - 2, 1, "brass", 1),
      rect(right - 1, 1, 1, height - 2, "brass", 1),
      ...beads,
      ...corners,
      rect(2, 2, width - 4, height - 4, "brass", 0),
      rect(interior.x, interior.y, interior.width, interior.height, "ink", 0),
    ],
  };
}

export function pictureLight(width: number): Prop {
  return {
    width,
    height: 4,
    shapes: [
      rect(width / 2 - 1, 0, 2, 2, "brass", 1),
      rect(0, 1, width, 2, "brass", 3),
      rect(0, 1, width, 1, "brass", 4),
      rect(1, 3, width - 2, 1, "glow", 4),
    ],
  };
}

export function pictureLightLamp(width: number): Lamp {
  return { x: width / 2, y: 14, radius: 34, strength: 2.4 };
}

export function plaque(): Prop {
  return {
    width: 14,
    height: 7,
    shapes: [
      rect(0, 0, 14, 7, "brass", 0),
      rect(1, 1, 12, 5, "brass", 3),
      rect(1, 1, 12, 1, "brass", 4),
      rect(3, 3, 8, 1, "brass", 1),
      rect(4, 5, 6, 1, "brass", 2),
    ],
  };
}

export function doorway(): Prop {
  const width = 36;
  const height = WALL_HEIGHT - 6;
  return {
    width,
    height,
    shapes: [
      ellipse(0, 0, width, 28, "marble", 2),
      rect(0, 14, width, height - 14, "marble", 2),
      ellipse(1, 1, width - 2, 26, "marble", 3),
      rect(1, 14, 3, height - 14, "marble", 3),
      rect(width - 4, 14, 3, height - 14, "marble", 1),
      ellipse(5, 5, width - 10, 22, "ink", 0),
      rect(5, 16, width - 10, height - 16, "ink", 0),
      rect(5, height - 8, width - 10, 1, "ink", 1),
      rect(5, height - 4, width - 10, 1, "ink", 1),
      rect(width / 2 - 2, 0, 4, 5, "marble", 4),
      rect(width / 2 - 2, 4, 4, 1, "marble", 1),
      rect(0, height - 2, width, 2, "marble", 1),
    ],
  };
}

const RUNNER_WIDTH = 48;

export function runner(length: number): Prop {
  const width = RUNNER_WIDTH;
  const shapes: Shape[] = [
    rect(0, 0, width, length, "velvet", 0),
    rect(1, 0, width - 2, length, "velvet", 2),
    rect(3, 0, 2, length, "brass", 2),
    rect(width - 5, 0, 2, length, "brass", 1),
    rect(7, 0, 1, length, "velvet", 1),
    rect(width - 8, 0, 1, length, "velvet", 1),
  ];
  const centre = width / 2;
  for (let y = 6; y < length; y += 20) {
    for (let step = 0; step < 6; step += 1) {
      const half = 5 - step;
      shapes.push(rect(centre - half - 1, y + step, half * 2 + 2, 1, "velvet", 3));
      shapes.push(rect(centre - half - 1, y + 11 - step, half * 2 + 2, 1, "velvet", 3));
    }
    shapes.push(rect(centre - 3, y + 3, 6, 6, "velvet", 1));
    shapes.push(rect(centre - 1, y + 5, 2, 2, "brass", 3));
    shapes.push(pixel(11, y + 5, "brass", 2), pixel(width - 12, y + 5, "brass", 2));
  }
  return { width, height: length, shapes };
}

export function bench(): Prop {
  const width = 44;
  const shapes: Shape[] = [
    ellipse(1, 15, width - 2, 5, "ink", 0),
    rect(0, 0, width, 11, "teal", 0),
    rect(1, 1, width - 2, 9, "teal", 2),
    rect(1, 1, width - 2, 1, "teal", 3),
  ];
  for (let x = 6; x < width - 3; x += 8) {
    shapes.push(line(x - 4, 2, x, 5, "teal", 1), line(x, 5, x + 4, 2, "teal", 1));
    shapes.push(line(x - 4, 9, x, 5, "teal", 1), line(x, 5, x + 4, 9, "teal", 1));
    shapes.push(pixel(x, 5, "teal", 0), pixel(x - 1, 4, "teal", 4));
  }
  shapes.push(
    rect(0, 11, width, 3, "teal", 1),
    rect(1, 11, width - 2, 1, "teal", 2),
    rect(0, 14, width, 3, "wood", 2),
    rect(0, 14, width, 1, "wood", 3),
    rect(0, 16, width, 1, "wood", 1),
    rect(2, 17, 3, 3, "wood", 1),
    rect(width - 5, 17, 3, 3, "wood", 1),
    rect(2, 19, 3, 1, "brass", 3),
    rect(width - 5, 19, 3, 1, "brass", 3),
  );
  return { width, height: 20, shapes };
}

interface Frond {
  angle: number;
  length: number;
  droop: number;
  shade: Shade;
}

const PALM_CROWN = { x: 16, y: 22 };

const PALM_FRONDS: readonly Frond[] = [
  { angle: -100, length: 18, droop: 4, shade: 1 },
  { angle: -60, length: 18, droop: 6, shade: 1 },
  { angle: -135, length: 17, droop: 7, shade: 1 },
  { angle: -20, length: 16, droop: 10, shade: 2 },
  { angle: -165, length: 16, droop: 11, shade: 2 },
  { angle: -80, length: 14, droop: 3, shade: 2 },
  { angle: 5, length: 14, droop: 12, shade: 3 },
  { angle: 180, length: 14, droop: 12, shade: 3 },
  { angle: -40, length: 12, droop: 8, shade: 3 },
  { angle: -120, length: 12, droop: 8, shade: 3 },
];

function frondShapes({ angle, length, droop, shade }: Frond): Shape[] {
  const radians = (angle * Math.PI) / 180;
  const dx = Math.cos(radians);
  const dy = Math.sin(radians);
  const pointAt = (t: number) => ({
    x: Math.round(PALM_CROWN.x + dx * length * t),
    y: Math.round(PALM_CROWN.y + dy * length * t + droop * t * t),
  });
  const shapes: Shape[] = [];
  const lighter = Math.min(4, shade + 1) as Shade;
  for (let step = 2; step <= length; step += 2) {
    const t = step / length;
    const at = pointAt(t);
    const reach = Math.max(1, Math.round(4 * (1 - t) + 1));
    shapes.push(line(at.x, at.y, at.x - Math.round(dy * reach), at.y + reach, "foliage", shade));
    shapes.push(line(at.x, at.y, at.x + Math.round(dy * reach), at.y + reach, "foliage", lighter));
  }
  let previous = pointAt(0);
  for (let step = 1; step <= length; step += 1) {
    const at = pointAt(step / length);
    shapes.push(line(previous.x, previous.y, at.x, at.y, "foliage", lighter));
    previous = at;
  }
  shapes.push(pixel(previous.x, previous.y, "foliage", Math.min(4, shade + 2) as Shade));
  return shapes;
}

const URN = [
  "..aBBBBBBBBBBBa..",
  ".aBdddddddddddBa.",
  "..acbbbbbbbbbba..",
  "...acbbbbbbbba...",
  "...accbbbbbbba...",
  "...acbbbbbbbba...",
  "....acbbbbbba....",
  ".....acbbbba.....",
  "......abbba......",
  ".....aBBBBBa.....",
  ".....aaaaaaa.....",
];

export function palm(): Prop {
  const urnLegend = {
    ...tones("brass", "axbcB"),
    d: { ramp: "ink", shade: 0 },
  } as const;
  return {
    width: 32,
    height: 48,
    shapes: [
      ellipse(6, 44, 20, 4, "ink", 0),
      rect(15, 22, 2, 14, "wood", 1),
      rect(15, 22, 1, 14, "wood", 2),
      ...PALM_FRONDS.flatMap(frondShapes),
      pattern(8, 36, URN, urnLegend),
      rect(11, 37, 10, 1, "wood", 0),
    ],
  };
}

const LAMP_SHADE_ROWS = 9;

export function floorLamp(): Prop {
  const width = 14;
  const shapes: Shape[] = [ellipse(1, 39, 12, 4, "ink", 0), pixel(7, 0, "brass", 3)];
  for (let row = 0; row < LAMP_SHADE_ROWS; row += 1) {
    const half = 3 + Math.round((row / (LAMP_SHADE_ROWS - 1)) * 3.5);
    const left = 7 - half;
    shapes.push(rect(left, row + 1, half * 2, 1, "glow", 3));
    shapes.push(pixel(left, row + 1, "glow", 2), pixel(left + half * 2 - 1, row + 1, "glow", 2));
    for (let x = left + 2; x < left + half * 2 - 1; x += 3) {
      shapes.push(pixel(x, row + 1, "glow", 4));
    }
  }
  shapes.push(
    rect(4, 1, 6, 1, "brass", 3),
    rect(0, LAMP_SHADE_ROWS + 1, width, 1, "glow", 1),
    rect(6, LAMP_SHADE_ROWS + 2, 2, 26, "brass", 2),
    rect(6, LAMP_SHADE_ROWS + 2, 1, 26, "brass", 3),
    rect(5, 22, 4, 2, "brass", 3),
    pixel(5, 22, "brass", 4),
    ellipse(2, 36, 10, 5, "brass", 1),
    ellipse(3, 36, 8, 3, "brass", 3),
    pixel(5, 37, "brass", 4),
  );
  return { width, height: 43, shapes };
}

export function floorLampLight(): Lamp {
  return { x: 7, y: 8, radius: 56, strength: 2.6 };
}

const ROPE_HEIGHT = 12;
const ROPE_ANCHOR_Y = 2;
const MIN_ROPE_LENGTH = 8;
const MAX_SAG = 4;

function ropePost(x: number): Shape[] {
  return [
    rect(x, 0, 3, 2, "brass", 3),
    pixel(x, 0, "brass", 4),
    rect(x + 1, 2, 1, 8, "brass", 2),
    rect(x, 10, 3, 2, "brass", 1),
  ];
}

export function velvetRope(length: number): Prop {
  if (!Number.isInteger(length) || length < MIN_ROPE_LENGTH) {
    throw new Error(`A velvet rope needs a whole length of at least ${MIN_ROPE_LENGTH}`);
  }
  const middle = (length - 1) / 2;
  const reach = middle - 1;
  const sag = Math.min(MAX_SAG, Math.floor(length / 5));
  const rope: Shape[] = [];
  for (let x = 2; x <= length - 3; x += 1) {
    const along = (x - middle) / reach;
    const y = ROPE_ANCHOR_Y + Math.round(sag * (1 - along * along));
    rope.push(pixel(x, y, "velvet", 3), pixel(x, y + 1, "velvet", 1));
  }
  return {
    width: length,
    height: ROPE_HEIGHT,
    shapes: [...rope, ...ropePost(0), ...ropePost(length - 3)],
  };
}

export function easel(canvas: readonly Shape[]): FramedProp {
  const interior: Rect = { x: 5, y: 6, width: 24, height: 22 };
  return {
    width: 34,
    height: 50,
    interior,
    shapes: [
      ellipse(4, 46, 26, 4, "ink", 0),
      line(17, 2, 17, 44, "wood", 1),
      line(14, 0, 4, 48, "wood", 3),
      line(15, 0, 5, 48, "wood", 2),
      line(20, 0, 30, 48, "wood", 2),
      line(19, 0, 29, 48, "wood", 1),
      rect(13, 0, 8, 2, "wood", 3),
      rect(8, 38, 18, 1, "wood", 2),
      rect(3, 4, 28, 26, "wood", 1),
      rect(4, 5, 26, 24, "marble", 4),
      rect(interior.x, interior.y, interior.width, interior.height, "marble", 3),
      ...canvas.map((shape) => offsetShape(shape, interior)),
      rect(2, 30, 30, 2, "wood", 3),
      rect(2, 32, 30, 1, "wood", 1),
      ellipse(22, 31, 9, 5, "wood", 3),
      pixel(24, 32, "rose", 3),
      pixel(26, 32, "teal", 3),
      pixel(28, 33, "glow", 3),
      pixel(25, 34, "ink", 0),
      line(6, 29, 11, 34, "wood", 4),
      pixel(5, 28, "ink", 0),
    ],
  };
}

export function vitrine(contents: readonly Shape[]): FramedProp {
  const width = 40;
  const interior: Rect = { x: 3, y: 2, width: 34, height: 18 };
  return {
    width,
    height: 44,
    interior,
    shapes: [
      ellipse(1, 40, width - 2, 4, "ink", 0),
      rect(0, 0, width, 22, "brass", 1),
      rect(0, 0, width, 1, "brass", 3),
      rect(1, 1, width - 2, 20, "ink", 1),
      ...contents.map((shape) => offsetShape(shape, interior)),
      line(2, 4, 4, 2, "marble", 3),
      line(2, 7, 7, 2, "marble", 2),
      rect(0, 21, width, 1, "brass", 4),
      rect(0, 22, width, 6, "brass", 0),
      rect(1, 22, width - 2, 5, "ink", 2),
      rect(4, 23, width - 8, 2, "marble", 1),
      line(3, 22, 6, 26, "marble", 2),
      rect(0, 27, width, 1, "brass", 3),
      rect(1, 28, width - 2, 12, "wood", 2),
      rect(1, 28, width - 2, 1, "wood", 3),
      rect(4, 30, width - 8, 7, "wood", 1),
      rect(5, 31, width - 10, 5, "wood", 2),
      rect(5, 36, width - 10, 1, "wood", 3),
      rect(1, 39, width - 2, 1, "wood", 0),
      rect(width / 2 - 4, 32, 8, 3, "brass", 3),
      rect(width / 2 - 3, 33, 6, 1, "brass", 1),
    ],
  };
}

export function vitrineGlow(): Lamp {
  return { x: 20, y: 11, radius: 26, strength: 1.3 };
}
