import type { Point } from "./geometry";
import { RAMP_NAMES, rampIndex, type Material, type Shade } from "./palette";

export type Shape =
  | { kind: "pixel"; x: number; y: number; material: Material }
  | { kind: "rect"; x: number; y: number; width: number; height: number; material: Material }
  | { kind: "ellipse"; x: number; y: number; width: number; height: number; material: Material }
  | { kind: "line"; x0: number; y0: number; x1: number; y1: number; material: Material }
  | {
      kind: "pattern";
      x: number;
      y: number;
      rows: readonly string[];
      legend: Readonly<Record<string, Material>>;
    };

export interface MaterialFrame {
  readonly width: number;
  readonly height: number;
  readonly ramps: Uint8Array;
  readonly shades: Uint8Array;
}

const NOTHING_DRAWN = 0;

export const DETAIL_SCALE = 2;

export function createFrame(width: number, height: number): MaterialFrame {
  return {
    width,
    height,
    ramps: new Uint8Array(width * height),
    shades: new Uint8Array(width * height),
  };
}

export function enlargeFrame(world: MaterialFrame, factor: number): MaterialFrame {
  const detail = createFrame(world.width * factor, world.height * factor);
  for (let y = 0; y < detail.height; y += 1) {
    for (let x = 0; x < detail.width; x += 1) {
      const from = Math.floor(y / factor) * world.width + Math.floor(x / factor);
      const to = y * detail.width + x;
      detail.ramps[to] = world.ramps[from] ?? NOTHING_DRAWN;
      detail.shades[to] = world.shades[from] ?? 0;
    }
  }
  return detail;
}

export function overlayFiveShadeWorld(detail: MaterialFrame, world: MaterialFrame): void {
  const enlarged = enlargeFrame(world, DETAIL_SCALE);
  for (let index = 0; index < enlarged.ramps.length; index += 1) {
    const ramp = enlarged.ramps[index] ?? NOTHING_DRAWN;
    if (ramp !== NOTHING_DRAWN) {
      detail.ramps[index] = ramp;
      detail.shades[index] = (enlarged.shades[index] ?? 0) * 2;
    }
  }
}

function ninefold(material: Material): Material {
  return { ramp: material.ramp, shade: (material.shade * 2) as Shade };
}

export function ninefoldShades(shapes: readonly Shape[]): Shape[] {
  return shapes.map((shape) => {
    if (shape.kind === "pattern") {
      const legend = Object.fromEntries(
        Object.entries(shape.legend).map(([key, material]) => [key, ninefold(material)]),
      );
      return { ...shape, legend };
    }
    return { ...shape, material: ninefold(shape.material) };
  });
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
  const dx = Math.round(origin.x);
  const dy = Math.round(origin.y);
  for (const shape of shapes) {
    if (shape.kind === "pattern") {
      stampPattern(frame, shape.rows, shape.legend, shape.x + dx, shape.y + dy);
      continue;
    }
    const plot = plotter(frame, shape.material, dx, dy);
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

export function offsetShape(shape: Shape, by: Point): Shape {
  if (shape.kind === "line") {
    return {
      ...shape,
      x0: shape.x0 + by.x,
      y0: shape.y0 + by.y,
      x1: shape.x1 + by.x,
      y1: shape.y1 + by.y,
    };
  }
  return { ...shape, x: shape.x + by.x, y: shape.y + by.y };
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

function stampPattern(
  frame: MaterialFrame,
  rows: readonly string[],
  legend: Readonly<Record<string, Material>>,
  left: number,
  top: number,
): void {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      const material = legend[row.charAt(x)];
      if (material) {
        plotter(frame, material, left, top)(x, y);
      }
    }
  });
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
