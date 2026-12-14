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

export const FRAME_BORDER = 2;
const PLAQUE = { width: 9, height: 3, gap: 2 } as const;

function giltFrame(width: number, height: number): Shape[] {
  const right = width - 1;
  const bottom = height - 1;
  return [
    rect(1, height, width, 1, "plaster", 1),
    rect(width, 1, 1, height, "plaster", 1),
    rect(0, 0, width, height, "wood", 0),
    rect(1, 1, width - 2, 1, "brass", 4),
    rect(1, 1, 1, height - 2, "brass", 3),
    rect(1, bottom - 1, width - 2, 1, "brass", 1),
    rect(right - 1, 2, 1, height - 3, "brass", 2),
  ];
}

function plaque(centreX: number, top: number): Shape[] {
  const left = Math.round(centreX - PLAQUE.width / 2);
  return [
    rect(left, top, PLAQUE.width, PLAQUE.height, "wood", 0),
    rect(left + 1, top + 1, PLAQUE.width - 2, 1, "brass", 3),
    pixel(left + 1, top + 1, "brass", 4),
  ];
}

export function wallHanging(
  painting: Painting,
  canvas: { width: number; height: number },
): WallHanging {
  const width = canvas.width + FRAME_BORDER * 2;
  const frameHeight = canvas.height + FRAME_BORDER * 2;
  const interior: Rect = { x: FRAME_BORDER, y: FRAME_BORDER, ...canvas };
  const plaqueTop = frameHeight + PLAQUE.gap;
  return {
    width,
    height: plaqueTop + PLAQUE.height,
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
