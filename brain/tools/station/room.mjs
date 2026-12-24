import { box, dot, line, oval, within } from "./pixels.mjs";
import { grain, halo, hash, region, sconce, tone } from "./materials.mjs";
import { bark, carved, frieze, moulding, plank, SCROLL, sunk, timber } from "./timber.mjs";
import { banner } from "./banner.mjs";
import { clock } from "./clock.mjs";
import { crisp } from "./crisp.mjs";
import { floor } from "./pavement.mjs";
import { windows } from "./windows.mjs";

const wainscot = 107;
function wall() {
  region(0, 0, 640, 150, (x, y) => {
    const mottle = grain(x / 11, y / 9) * 0.65 + grain(x / 4, y / 4) * 0.35;
    return mottle > 0.68 ? 0xaa8156 : mottle < 0.3 ? 0xc0966a : 0xb68c5f;
  });
  plank(0, 0, 640, 10, 1, false);
  moulding(0, 8, 640, [-1, 4, 3, 1]);
  frieze(0, 12, 640);
  moulding(0, 21, 640, [-1, 5, 4, 3, 1, -1]);
  region(0, 27, 640, 3, (x, y, c) => tone(c, 0.68 + (y - 27) * 0.09));
  moulding(0, wainscot, 640, [-1, 5, 4, 3, 1, -1]);
  plank(0, wainscot + 6, 640, 30, 3);
  moulding(0, 141, 640, [-1, 5, 4]);
  plank(0, 144, 640, 6, 3, false);
  moulding(0, 149, 640, [1, -1]);
}
function panels(from, to) {
  const count = Math.max(1, Math.round((to - from) / 27));
  const w = (to - from) / count;
  for (let i = 0; i < count; i++) {
    const left = Math.round(from + i * w) + 2;
    sunk(left, wainscot + 9, Math.round(from + (i + 1) * w) - 2 - left, 22, 3);
  }
}
const braceWidth = 11;
function brace(cx, r, out) {
  const drop = 33;
  const foot = cx - out * Math.min(r - 1, 6);
  const swing = (y) => 15 * (1 - Math.sqrt(1 - ((drop - y) / (drop + 3)) ** 2));
  crisp(cx - 40, 0, 81, drop + 1, (x, y) => {
    if (y > drop) return null;
    const u = out * (x - foot) - swing(y);
    if (u < 0 || u > braceWidth) return null;
    if (u < 1 || u > braceWidth - 1 || y > drop - 1) return bark;
    if (y > drop - 4) return timber[y < drop - 3 ? 5 : 3];
    if (y > drop - 5) return timber[0];
    const fromLeft = out > 0 ? u : braceWidth - u;
    return timber[fromLeft < 2.2 ? 5 : fromLeft < 4 ? 4 : fromLeft > braceWidth - 3 ? 1 : 3];
  })();
}
function post(cx, r) {
  const x = cx - r,
    w = 2 * r + 1;
  box(x - 1, 0, w + 2, 150, bark);
  plank(x, 0, w, 150, 3);
  box(x, 0, 1, 150, timber[5]);
  box(x + 1, 0, 1, 150, timber[4]);
  box(x + w - 2, 0, 2, 150, timber[1]);
  if (r > 6) {
    box(x + 4, 27, 1, wainscot - 28, timber[2]);
    box(x + w - 5, 27, 1, wainscot - 28, timber[4]);
  }
  box(x - 3, wainscot - 2, w + 6, 8, bark);
  moulding(x - 2, wainscot - 1, w + 4, [5, 4, 3, 1, 4, 2]);
  box(x - 2, wainscot + 6, w + 4, 34, bark);
  plank(x - 1, wainscot + 6, w + 2, 34, 3);
  box(x - 1, wainscot + 6, 1, 34, timber[5]);
  if (r > 6) sunk(x + 3, wainscot + 10, w - 6, 23, 3);
  box(x - 4, 138, w + 8, 17, bark);
  moulding(x - 3, 139, w + 6, [5, 4, 2]);
  plank(x - 3, 142, w + 6, 11, 3, false);
  moulding(x - 3, 142, w + 6, [4]);
  moulding(x - 3, 152, w + 6, [1, 0]);
}
const spring = 104;
function bandAt(x, y, r) {
  const along = (Math.atan2(x, spring - y) * 46) / 1.02 + SCROLL.width * 20;
  const across = ((r - 41.5) / 9) * SCROLL.height;
  if (carved(along, across)) return timber[4];
  return carved(along, across - 1) ? timber[0] : timber[2];
}
const rings = [
  [37.4, bark],
  [38.6, timber[2]],
  [39.8, timber[5]],
  [40.7, timber[3]],
  [41.5, timber[0]],
];
const outerRings = [
  [51.3, timber[0]],
  [52.4, timber[5]],
  [53.6, timber[3]],
  [54.6, bark],
];
const vault = [
  [19, 0x6d5338],
  [27, 0x5f4830],
  [28, 0x2b180f],
  [32, 0x4a3626],
  [33, 0x24130c],
  [37.4, 0x38251a],
];
const archway = crisp(265, 49, 111, 102, (px, y) => {
  const x = px - 320;
  const r = y < spring ? Math.hypot(x, y - spring) : Math.abs(x);
  if (r > 54.6) return null;
  const inside = vault.find(([reach]) => r < reach);
  if (inside) return inside[1];
  const inner = rings.find(([reach]) => r < reach);
  if (inner) return inner[1];
  if (r >= 50.4) return outerRings.find(([reach]) => r <= reach)[1];
  return y < spring ? bandAt(x, y, r) : timber[2];
});
const gate = crisp(300, 88, 41, 37, (px, y) => {
  const x = px - 320;
  const r = y < 108 ? Math.hypot(x, y - 108) : Math.abs(x);
  if (r > 19.5) return null;
  if (r > 18.4) return bark;
  if (r > 16.6) return timber[5];
  if (r > 15.4) return timber[1];
  if (y > 114 && y < 115.1) return 0x9a6236;
  if (Math.abs(((x + 22.5) % 5) - 2.5) < 0.55) return 0x9a6236;
  return r < 9 ? 0xffeebf : 0xffdc9a;
});
function stairs() {
  for (let i = 0; i < 8; i++) {
    const half = Math.min(39, 20 + i * 3);
    const y = 122 + i * 4;
    box(320 - half - 1, y, 2 * half + 3, 4, bark);
    box(320 - half, y, 2 * half + 1, 1, timber[6]);
    box(320 - half, y + 1, 2 * half + 1, 2, timber[i < 3 ? 4 : 3]);
  }
}
function newels() {
  for (const dir of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = 320 + dir * (36 - 6 * i);
      const foot = 151 - i * 7;
      box(x - 2, 101 + i, 5, foot - 101 - i, bark);
      box(x - 1, 102 + i, 3, foot - 102 - i, timber[1]);
      box(x - 1, 102 + i, 1, foot - 102 - i, timber[3]);
      box(x - 1, 104 + i, 3, 9 - i, 0xffd27a);
      box(x, 105 + i, 1, 7 - i, 0xfff3c4);
      box(x - 2, 102 + i, 5, 1, timber[5]);
    }
}
function jamb(dir) {
  const x = dir < 0 ? 265 : 358;
  box(x - 1, 103, 19, 51, bark);
  moulding(x, 104, 17, [5, 4, 3, 1]);
  plank(x + 1, 108, 15, 38, 3);
  sunk(x + 3, 112, 11, 29, 3);
  moulding(x, 144, 17, [-1, 5, 4, 3, 3, 3, 3, 2, 1]);
}
function passage() {
  archway();
  gate();
  within((x, y) => Math.abs(x - 320) < 38 && y < 154, stairs);
  newels();
  halo(320, 108, 40, 42, 0xff9048, 0.16);
  for (const dir of [-1, 1]) jamb(dir);
}
const bindings = [0x7a4a30, 0x6b3a30, 0x4a5a50, 0x8a6a40, 0x5a3530, 0x6a5538, 0x3f4f58];
function book(x, bottom, w, h, seed) {
  const c = bindings[Math.floor(hash(seed, x) * bindings.length)];
  box(x, bottom - h, w, h, c);
  box(x, bottom - h, 1, h, tone(c, 1.3));
  box(x + w, bottom - h, 1, h, bark);
  if (w > 2) box(x, bottom - h + 2, w, 1, 0xb98a4c);
  if (w > 3) box(x, bottom - 3, w, 1, tone(c, 0.7));
}
function bookcase(left, w) {
  box(left, 0, w, 150, 0x1f0f0a);
  for (const [row, shelf] of [18, 41, 64, 87, 110, 133, 148].entries()) {
    const room = row === 6 ? 10 : 18;
    for (let x = left + 1; x < left + w - 4;) {
      const thick = 2 + Math.floor(hash(x, shelf) * 4);
      if (hash(shelf, x) > 0.1)
        book(x, shelf, thick, Math.min(room, 11 + Math.floor(hash(x + 5, shelf) * 7)), shelf);
      x += thick + 1;
    }
    moulding(left, shelf, w, [5, 3, 1, -1]);
  }
}
function hangingLantern(x, y, reach) {
  box(x - 1, y - 16 - reach, 3, reach, bark);
  sconce(x, y);
}
const posts = [
  [30, 14],
  [89, 7],
  [206, 5],
  [255, 8],
];
export function room() {
  wall();
  for (const [from, to] of [
    [0, 14],
    [98, 199],
    [213, 245],
  ]) {
    panels(from, to);
    panels(640 - to, 640 - from);
  }
  floor();
  passage();
  clock();
  for (const x of [45, 558]) bookcase(x, 37);
  for (const [x, r] of posts) {
    post(x, r);
    post(639 - x, r);
    brace(x, r, -1);
    brace(639 - x, r, 1);
  }
  windows();
  for (const x of [63, 576]) banner(x);
  for (const x of [253, 387]) hangingLantern(x, 44, 6);
  for (const x of [30, 609]) hangingLantern(x, 72, 3);
}
