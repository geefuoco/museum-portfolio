import { pixels, width, height } from "./pixels.mjs";
import { region, blend, add, halo, clamp, tone } from "./materials.mjs";
import { sunlight, SUN } from "../../../src/core/sunlight.ts";

const span = (t, w) => Math.exp(-((t / w) ** 2));
function lit(c, amount) {
  return tone(c, amount ** 0.9, amount, amount ** 1.12);
}
function sunlightOnFloor() {
  const light = new Float32Array(pixels.length);
  for (let y = 165; y < 236; y++)
    for (let x = 116; x < 570; x++) if (sunlight(x * 2 + 1, y * 2 + 1)) light[y * width + x] = 1;
  region(110, 163, 466, 78, (x, y, c) => {
    const i = y * width + x;
    const glow =
      light[i] * 0.54 + (light[i + 1] + light[i - 1] + light[i + width] + light[i - width]) * 0.115;
    const value = glow * (0.8 - (0.24 * (y - 165)) / 75);
    return add(c, 0xffe29c, value * (0.12 + (c >> 16) / 440));
  });
}
function daylight(x, y) {
  const u = Math.abs(x - 320);
  if (y < 150) return 0.66 + 0.36 * span(u - 120, 140) - 0.14 * clamp((22 - y) / 22);
  const front = clamp((y - 150) / 110);
  return 0.8 + 0.2 * front * span(u, 230) - 0.2 * clamp((u - 170) / 150) + 0.05 * span(u, 90);
}
const lanterns = [
  [259, 44, 1],
  [380, 44, 1],
  [30, 72, 0.7],
  [609, 72, 0.7],
];
export function backdrop(daylightOn, displays) {
  region(0, 0, width, height, (x, y, c) => lit(c, daylight(x, y)));
  if (daylightOn) sunlightOnFloor();
  for (const x of [152, 487]) {
    halo(x, 120, 90, 60, 0xffb050, 0.1);
    halo(x + 30, 200, 100, 60, 0xffb868, 0.12);
  }
  for (const [x, y, k] of lanterns) {
    halo(x, y, 52, 56, 0xf09040, 0.3 * k);
    halo(x, y, 20, 26, 0xffb050, 0.4 * k);
  }
  for (const { cx: x } of displays) {
    shadow(x, 199, 74, 22, 0.8);
    shadow(x, 203, 57, 9, 0.8);
    for (const i of [-48, 48]) shadow(x + i, 209, 15, 6, 0.8);
  }
  shadow(558, 326, 78, 20, 0.85);
  shadow(134, 326, 70, 16, 0.85);
  shadow(54, 328, 32, 10, 0.8);
}
export function shadow(x, y, w, h, k) {
  region(x - w, y - h, w * 2 + 1, h * 2 + 1, (i, j, c) =>
    blend(c, 0x1d0d07, k * clamp(1 - ((i - x) / w) ** 2 - ((j - y) / h) ** 2)),
  );
}
const outlined = (c) => blend(c, 0x1d0d07, 0.84);
export function decorate(paint, front = false) {
  const bg = pixels.slice();
  pixels.fill(0);
  paint();
  const art = pixels.slice();
  region(0, 0, width, height, (x, y, c) => {
    const i = y * width + x;
    const touches = art[i - 1] || art[i + 1] || art[i - width] || art[i + width];
    if (!c) return !front && touches ? outlined(bg[i]) : bg[i];
    const lamp = front ? span(x - 584, 47) * span(y - 278, 26) : 0;
    return add(lit(c, 0.9 + lamp * 0.2), 0xffa331, lamp * 0.14);
  });
  return art;
}
export function stand(paint, feet) {
  for (const foot of feet) shadow(...foot);
  decorate(paint);
}
export function atmosphere(displays) {
  for (const x of [152, 487])
    region(x - 60, 0, 185, 243, (i, j, c) => {
      const height = clamp((j - 60) / 70) * clamp((239 - j) / 100);
      const offset = i - x - ((j - 79) * SUN.across) / (1 + SUN.depth);
      return add(c, 0xffcd85, 0.12 * height * span(offset, 40));
    });
  halo(586, 262, 60, 56, 0xffa030, 0.2);
  for (const { cx, piece, frame } of displays)
    for (const [dx, ...glow] of piece?.glow(frame) ?? []) halo(cx + dx, ...glow);
  region(0, 0, width, height, (x, y, c) => {
    const xEdge = Math.abs(x - 320) / 320,
      yEdge = Math.abs(y - 185) / 183;
    return blend(c, 0x1a0c08, clamp(xEdge ** 5 * 0.3 + yEdge ** 5 * 0.26));
  });
}
export function bloom() {
  const source = pixels.slice();
  const pool = new Float32Array(width * height);
  source.forEach((c, i) => {
    pool[i] = clamp(((c >> 16) * 0.36 + ((c >> 8) & 255) * 0.56 + (c & 255) * 0.08 - 165) / 80);
  });
  const strip = new Float32Array(width * height);
  for (let r of [7, 12, 26]) {
    const span = 2 * r + 1;
    for (let y = 0; y < height; y++) {
      let sum = 0;
      for (let x = -r; x < width; x++) {
        if (x + r < width) sum += pool[y * width + x + r];
        if (x > r) sum -= pool[y * width + x - r - 1];
        if (x >= 0) strip[y * width + x] = sum / span;
      }
    }
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let y = -r; y < height; y++) {
        if (y + r < height) sum += strip[(y + r) * width + x];
        if (y > r) sum -= strip[(y - r - 1) * width + x];
        if (y >= 0) pool[y * width + x] = sum / span;
      }
    }
    const strength = r === 7 ? 0.05 : r === 12 ? 0.07 : 0.12;
    region(0, 0, width, height, (x, y, c) => add(c, 0xffce86, strength * pool[y * width + x]));
  }
}
