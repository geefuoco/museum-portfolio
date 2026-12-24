import { crisp } from "./crisp.mjs";
import { dot } from "./pixels.mjs";
const cx = 320,
  cy = 31;
const ink = 0x24110b,
  hand = 0x2c1820,
  numeral = 0x4a2a22,
  cream = 0xe3d0a2,
  shadow = 0xc49a68,
  track = 0xd3b17c;
const brass = [0x4a2817, 0x74452a, 0x966138, 0xbd8648, 0xe6b86c];
const numerals = [
  [-3, -21, ["#.#.#.#", "#.#.#.#", ".#..#.#", "#.#.#.#", "#.#.#.#"]],
  [15, -2, ["#.#.#", "#.#.#", "#.#.#", "#.#.#", "#.#.#"]],
  [-3, 17, ["#.#.#.", "#.#.#.", "#.#.#.", "#.#.#.", ".#..#."]],
  [-20, -2, ["#.#.#", "#.#.#", "#..#.", "#.#.#", "#.#.#"]],
];
const ticks = [
  [9, 16],
  [9, 17],
  [10, 16],
  [10, 17],
];
function shade(level) {
  return brass[Math.max(0, Math.min(4, Math.round(2 + 2.4 * level)))];
}
function bezel(x, y, r) {
  const facing = (-x * 0.6 - y * 0.8) / r;
  return shade(facing * ((r - 27.2) / 2.1));
}
function onHand(x, y, side, length, thickness) {
  const along = (side * 2 * x - y) / Math.sqrt(5),
    across = Math.abs(side * x + 2 * y) / Math.sqrt(5);
  return along > 0 && along < length && across < Math.min(thickness, (length - along) * 0.6);
}
const underHand = (x, y) => onHand(x, y, 1, 16.5, 1.1) || onHand(x, y, -1, 11.5, 1.7);
function face(px, py) {
  const x = px - cx,
    y = py - cy,
    r = Math.hypot(x, y);
  if (r > 30.5) return null;
  if (r > 29.4) return ink;
  if (r > 25.2) return bezel(x, y, r);
  if (r > 24) return ink;
  if (r < 1.2) return brass[4];
  if (r < 2.4) return brass[2];
  if (r < 3.5) return hand;
  if (underHand(x, y)) return hand;
  if (Math.hypot(x - 1.6, y - 2) > 23.2) return shadow;
  if (Math.abs(r - 13.2) < 0.5) return track;
  return cream;
}
const dial = crisp(cx - 32, 0, 65, 64, face);
function marks() {
  const dots = [];
  for (const [left, top, rows] of numerals)
    rows.forEach((row, y) =>
      [...row].forEach((mark, x) => {
        if (mark === "#") dots.push([cx + left + x, cy + top + y]);
      }),
    );
  for (const [a, b] of ticks)
    for (const [x, y] of [
      [a, b],
      [b, a],
    ])
      for (const u of [-x, x]) for (const v of [-y, y]) dots.push([cx + u, cy + v]);
  return dots;
}
const struck = marks();
export function clock(hidden = () => false) {
  dial(hidden);
  for (const [x, y] of struck) {
    const u = x - cx,
      v = y - cy;
    if (underHand(u, v) || hidden(x, y)) continue;
    dot(x, y, numeral);
  }
}
