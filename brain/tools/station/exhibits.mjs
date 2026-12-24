import { box, line, poly, bevel, dot, gold, glint, within } from "./pixels.mjs";
import { lifeFixture, lifeGlow } from "./life-fixture.mjs";
import { rope, stanchion } from "./ropes.mjs";
import { tutorFixture, tutorGlow } from "./tutor-fixture.mjs";
import { bark, moulding, plank, sunk, timber } from "./timber.mjs";
function podium(cx) {
  poly([cx - 48, 163, cx - 37, 148, cx + 37, 148, cx + 48, 163], timber[4], bark);
  within(
    (x, y) => y > 148 && Math.abs(x - cx) < 37 + ((y - 148) * 11) / 15,
    () => plank(cx - 47, 149, 95, 14, 4, false),
  );
  line(cx - 36, 149, cx + 36, 149, timber[5]);
  box(cx - 45, 163, 91, 39, bark);
  plank(cx - 42, 168, 85, 27, 2);
  sunk(cx - 25, 170, 51, 23, 3);
  for (const i of [-1, 1]) {
    const x = cx + i * 35;
    box(x - 6, 168, 13, 27, bark);
    plank(x - 5, 168, 11, 27, 3);
    box(x - 5, 168, 1, 27, timber[5]);
    box(x - 1, 173, 1, 17, timber[2]);
    box(x + 2, 173, 1, 17, timber[2]);
    moulding(x - 7, 168, 15, [4, 3, 1], bark);
  }
  moulding(cx - 49, 162, 99, [-1, 6, 5, 4, 1, -1], bark);
  moulding(cx - 46, 194, 93, [-1, 5, 4, 2], bark);
  moulding(cx - 49, 198, 99, [-1, 5, 3, 3, 1, -1], bark);
  bevel(cx - 15, 173, 31, 13, 0xd9a64f, gold, 0x9a6428, bark);
  for (const x of [cx - 12, cx + 12]) for (const y of [176, 182]) dot(x, y, 0x7a4a20);
  line(cx - 4, 182, cx + 2, 176, glint);
  line(cx - 1, 182, cx + 5, 176, gold);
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
