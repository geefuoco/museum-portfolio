import type { Point } from "./geometry";
import type { Material, RampName, Shade } from "./palette";
import type { Shape } from "./raster";
import { pixel } from "./shapes";

export const OUTLINE: Material = { ramp: "ink", shade: 5 };

export type Cells = Map<string, { x: number; y: number; material: Material }>;

export interface LatheRow {
  half: number;
  bias?: number;
  ramp?: RampName;
}

const LIGHT = normalised(-0.42, -0.5, 0.76);

const NEIGHBOURS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function normalised(x: number, y: number, z: number): { x: number; y: number; z: number } {
  const length = Math.hypot(x, y, z);
  return { x: x / length, y: y / length, z: z / length };
}

export function shadeOf(value: number): Shade {
  return Math.max(0, Math.min(8, Math.round(value))) as Shade;
}

export function lit(nx: number, ny: number): number {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return Math.max(0, nx * LIGHT.x + ny * LIGHT.y + nz * LIGHT.z);
}

export function rounded(
  ramp: RampName,
  dark: number,
  light: number,
  nx: number,
  ny: number,
  bias = 0,
): Material {
  return { ramp, shade: shadeOf(dark + (light - dark) * lit(nx, ny) + bias) };
}

export function cells(): Cells {
  return new Map();
}

export function paint(into: Cells, x: number, y: number, material: Material): void {
  into.set(`${x},${y}`, { x, y, material });
}

export function has(part: Cells, x: number, y: number): boolean {
  return part.has(`${x},${y}`);
}

export function merge(...parts: Cells[]): Cells {
  const merged = cells();
  for (const part of parts) {
    for (const [key, cell] of part) {
      merged.set(key, cell);
    }
  }
  return merged;
}

export function toShapes(part: Cells): Shape[] {
  return [...part.values()].map(({ x, y, material }) => pixel(x, y, material.ramp, material.shade));
}

export function outlineOf(part: Cells): Point[] {
  const around = new Map<string, Point>();
  for (const { x, y } of part.values()) {
    for (const [dx, dy] of NEIGHBOURS) {
      const key = `${x + dx},${y + dy}`;
      if (!part.has(key)) {
        around.set(key, { x: x + dx, y: y + dy });
      }
    }
  }
  return [...around.values()];
}

export function outlined(part: Cells, outline: Material = OUTLINE): Shape[] {
  return [
    ...outlineOf(part).map(({ x, y }) => pixel(x, y, outline.ramp, outline.shade)),
    ...toShapes(part),
  ];
}

export function lathe(
  centreX: number,
  top: number,
  rows: readonly LatheRow[],
  ramp: RampName,
  dark: number,
  light: number,
): Cells {
  const part = cells();
  rows.forEach((row, index) => {
    const y = top + index;
    for (let x = Math.floor(centreX - row.half); x <= Math.ceil(centreX + row.half); x += 1) {
      const u = (x + 0.5 - centreX) / row.half;
      if (Math.abs(u) >= 1) {
        continue;
      }
      const shade = dark + (light - dark) * lit(u, 0) + (row.bias ?? 0);
      paint(part, x, y, { ramp: row.ramp ?? ramp, shade: shadeOf(shade) });
    }
  });
  return part;
}

export function ellipseCells(
  centre: Point,
  radiusX: number,
  radiusY: number,
  material: (nx: number, ny: number) => Material | undefined,
): Cells {
  const part = cells();
  for (let y = Math.floor(centre.y - radiusY); y <= Math.ceil(centre.y + radiusY); y += 1) {
    for (let x = Math.floor(centre.x - radiusX); x <= Math.ceil(centre.x + radiusX); x += 1) {
      const nx = (x + 0.5 - centre.x) / radiusX;
      const ny = (y + 0.5 - centre.y) / radiusY;
      if (nx * nx + ny * ny > 1) {
        continue;
      }
      const chosen = material(nx, ny);
      if (chosen) {
        paint(part, x, y, chosen);
      }
    }
  }
  return part;
}

export function insidePolygon(points: readonly Point[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const a = points[i];
    const b = points[j];
    if (!a || !b) {
      continue;
    }
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

export function polygonCells(
  points: readonly Point[],
  material: (x: number, y: number) => Material | undefined,
): Cells {
  const part = cells();
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y += 1) {
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x += 1) {
      if (!insidePolygon(points, x + 0.5, y + 0.5)) {
        continue;
      }
      const chosen = material(x, y);
      if (chosen) {
        paint(part, x, y, chosen);
      }
    }
  }
  return part;
}

export function star(x: number, y: number, arm = 1): Shape[] {
  const shapes: Shape[] = [pixel(x, y, "glow", 8)];
  for (let step = 1; step <= arm; step += 1) {
    const shade: Shade = step === arm ? 4 : 6;
    shapes.push(
      pixel(x - step, y, "glow", shade),
      pixel(x + step, y, "glow", shade),
      pixel(x, y - step, "glow", shade),
      pixel(x, y + step, "glow", shade),
    );
  }
  return shapes;
}
