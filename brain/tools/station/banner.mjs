import { box, dot } from "./pixels.mjs";
import { crisp } from "./crisp.mjs";

const vein = 0xb3bd70,
  green = 0x64853a,
  deep = 0x4b6a2e,
  stem = 0x4a2a17;
export const leafRim = 0x2c3d1c;
export function leaf(x, y, angle, length, breadth, lobes) {
  const reach = length + 2;
  crisp(x - reach, y - reach, 2 * reach + 1, 2 * reach + 1, (px, py) => {
    const along = ((px - x) * Math.sin(angle) - (py - y) * Math.cos(angle)) / length;
    const side = (px - x) * Math.cos(angle) + (py - y) * Math.sin(angle);
    if (along < 0 || along > 1) return null;
    const lobe = lobes ? 0.7 + 0.3 * Math.cos((along - 0.16) * 2 * Math.PI * lobes) : 1;
    const half = breadth * Math.sin(Math.PI * along ** 0.85) ** 0.6 * lobe;
    if (Math.abs(side) > half) return null;
    if (half - Math.abs(side) < 1 || along > 0.95) return leafRim;
    if (lobes && Math.abs(side) < 0.55) return vein;
    return side < 0 ? green : deep;
  })();
}

const paints = {
  o: 0x3a1e11,
  c: 0x7d4d28,
  d: 0x5b341c,
  a: 0xb6793c,
  b: 0xdca65e,
  n: 0x8b5428,
};
export const acorn = [
  ".....o....",
  "...oooo...",
  "..occdco..",
  ".ocdcdcdo.",
  "ocdcdcdcdo",
  "oooooooooo",
  ".obbaaano.",
  ".obbaaano.",
  ".obaaaano.",
  "..obaano..",
  "...oaao...",
  "....oo....",
];
export function stamp(left, top, rows) {
  rows.forEach((row, y) =>
    [...row].forEach((key, x) => {
      if (key !== ".") dot(left + x, top + y, paints[key]);
    }),
  );
}
function sprig(cx, y) {
  for (let i = 0; i <= 18; i++) box(cx - 9 + i, y - Math.round(i * 0.45), 1, 1, deep);
  for (const [i, turn, size] of [
    [2, 0.1, 5],
    [7, 0.1, 6],
    [12, 0.1, 5],
    [5, 2.1, 5],
    [10, 2.1, 6],
    [15, 2.1, 5],
    [18, 1.1, 5],
  ])
    leaf(cx - 9 + i, y - Math.round(i * 0.45), turn, size, 1.7, 0);
}

const cloth = 0xdcc79d,
  weft = 0xd4bd90,
  fold = 0xbfa274,
  hem = 0x9a7443,
  fringe = 0xc9a462,
  edge = 0x3a2114;
export function banner(cx) {
  const half = 16,
    drop = 53;
  for (let i = -half; i <= half; i++) {
    const end = drop + half - Math.abs(i);
    const side = Math.abs(i) === half;
    box(cx + i, 0, 1, end, side ? edge : cloth);
    if (side) continue;
    for (let y = (i & 1) * 2; y < end; y += 4) dot(cx + i, y, weft);
    if (Math.abs(i) > half - 3) box(cx + i, 0, 1, end, fold);
    box(cx + i, end - 4, 1, 1, hem);
    box(cx + i, end, 1, 5, i % 2 ? fringe : hem);
    dot(cx + i, end + 5, edge);
  }
  for (const i of [3 - half, half - 3]) box(cx + i, 0, 1, drop - 1, hem);
  box(cx, 24, 1, 4, stem);
  leaf(cx + 1, 25, 0.72, 15, 5.4, 3);
  leaf(cx - 1, 25, -0.62, 20, 6.6, 3);
  stamp(cx, 25, acorn);
  stamp(cx - 10, 27, acorn);
  sprig(cx, 51);
}
