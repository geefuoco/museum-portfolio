import type { Material, RampName, Shade } from "./palette";
import type { Shape } from "./raster";

export function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  ramp: RampName,
  shade: Shade,
): Shape {
  return { kind: "rect", x, y, width, height, material: { ramp, shade } };
}

export function pixel(x: number, y: number, ramp: RampName, shade: Shade): Shape {
  return { kind: "pixel", x, y, material: { ramp, shade } };
}

export function line(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ramp: RampName,
  shade: Shade,
): Shape {
  return { kind: "line", x0, y0, x1, y1, material: { ramp, shade } };
}

export function ellipse(
  x: number,
  y: number,
  width: number,
  height: number,
  ramp: RampName,
  shade: Shade,
): Shape {
  return { kind: "ellipse", x, y, width, height, material: { ramp, shade } };
}

export function pattern(
  x: number,
  y: number,
  rows: readonly string[],
  legend: Readonly<Record<string, Material>>,
): Shape {
  return { kind: "pattern", x, y, rows, legend };
}

export function tones(ramp: RampName, darkToLight: string): Record<string, Material> {
  const legend: Record<string, Material> = {};
  [...darkToLight].forEach((character, shade) => {
    legend[character] = { ramp, shade: shade as Shade };
  });
  return legend;
}
