import type { Rect } from "./geometry";
import type { Shape } from "./raster";
import { offsetShape } from "./raster";
import { pixel, rect } from "./shapes";

export type Painting = (width: number, height: number) => Shape[];

export interface WallHanging {
  width: number;
  height: number;
  interior: Rect;
  shapes: Shape[];
}

export const FRAME_BORDER = 3;
const PLAQUE = { width: 13, height: 5, overlap: 1 } as const;

function giltFrame(width: number, height: number): Shape[] {
  const right = width - 1;
  const bottom = height - 1;
  const beads: Shape[] = [];
  for (let x = 4; x < width - 4; x += 3) {
    beads.push(pixel(x, 1, "brass", 4), pixel(x, bottom - 1, "brass", 2));
  }
  for (let y = 4; y < height - 4; y += 3) {
    beads.push(pixel(1, y, "brass", 4), pixel(right - 1, y, "brass", 2));
  }
  return [
    rect(1, height, width, 1, "plaster", 1),
    rect(width, 1, 1, height, "plaster", 1),
    rect(0, 0, width, height, "wood", 0),
    rect(1, 1, width - 2, height - 2, "brass", 3),
    rect(1, 1, width - 2, 1, "brass", 4),
    rect(1, 1, 1, height - 2, "brass", 4),
    rect(1, bottom - 1, width - 2, 1, "brass", 1),
    rect(right - 1, 1, 1, height - 2, "brass", 1),
    ...beads,
    pixel(1, 1, "brass", 4),
    pixel(right - 1, bottom - 1, "brass", 1),
    rect(2, 2, width - 4, height - 4, "wood", 1),
  ];
}

function plaque(centreX: number, top: number): Shape[] {
  const left = Math.round(centreX - PLAQUE.width / 2);
  return [
    rect(left + 1, top + PLAQUE.height, PLAQUE.width, 1, "wood", 0),
    rect(left, top, PLAQUE.width, PLAQUE.height, "wood", 0),
    rect(left + 1, top + 1, PLAQUE.width - 2, PLAQUE.height - 2, "brass", 3),
    rect(left + 1, top + 1, PLAQUE.width - 2, 1, "brass", 4),
    rect(left + 3, top + 2, PLAQUE.width - 6, 1, "brass", 1),
  ];
}

export function wallHanging(
  painting: Painting,
  canvas: { width: number; height: number },
): WallHanging {
  const width = canvas.width + FRAME_BORDER * 2;
  const frameHeight = canvas.height + FRAME_BORDER * 2;
  const interior: Rect = { x: FRAME_BORDER, y: FRAME_BORDER, ...canvas };
  const plaqueTop = frameHeight + PLAQUE.overlap;
  return {
    width,
    height: plaqueTop + PLAQUE.height + 1,
    interior,
    shapes: [
      ...giltFrame(width, frameHeight),
      ...painting(canvas.width, canvas.height).map((shape) =>
        offsetShape(shape, { x: interior.x, y: interior.y }),
      ),
      ...plaque(width / 2, plaqueTop),
    ],
  };
}
