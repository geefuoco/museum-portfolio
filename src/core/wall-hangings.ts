import type { Rect } from "./geometry";
import type { Shade } from "./palette";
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

export const FRAME_BORDER = 4;
const PLAQUE = { width: 14, height: 5, gap: 2 } as const;

interface Bevel {
  lit: Shade;
  shaded: Shade;
}

const GILT_RINGS: readonly Bevel[] = [
  { lit: 8, shaded: 3 },
  { lit: 6, shaded: 4 },
  { lit: 1, shaded: 5 },
];

function ring(inset: number, width: number, height: number, bevel: Bevel): Shape[] {
  const span = width - inset * 2;
  const tall = height - inset * 2;
  return [
    rect(inset, inset, span, tall, "brass", bevel.shaded),
    rect(inset, inset, span - 1, 1, "brass", bevel.lit),
    rect(inset, inset, 1, tall - 1, "brass", bevel.lit),
  ];
}

function giltFrame(width: number, height: number): Shape[] {
  const right = width - 1;
  const bottom = height - 1;
  const middle = Math.floor(width / 2);
  return [
    rect(1, height, width, 1, "plaster", 2),
    rect(width, 1, 1, height, "plaster", 3),
    rect(0, 0, width, height, "wood", 0),
    ...GILT_RINGS.flatMap((bevel, index) => ring(index + 1, width, height, bevel)),
    pixel(1, 1, "brass", 8),
    pixel(2, 2, "brass", 8),
    pixel(right - 2, 2, "brass", 7),
    pixel(2, bottom - 2, "brass", 6),
    pixel(right - 2, bottom - 2, "brass", 3),
    rect(middle - 2, 1, 4, 1, "brass", 8),
    rect(middle - 1, 2, 2, 1, "brass", 7),
    ...beads(width, height),
  ];
}

const BEAD_PITCH = 4;

function beads(width: number, height: number): Shape[] {
  const shapes: Shape[] = [];
  for (let x = 5; x < width - 5; x += BEAD_PITCH) {
    shapes.push(pixel(x, 2, "brass", 8), pixel(x + 1, height - 3, "brass", 6));
  }
  for (let y = 5; y < height - 5; y += BEAD_PITCH) {
    shapes.push(pixel(2, y, "brass", 8), pixel(width - 3, y + 1, "brass", 6));
  }
  return shapes;
}

function plaque(centreX: number, top: number): Shape[] {
  const left = Math.round(centreX - PLAQUE.width / 2);
  const inner = PLAQUE.width - 2;
  return [
    rect(left, top, PLAQUE.width, PLAQUE.height, "wood", 0),
    rect(left + 1, top + 1, inner, PLAQUE.height - 2, "brass", 5),
    rect(left + 1, top + 1, inner, 1, "brass", 7),
    rect(left + 1, top + PLAQUE.height - 2, inner, 1, "brass", 3),
    rect(left + 3, top + 2, inner - 4, 1, "brass", 2),
    pixel(left + 1, top + 1, "brass", 8),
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
