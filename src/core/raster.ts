import type { Point } from "./geometry";
import { RAMP_NAMES, rampIndex, type Material, type Shade } from "./palette";

export type Shape =
  | { kind: "pixel"; x: number; y: number; material: Material }
  | { kind: "rect"; x: number; y: number; width: number; height: number; material: Material }
  | { kind: "ellipse"; x: number; y: number; width: number; height: number; material: Material }
  | { kind: "line"; x0: number; y0: number; x1: number; y1: number; material: Material };

export interface MaterialFrame {
  readonly width: number;
  readonly height: number;
  readonly ramps: Uint8Array;
  readonly shades: Uint8Array;
}

const NOTHING_DRAWN = 0;

export function createFrame(width: number, height: number): MaterialFrame {
  return {
    width,
    height,
    ramps: new Uint8Array(width * height),
    shades: new Uint8Array(width * height),
  };
}

export function materialAt(frame: MaterialFrame, x: number, y: number): Material | undefined {
  if (!isInside(frame, x, y)) {
    return undefined;
  }
  const index = y * frame.width + x;
  const ramp = RAMP_NAMES[(frame.ramps[index] ?? NOTHING_DRAWN) - 1];
  if (ramp === undefined) {
    return undefined;
  }
  return { ramp, shade: frame.shades[index] as Shade };
}

export function drawShapes(
  frame: MaterialFrame,
  shapes: readonly Shape[],
  origin: Point = { x: 0, y: 0 },
): void {
  for (const shape of shapes) {
    const plot = plotter(frame, shape.material, Math.round(origin.x), Math.round(origin.y));
    switch (shape.kind) {
      case "pixel":
        plot(shape.x, shape.y);
        break;
      case "rect":
        fillRect(plot, shape.x, shape.y, shape.width, shape.height);
        break;
      case "ellipse":
        fillEllipse(plot, shape.x, shape.y, shape.width, shape.height);
        break;
      case "line":
        drawLine(plot, shape.x0, shape.y0, shape.x1, shape.y1);
        break;
    }
  }
}

type Plot = (x: number, y: number) => void;

function isInside(frame: MaterialFrame, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < frame.width && y < frame.height;
}

function plotter(frame: MaterialFrame, material: Material, dx: number, dy: number): Plot {
  const ramp = rampIndex(material.ramp);
  return (x, y) => {
    const fx = x + dx;
    const fy = y + dy;
    if (!isInside(frame, fx, fy)) {
      return;
    }
    const index = fy * frame.width + fx;
    frame.ramps[index] = ramp;
    frame.shades[index] = material.shade;
  };
}

function fillRect(plot: Plot, x: number, y: number, width: number, height: number): void {
  for (let row = y; row < y + height; row += 1) {
    for (let column = x; column < x + width; column += 1) {
      plot(column, row);
    }
  }
}

function fillEllipse(plot: Plot, x: number, y: number, width: number, height: number): void {
  const radiusX = width / 2;
  const radiusY = height / 2;
  const centreX = x + radiusX;
  const centreY = y + radiusY;
  for (let row = y; row < y + height; row += 1) {
    for (let column = x; column < x + width; column += 1) {
      const nx = (column + 0.5 - centreX) / radiusX;
      const ny = (row + 0.5 - centreY) / radiusY;
      if (nx * nx + ny * ny <= 1) {
        plot(column, row);
      }
    }
  }
}

function drawLine(plot: Plot, x0: number, y0: number, x1: number, y1: number): void {
  const [startX, startY, endX, endY] = x0 <= x1 ? [x0, y0, x1, y1] : [x1, y1, x0, y0];
  const dx = endX - startX;
  const dy = Math.abs(endY - startY);
  const stepY = endY >= startY ? 1 : -1;
  const steep = dy > dx;
  const length = Math.max(dx, dy);
  for (let step = 0; step <= length; step += 1) {
    const t = length === 0 ? 0 : step / length;
    const column = steep ? Math.round(startX + t * dx) : startX + step;
    const row = steep ? startY + step * stepY : Math.round(startY + t * dy * stepY);
    plot(column, row);
  }
}
