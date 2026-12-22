import {
  box,
  line,
  oval,
  bevel,
  dot,
  ink,
  oak,
  edge,
  amber,
  brass,
  gold,
  glint,
} from "./pixels.mjs";
export function rope(cx, lowest, reach, sag) {
  for (let dx = -reach; dx <= reach; dx++) {
    const y = lowest - Math.round(sag * (dx / reach) ** 2);
    const x = cx + dx;
    box(x, y - 2, 1, 7, ink);
    box(x, y - 1, 1, 5, 0x441422);
    box(x, y - 1, 1, 3, 0x862332);
    box(x, y - 1, 1, 1, 0xc54131);
    if (dx % 7 === 0) dot(x, y + 1, 0x9e211f);
    if (Math.abs(dx) < 24) dot(x, y - 1, 0xe3643c);
  }
}
export function stanchion(x, y, ropeSide, smaller = 0) {
  const n = smaller;
  const shaft = 26 - 2 * n;
  const top = y - 2 - shaft;
  oval(x, y, 10 - n, 4, ink);
  oval(x, y, 9 - n, 3, oak);
  oval(x, y - 2, 8 - n, 2, brass);
  box(x - 6 + n, y - 2, 6 - n, 1, glint);
  box(x - 3, top, 7, shaft, ink);
  box(x - 2, top + 1, 5, shaft - 2, edge);
  box(x - 2, top + 2, 3, shaft - 4, amber);
  box(x - 1, top + 3, 1, shaft - 6, gold);
  bevel(x - 5, y - 5, 11, 5, brass, gold, edge);
  bevel(x - 5, top - 1, 11, 6, brass, gold, edge);
  const ball = top - 5;
  oval(x, ball, 6 - n, 6 - n, ink);
  oval(x, ball, 5 - n, 5 - n, oak);
  oval(x, ball - 1, 4 - n, 4 - n, amber);
  oval(x - 1, ball - 2 + n, 3 - n, 3 - n, brass);
  box(x - 3 + n, ball - 3 + n, 3 - n, 2, glint);
  line(x + ropeSide * 6, top, x + ropeSide * 8, top + 2, brass, 2);
  dot(x + ropeSide * 6, top, glint);
}
