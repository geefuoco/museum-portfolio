import { box, dot } from "./pixels.mjs";
import { acorn, leaf } from "./oak.mjs";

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
  leaf(cx, 37, 0, 30);
  acorn(cx, 38, 5);
}
