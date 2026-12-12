import type { Lamp } from "./lighting";
import type { RampName, Shade } from "./palette";
import type { Shape } from "./raster";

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

export type FrameSize = "small" | "large";

export const TILE_SIZE = 16;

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

export function wallSegment(): Prop {
  const width = TILE_SIZE;
  const height = TILE_SIZE * 2;
  return {
    width,
    height,
    shapes: [
      rect(0, 0, width, height, "plaster", 2),
      rect(0, 0, width, 1, "wood", 3),
      rect(0, 1, width, 2, "wood", 1),
      rect(0, 3, width, 1, "plaster", 1),
      rect(0, height - 6, width, 1, "wood", 3),
      rect(0, height - 5, width, 4, "wood", 2),
      rect(0, height - 1, width, 1, "wood", 0),
    ],
  };
}

const FRAME_SIZES: Readonly<Record<FrameSize, { width: number; height: number }>> = {
  small: { width: 20, height: 24 },
  large: { width: 40, height: 32 },
};

const FRAME_BORDER = 2;

export function wallFrame(size: FrameSize): FramedProp {
  const { width, height } = FRAME_SIZES[size];
  const interior: Rect = {
    x: FRAME_BORDER,
    y: FRAME_BORDER,
    width: width - FRAME_BORDER * 2,
    height: height - FRAME_BORDER * 2,
  };
  return {
    width,
    height,
    interior,
    shapes: [
      rect(0, 0, width, height, "brass", 0),
      rect(1, 1, width - 2, height - 2, "brass", 3),
      rect(1, 1, width - 2, 1, "brass", 4),
      rect(1, 1, 1, height - 2, "brass", 4),
      rect(1, height - 2, width - 2, 1, "brass", 2),
      rect(width - 2, 1, 1, height - 2, "brass", 2),
      rect(interior.x, interior.y, interior.width, interior.height, "ink", 0),
    ],
  };
}

export function pedestal(): Prop {
  return {
    width: 16,
    height: 24,
    shapes: [
      rect(0, 0, 16, 8, "marble", 0),
      rect(1, 1, 14, 5, "marble", 4),
      rect(1, 6, 14, 1, "marble", 3),
      rect(2, 8, 12, 12, "marble", 0),
      rect(3, 8, 10, 12, "marble", 2),
      rect(3, 8, 1, 12, "marble", 3),
      rect(12, 8, 1, 12, "marble", 1),
      rect(0, 20, 16, 4, "marble", 0),
      rect(1, 20, 14, 1, "marble", 3),
      rect(1, 21, 14, 2, "marble", 2),
    ],
  };
}

export function bench(): Prop {
  return {
    width: 32,
    height: 12,
    shapes: [
      rect(0, 0, 32, 10, "wood", 0),
      rect(1, 1, 30, 2, "wood", 3),
      rect(1, 3, 30, 1, "wood", 1),
      rect(1, 4, 30, 2, "wood", 3),
      rect(1, 7, 30, 2, "wood", 2),
      rect(2, 10, 2, 2, "wood", 1),
      rect(28, 10, 2, 2, "wood", 1),
    ],
  };
}

export function fern(): Prop {
  return {
    width: 16,
    height: 24,
    shapes: [
      ellipse(0, 0, 16, 14, "foliage", 1),
      ellipse(1, 1, 13, 11, "foliage", 2),
      ellipse(2, 1, 8, 7, "foliage", 3),
      line(8, 7, 2, 3, "foliage", 3),
      line(8, 7, 13, 2, "foliage", 3),
      line(8, 7, 3, 11, "foliage", 1),
      pixel(4, 3, "foliage", 4),
      pixel(6, 2, "foliage", 4),
      pixel(9, 4, "foliage", 4),
      rect(2, 13, 12, 1, "wood", 4),
      rect(2, 14, 12, 1, "wood", 3),
      rect(2, 15, 12, 1, "wood", 1),
      rect(4, 16, 8, 7, "wood", 2),
      rect(4, 16, 1, 7, "wood", 3),
      rect(11, 16, 1, 7, "wood", 1),
      rect(4, 23, 8, 1, "wood", 0),
    ],
  };
}

export function floorLamp(): Prop {
  return {
    width: 8,
    height: 32,
    shapes: [
      rect(1, 0, 6, 1, "glow", 4),
      rect(0, 1, 8, 4, "glow", 3),
      rect(0, 5, 8, 1, "glow", 1),
      rect(3, 6, 1, 23, "brass", 3),
      rect(4, 6, 1, 23, "brass", 1),
      rect(1, 29, 6, 1, "brass", 4),
      rect(1, 30, 6, 1, "brass", 2),
      rect(0, 31, 8, 1, "brass", 0),
    ],
  };
}

export function floorLampLight(): Lamp {
  return { x: 4, y: 3, radius: 48, strength: 2.5 };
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
