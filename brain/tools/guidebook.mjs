import { writeFileSync } from "node:fs";
import { acorn, leaf, leafRim, stamp } from "./station/banner.mjs";
import { box, dot, pixels, width } from "./station/pixels.mjs";
import { bark, frieze, moulding, timber } from "./station/timber.mjs";

const hex = (color) => "#" + color.toString(16).padStart(6, "0");
function save(name, w, h) {
  const runs = new Map();
  for (let y = 0; y < h; y++)
    for (let x = 0, end; x < w; x = end) {
      const color = pixels[y * width + x];
      end = x + 1;
      while (end < w && pixels[y * width + end] === color) end++;
      if (color) runs.set(color, (runs.get(color) ?? "") + `M${x} ${y}h${end - x}v1H${x}z`);
    }
  const paths = [...runs].map(([color, d]) => `  <path fill="${hex(color)}" d="${d}" />\n`);
  writeFileSync(
    `src/styles/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">\n${paths.join("")}</svg>\n`,
  );
  pixels.fill(0);
}

const centre = 31;
const plaster = 0xdcc79d,
  shaded = 0xbfa274;
function rim(x, y, r) {
  const facing = (-x * 0.6 - y * 0.8) / r;
  const slope = facing * ((r - 27.5) / 2.5);
  return timber[Math.max(1, Math.min(6, Math.round(3.6 + 2.6 * slope)))];
}
function disc(x, y) {
  const r = Math.hypot(x, y);
  if (r > 31.4) return 0;
  if (r > 30.2) return bark;
  if (r > 24.9) return rim(x, y, r);
  if (r > 23.8) return bark;
  return Math.hypot(x - 1.4, y - 1.8) > 23 ? shaded : plaster;
}
function eachLeafPixel(action) {
  const before = pixels.slice();
  const isLeaf = (i) => before[i] !== plaster && before[i] !== shaded;
  for (let y = centre - 20; y <= centre + 20; y++)
    for (let x = centre - 20; x <= centre + 20; x++) {
      const i = y * width + x;
      if (Math.hypot(x - centre, y - centre) > 21 || !isLeaf(i)) continue;
      action(i, [i - 1, i + 1, i - width, i + width].filter(isLeaf).length);
    }
}
function tidyLeaves() {
  eachLeafPixel((i, touching) => {
    if (touching < 2) pixels[i] = plaster;
  });
  eachLeafPixel((i, touching) => {
    if (touching < 4) pixels[i] = leafRim;
  });
}
for (let y = -centre; y <= centre; y++)
  for (let x = -centre; x <= centre; x++) dot(centre + x, centre + y, disc(x, y));
leaf(centre + 1, 34, 0.8, 20, 7, 3);
leaf(centre - 1, 34, -0.72, 23, 7.6, 3);
tidyLeaves();
box(centre, 32, 1, 5, 0x4a2a17);
stamp(centre + 1, 35, acorn);
stamp(centre - 11, 37, acorn);
save("acorn-medallion", 63, 63);

moulding(0, 0, 16, [-1, 5, 3]);
frieze(0, 3, 16);
moulding(0, 12, 16, [4, 2, -1]);
save("carved-band", 16, 15);

const board = 0x3a1e12,
  seam = 0x2e170d,
  lit = 0x42241a;
box(0, 0, 400, 66, board);
for (const [y, joint] of [
  [0, 290],
  [22, 90],
  [44, 200],
]) {
  box(0, y, 400, 1, lit);
  box(0, y + 21, 400, 1, seam);
  box(joint, y, 1, 22, seam);
}
save("boards", 400, 66);
