import { box, line, poly, bevel, dot } from "./pixels.mjs";
import { lifeFixture, lifeGlow } from "./life-fixture.mjs";
import { rope, stanchion } from "./ropes.mjs";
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
  rope(cx, 193, 46, 13);
  for (const x of [cx - 48, cx + 48]) stanchion(x, 207, x < cx ? 1 : -1);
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
