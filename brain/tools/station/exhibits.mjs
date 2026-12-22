import {
  box,
  line,
  poly,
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
import { lifeFixture, lifeGlow } from "./life-fixture.mjs";
import { tutorFixture, tutorGlow } from "./tutor-fixture.mjs";
import { trim, midnight, gilt, bronze, shine, facet, ivory } from "./materials.mjs";
function podium(cx) {
  const s = cx < 320 ? 1 : -1;
  const side = cx + s * 47;
  poly([cx - 48, 163, cx - 34, 148, cx + 34, 148, cx + 48, 163], 0x79655b, midnight);
  poly([cx - 46, 163, cx - 33, 150, cx + 33, 150, cx + 46, 163], 0x483834);
  line(cx - 41, 157, cx + 41, 157, bronze);
  box(cx - 45, 163, 91, 39, midnight);
  box(cx - 41, 168, 83, 28, 0x38323a);
  for (const i of [-1, 1]) {
    const x = cx + i * 35;
    box(x - 5, 167, 11, 30, midnight);
    box(x - 3, 167, 7, 27, 0x604232);
    box(x - 3, 168, 2, 26, bronze);
    box(x - 2, 171, 1, 20, gilt);
    for (const y of [171, 190]) trim(x - 6, y, 13, [gilt, bronze, midnight]);
    for (const dx of [16, 25]) {
      box(cx + i * dx, 172, 1, 20, bronze);
    }
    facet(cx + i * 21, 180, 6, 2, 4);
  }
  trim(cx - 48, 161, 97, [gilt, 0x382530, shine, bronze, 0x442f2c, midnight, midnight]);
  trim(cx - 46, 194, 93, [gilt, bronze, midnight, 0x583b2d, 0x422827, midnight]);
  trim(cx - 49, 200, 99, [bronze, 0x56302d, midnight, midnight]);
  bevel(cx - 16, 170, 33, 15, 0x915b32, gilt, 0x522e25, midnight);
  bevel(cx - 14, 172, 29, 11, 0xe4ad60, shine, bronze, midnight);
  for (const x of [cx - 11, cx + 11]) dot(x, 176, ivory);
  box(cx - 7, 176, 15, 1, 0x754125);
  box(cx - 5, 178, 11, 1, 0x9b592e);
  line(side, 162, side - s * 11, 150, shine);
}
function rail(cx) {
  for (let dx = -46; dx <= 46; dx++) {
    const y = 193 - Math.round(13 * (dx / 46) ** 2);
    const x = cx + dx;
    box(x, y - 2, 1, 7, ink);
    box(x, y - 1, 1, 5, 0x441422);
    box(x, y - 1, 1, 3, 0x862332);
    box(x, y - 1, 1, 1, 0xc54131);
    if (dx % 7 === 0) dot(x, y + 1, 0x9e211f);
    if (Math.abs(dx) < 24) dot(x, y - 1, 0xe3643c);
  }
  for (const x of [cx - 48, cx + 48]) {
    oval(x, 207, 10, 4, ink);
    oval(x, 207, 9, 3, oak);
    oval(x, 205, 8, 2, brass);
    box(x - 6, 205, 6, 1, glint);
    box(x - 3, 179, 7, 26, ink);
    box(x - 2, 180, 5, 24, edge);
    box(x - 2, 181, 3, 22, amber);
    box(x - 1, 182, 1, 20, gold);
    bevel(x - 5, 202, 11, 5, brass, gold, edge);
    bevel(x - 5, 178, 11, 6, brass, gold, edge);
    oval(x, 174, 6, 6, ink);
    oval(x, 174, 5, 5, oak);
    oval(x, 173, 4, 4, amber);
    oval(x - 1, 172, 3, 3, brass);
    box(x - 3, 171, 3, 2, glint);
    const sign = x < cx ? 1 : -1;
    line(x + sign * 6, 179, x + sign * 8, 181, brass, 2);
    dot(x + sign * 6, 179, glint);
  }
}
export const pedestals = {
  "west-pedestal": {
    cx: 77,
    exhibit: "genetic-game-of-life",
    piece: { draw: lifeFixture, glow: lifeGlow },
  },
  "east-pedestal": {
    cx: 563,
    exhibit: "pixel-art-tutor",
    piece: { draw: tutorFixture, glow: tutorGlow },
  },
};
export function exhibits(displays) {
  for (const { cx } of displays) podium(cx);
  for (const { cx, piece, frame } of displays) piece?.draw(cx, frame);
  for (const { cx } of displays) rail(cx);
}
