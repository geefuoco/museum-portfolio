import { bevel, box, dot, ink, oval, within } from "./pixels.mjs";
import { blend, ivory } from "./materials.mjs";

const centreY = 113;
const metal = [0x4a2119, 0x7e401f, 0xb8692a, 0xeea53c, 0xffd872, 0xfff6c4];
const glass = 0x07070e;
const genes = {
  t: 0x10ffa0,
  c: 0x0894ff,
  b: 0x4c60ff,
  v: 0x8c30ff,
  m: 0xf82cf0,
  p: 0xff4474,
  o: 0xff8438,
  y: 0xffd400,
  l: 0x60ff08,
};
const colony = [
  "...cc......",
  ".tt..c.mm..",
  ".t.t.c..mm.",
  "tt.tcc.m..m",
  ".ttt.bbv.m.",
  "..t..cbvmm.",
  ".....bvm..p",
  ".ll.t..v.pp",
  ".l.ll.y.op.",
  "..lll.yoo..",
  "....yy.....",
];

const reach = colony.length;

function living(rows) {
  return rows.flatMap((row, j) =>
    [...row].flatMap((gene, i) =>
      gene === "." ? [] : [[i * 4 - 21, centreY - 21 + j * 4, genes[gene]]],
    ),
  );
}

function insideDish(i, j) {
  return Math.hypot(i - 5, j - 5) < 5.9;
}

function strongest(parents) {
  const count = (gene) => parents.filter((parent) => parent === gene).length;
  return parents.reduce((best, gene) => (count(gene) > count(best) ? gene : best));
}

function nextGeneration(rows) {
  return rows.map((row, j) =>
    [...row]
      .map((gene, i) => {
        const parents = [];
        for (let v = Math.max(0, j - 1); v <= Math.min(reach - 1, j + 1); v++)
          for (let u = Math.max(0, i - 1); u <= Math.min(reach - 1, i + 1); u++)
            if ((u !== i || v !== j) && rows[v][u] !== ".") parents.push(rows[v][u]);
        if (gene !== ".") return parents.length === 2 || parents.length === 3 ? gene : ".";
        return parents.length === 3 && insideDish(i, j) ? strongest(parents) : ".";
      })
      .join(""),
  );
}

const generations = [colony];
while (generations.length < 8) generations.push(nextGeneration(generations.at(-1)));

export const lifeGlow = (frame) => [
  [0, centreY, 56, 54, 0x38a0d0, 0.12],
  [0, 157, 42, 8, 0x50b0c0, 0.3],
  ...living(generations[frame]).map(([x, y, color]) => [x + 1, y + 1, 3, 3, color, 1]),
];

function ring(cx, cy, inner, outer, colorAt) {
  for (let y = -outer; y <= outer; y++)
    for (let x = -outer; x <= outer; x++) {
      const r = Math.hypot(x, y);
      if (r >= inner && r < outer + 0.5) dot(cx + x, cy + y, colorAt(x, y, r));
    }
}

function facing(x, y, r) {
  return (x * 0.55 - y * 0.84) / r;
}

function lit(level) {
  return level > 0.86 ? 5 : level > 0.45 ? 4 : level > -0.1 ? 3 : level > -0.65 ? 2 : 1;
}

function contactShadow(cx) {
  oval(cx - 3, 158, 31, 2, 0x17121a);
}

function foot(cx) {
  oval(cx, 156, 27, 4, ink);
  oval(cx, 156, 26, 3, metal[1]);
  oval(cx, 155, 26, 3, metal[3]);
  box(cx - 21, 157, 43, 1, metal[2]);
  box(cx + 4, 157, 15, 1, metal[4]);
  oval(cx, 153, 17, 2, ink);
  oval(cx, 152, 16, 2, metal[2]);
  box(cx + 3, 153, 11, 1, metal[4]);
  box(cx + 18, 154, 5, 1, metal[5]);
  bevel(cx - 9, 147, 19, 6, metal[3], metal[4], metal[1]);
  box(cx + 2, 148, 5, 1, metal[5]);
}

function cradle(cx) {
  within(
    (x, y) => y > centreY + 2,
    () => ring(cx, centreY, 31, 36, () => ink),
  );
  within(
    (x, y) => y >= centreY,
    () => {
      ring(cx, centreY, 34.5, 39, () => ink);
      ring(cx, centreY, 35.5, 38, (x, y, r) => metal[r > 37 ? 1 : x > 4 ? 4 : 2]);
    },
  );
}

function pivot(cx, side) {
  const x = cx + side * 36;
  const inner = Math.min(x, x - side * 5);
  box(inner, centreY - 3, 6, 5, ink);
  box(inner, centreY - 2, 6, 3, metal[3]);
  oval(x + side, centreY - 1, 4, 5, ink);
  oval(x + side, centreY - 1, 3, 4, metal[2]);
  oval(x + side, centreY - 2, 2, 3, metal[3]);
  box(x + side, centreY - 5, 2, 2, metal[5]);
}

function finial(cx) {
  oval(cx, 78, 3, 3, ink);
  oval(cx, 78, 2, 2, metal[3]);
  box(cx, 77, 2, 1, metal[5]);
  bevel(cx - 5, 80, 11, 4, metal[3], metal[4], metal[1]);
}

function bezel(cx) {
  ring(cx, centreY, 25, 32, () => ink);
  ring(cx, centreY, 29, 31, (x, y, r) => metal[lit(facing(x, y, r))]);
  ring(cx, centreY, 27, 29, (x, y, r) => metal[lit(-facing(x, y, r) - 0.2)]);
}

function boss(x) {
  box(x - 3, centreY - 4, 7, 7, ink);
  box(x - 2, centreY - 3, 5, 5, metal[3]);
  box(x - 2, centreY - 3, 5, 1, metal[4]);
  box(x - 2, centreY + 1, 5, 1, metal[1]);
  box(x + 1, centreY - 3, 2, 1, metal[5]);
}

function culture(cx, cells) {
  oval(cx, centreY, 26, 26, glass);
  for (const [x, y, color] of cells) box(cx + x - 1, y - 1, 5, 5, blend(glass, color, 0.22));
  for (const [x, y, color] of cells) box(cx + x, y, 3, 3, color);
}

function glare(cx) {
  within(
    (x, y) => {
      const angle = Math.atan2(centreY - y, x - cx);
      return (angle > 0.3 && angle < 1.05) || (angle > 1.15 && angle < 1.3);
    },
    () => ring(cx, centreY, 24.6, 26, () => ivory),
  );
}

export function lifeFixture(cx, frame) {
  contactShadow(cx);
  finial(cx);
  cradle(cx);
  foot(cx);
  pivot(cx, -1);
  pivot(cx, 1);
  bezel(cx);
  culture(cx, living(generations[frame]));
  glare(cx);
  boss(cx - 29);
  boss(cx + 29);
}
