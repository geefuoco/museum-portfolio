import { box, dot, line, oval, poly, ink } from "./pixels.mjs";
export const tutorGlow = () => [[23, 116, 26, 30, 0x3f8fd0, 0.16]];
const size = 5;
const depth = 3;
const sprite = [
  "..LLL..S.....",
  ".LLGGGS......",
  "..KKGGSKKKK..",
  ".KRRRgKRRRRK.",
  "KRHHRRRRRRRDK",
  "KHWWRRRRRRRDK",
  "KHWHRRRRRRRDK",
  "KRHRRRRRRRDDK",
  "KRRRRRRRRRDDK",
  ".KRRRRRRRDDK.",
  ".KDRRRRRDDDK.",
  "..KDDRRDDDK..",
  "...KDDDDDK...",
  "....KK.KK....",
];
const finished = [13, 13, 7, 7, 7, 8, 8, 9, 10, 12, 13, 13, 13, 13];
const nextBlock = 5;
const touching = [-2, 2];
const resting = [0, 0];
const steps = [
  { tip: resting, placed: false },
  { tip: touching, placed: false },
  { tip: touching, placed: true },
  { tip: resting, placed: true },
  { tip: resting, placed: true },
  { tip: resting, placed: true },
  { tip: touching, placed: true },
  { tip: touching, placed: false },
];
const paints = {
  K: [0x5a1230, 0x7e2040, 0x2e0a1c],
  D: [0xae1c3c, 0xc83048, 0x7a1230],
  R: [0xf03c32, 0xff6448, 0xb82430],
  H: [0xff8a68, 0xffb48c, 0xd8503f],
  W: [0xfff4dc, 0xffffff, 0xf0b090],
  S: [0x9a5a30, 0xcf8a48, 0x5c3020],
  L: [0x9ed048, 0xd4f078, 0x5c9030],
  G: [0x5fa83a, 0x8fd050, 0x357030],
  g: [0x357a38, 0x559c44, 0x1f4c2c],
};
function sides(x, y, [, light, low]) {
  for (let i = depth; i > 0; i--) {
    box(x + i, y - i, size, 1, light);
    box(x + size - 1 + i, y - i, 1, size, low);
  }
}
function face(x, y, [base, light, low]) {
  box(x, y, size, size, low);
  box(x, y, size - 1, size - 1, base);
  box(x, y, size - 1, 1, light);
  box(x, y, 1, size - 1, light);
}
function shell(x, y) {
  for (let i = 0; i <= depth; i++) box(x + i - 1, y - i - 1, size + 2, size + 2, ink);
}
function cells(left, top, placed, wanted, action) {
  sprite.forEach((row, j) => {
    const built = finished[j] + Number(placed && j === nextBlock);
    for (let i = row.length - 1; i >= 0; i--)
      if (row[i] !== "." && i < built === wanted) action(left + i * size, top + j * size, row[i]);
  });
}
function guide(x, y, kind) {
  const outline = kind === "K";
  box(x, y, size + 1, size + 1, outline ? 0xb4ecfa : 0x4f8cba);
  box(x + 1, y + 1, size - 1, size - 1, outline ? 0x3f7ea6 : 0x18284a);
}
function pencil(x, y) {
  const at = (points) => points.map((n, i) => n + (i % 2 ? y : x));
  poly(at([0, 0, 0, -9, 8, -25, 15, -22, 7, -6]), 0xf2a830, ink);
  poly(at([2, -10, 9, -23, 10, -23, 3, -9]), 0xffe07c);
  poly(at([6, -8, 13, -21, 14, -21, 7, -7]), 0xb8692a);
  poly(at([1, -3, 1, -8, 5, -6]), 0xffe2b4);
  poly(at([0, 0, 0, -4, 3, -3]), 0xff4a3c);
  poly(at([7, -23, 9, -27, 16, -24, 14, -20]), 0xc9d2dc, ink);
  poly(at([9, -27, 11, -31, 18, -28, 16, -24]), 0xf08a90, ink);
  line(x + 11, y - 29, x + 12, y - 30, 0xffd0cc);
}
function loose(x, y, [base, light, low]) {
  shell(x, y);
  sides(x, y, [base, light, low]);
  box(x, y, size, size, base);
}
export function tutorFixture(cx, frame) {
  const { tip, placed } = steps[frame];
  const left = cx - 32;
  const top = 88;
  oval(cx, 158, 38, 2, 0x24110b);
  cells(left, top, placed, false, guide);
  cells(left, top, placed, true, shell);
  cells(left, top, placed, true, (x, y, kind) => sides(x, y, paints[kind]));
  cells(left, top, placed, true, (x, y, kind) => face(x, y, paints[kind]));
  pencil(left + 45 + tip[0], 114 + tip[1]);
  for (const [x, y, kind] of [
    [-43, 153, "H"],
    [-33, 154, "R"],
    [25, 154, "D"],
    [35, 153, "K"],
  ])
    loose(cx + x, y, paints[kind]);
}
