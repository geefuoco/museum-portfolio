import { pixels, width, height } from "./pixels.mjs";
import { region, grain, hash, blend, add, halo, clamp, rgb } from "./materials.mjs";
import { sunlight, SUN } from "../../../src/core/sunlight.ts";

const span = (t, w) => Math.exp(-((t / w) ** 2));
function contrast(c, amount, lift = 0) {
  const light = (v) => Math.round(255 * (v / 255) ** 1.32 * amount + lift);
  return rgb(light(c >> 16), light((c >> 8) & 255), light(c & 255));
}
function sunlightOnStone() {
  const light = new Float32Array(pixels.length);
  for (let y = 165; y < 236; y++)
    for (let x = 116; x < 570; x++) if (sunlight(x * 2 + 1, y * 2 + 1)) light[y * width + x] = 1;
  region(110, 163, 466, 78, (x, y, c) => {
    const i = y * width + x;
    const glow =
      light[i] * 0.54 + (light[i + 1] + light[i - 1] + light[i + width] + light[i - width]) * 0.115;
    const value = glow * (0.8 - (0.24 * (y - 165)) / 75);
    return add(c, 0xffab52, value * (0.2 + (c >> 16) / 236));
  });
}
export function backdrop(daylightOn, displays) {
  region(0, 0, width, height, (x, y, c) => {
    const center = span(x - 320, 220);
    const window = span(Math.abs(x - 320) - 168, 58);
    const wall = clamp((155 - y) / 6);
    const bounce = window * 0.38 + center * 0.24;
    const grainValue = wall * (0.16 * grain(x / 5, y / 6) + 0.1 * hash(x, y) - 0.13);
    const daylight = 0.45 + center * 0.21 + span(y - 244, 57) * 0.4 + bounce + grainValue;
    c = contrast(c, daylight);
    c = add(c, 0x15213e, 0.3 + wall * 0.23);
    return c;
  });
  if (daylightOn) sunlightOnStone();
  for (const x of [152, 487]) {
    halo(x, 64, 117, 145, 0xff9b38, 0.2);
    halo(x, 74, 90, 110, 0xffe1a0, 0.19);
    halo(x + 45, 196, 104, 67, 0xffc67b, 0.12);
  }
  halo(320, 280, 144, 63, 0xffc37b, 0.18);
  halo(320, 34, 65, 68, 0xe8964f, 0.11);
  halo(320, 116, 70, 64, 0xff9850, 0.14);
  for (const x of [253, 387]) {
    halo(x, 42, 56, 61, 0xf07c25, 0.22);
    halo(x, 42, 23, 30, 0xff9d31, 0.55);
  }
  for (const { cx: x } of displays) {
    shadow(x, 199, 74, 22, 0.91);
    shadow(x, 202, 57, 9, 0.95);
    for (const i of [-48, 48]) shadow(x + i, 209, 15, 6, 0.93);
  }
  shadow(534, 320, 107, 34, 0.94);
  shadow(128, 322, 93, 28, 0.93);
  shadow(54, 327, 36, 12, 0.87);
  for (const x of [96, 173]) shadow(x, 330, 17, 7, 0.93);
}
export function shadow(x, y, w, h, k) {
  region(x - w, y - h, w * 2 + 1, h * 2 + 1, (i, j, c) =>
    blend(c, 0x0f0d19, k * clamp(1 - ((i - x) / w) ** 2 - ((j - y) / h) ** 2)),
  );
}
export function decorate(paint, front = false) {
  const bg = pixels.slice();
  pixels.fill(0);
  paint();
  const art = pixels.slice();
  region(0, 0, width, height, (x, y, c) => {
    const i = y * width + x;
    const s = x < 320 ? 1 : -1;
    const side = art[i + s],
      above = art[i - width];
    if (!c) {
      if (!front && (side || above || art[i - s] || art[i + width]))
        return blend(bg[i], 0x1a1122, 0.84);
      return bg[i];
    }
    const rough = 0.15 * grain(x / 4, y / 4) + 0.1 * hash(x, y) - 0.12;
    const reflection = span(x - 584, 47) * span(y - 278, 26);
    const lit = front ? 0.84 + reflection * 0.64 : 0.87 + span(Math.abs(x - 320) - 201, 47) * 0.39;
    const patina = front ? 0.2 * grain(x / 19, y / 2) : y < 159 ? 0.14 * grain(x / 7, y / 5) : 0.06;
    const factor = lit * (0.92 + patina + rough);
    c = contrast(c, factor);
    c = add(c, 0x181631, front ? 0.31 : 0.35);
    const facing = !above || !side;
    const rim = (!art[i - width * 2 + s] && !above) || !art[i + 2 * s];
    if (!front && rim && y < 165) {
      const v = facing ? 0.48 : 0.24;
      c = add(c, x < 320 ? 0xffce78 : 0xfcb0a4, v);
    }
    if (front && reflection > 0.1) c = add(c, 0xffa331, reflection * 0.35);
    return c;
  });
}
export function stand(paint, feet) {
  for (const foot of feet) shadow(...foot);
  const bg = pixels.slice();
  pixels.fill(0);
  paint();
  const art = pixels.slice();
  region(0, 0, width, height, (x, y, c) => {
    const i = y * width + x;
    const touches = art[i - 1] || art[i + 1] || art[i - width] || art[i + width];
    if (!c) return touches ? blend(bg[i], 0x1a1122, 0.84) : bg[i];
    return add(contrast(c, 0.98), 0x181631, 0.35);
  });
}
export function atmosphere(displays) {
  for (const x of [152, 487]) {
    region(x - 60, 0, 185, 243, (i, j, c) => {
      const u = i - x;
      const height = clamp((j - 12) / 59) * clamp((239 - j) / 100);
      const offset = u - ((j - 79) * SUN.across) / (1 + SUN.depth);
      const width = 37 + Math.max(0, j - 90) * 0.09;
      const bars = Math.cos((offset * Math.PI) / 8);
      const fall = clamp(2 - (Math.abs(offset) / width) * 1.7);
      const strength = (0.83 - bars * 0.13) * fall * height * span(offset, width);
      return add(c, 0xffcd85, strength * 0.34);
    });
  }
  halo(585, 265, 74, 74, 0xff9122, 0.24);
  halo(586, 265, 30, 24, 0xffb137, 0.41);
  for (const { cx, piece, frame } of displays)
    for (const [dx, ...glow] of piece?.glow(frame) ?? []) halo(cx + dx, ...glow);
  region(0, 0, width, height, (x, y, c) => {
    const xEdge = Math.abs(x - 320) / 320,
      yEdge = Math.abs(y - 185) / 183;
    const fall = clamp(xEdge ** 4 * 0.78 + yEdge ** 4 * 0.39);
    return blend(c, 0x090910, fall * 0.94);
  });
}
export function focus() {
  const source = pixels.slice();
  region(0, 0, width, height, (x, y, c) => {
    const far = clamp((115 - y) / 103);
    const near = clamp((y - 288) / 78);
    const blur = 0.54 * far + 0.9 * near;
    if (blur === 0) return c;
    let r = 0,
      g = 0,
      b = 0,
      power = 0;
    for (let v = -2; v <= 2; v++)
      for (let u = -2; u <= 2; u++) {
        const i = Math.min(width - 1, Math.max(0, x + u)),
          j = Math.min(height - 1, Math.max(0, y + v));
        const swatch = source[i + j * width];
        const w = Math.max(0, 6 - u * u - v * v);
        r += (swatch >> 16) * w;
        g += ((swatch >> 8) & 255) * w;
        b += (swatch & 255) * w;
        power += w;
      }
    return blend(c, rgb(r / power, g / power, b / power), blur);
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
    const strength = r === 7 ? 0.08 : r === 12 ? 0.13 : 0.27;
    region(0, 0, width, height, (x, y, c) => add(c, 0xffce86, strength * pool[y * width + x]));
  }
}
