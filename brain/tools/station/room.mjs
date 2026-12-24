import { box, dot, line, oval } from "./pixels.mjs";
import { grain, halo, hash, region, sconce, tone } from "./materials.mjs";
import { bark, groove, frieze, moulding, plank, sunk, timber } from "./timber.mjs";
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
  frieze(0, 12, 640, 2, 1);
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
function post(cx, r) {
  const x = cx - r,
    w = 2 * r + 1;
  region(x + w, 27, 3, wainscot - 27, (i, j, c) => tone(c, 0.72 + (i - x - w) * 0.09));
  plank(x, 0, w, 150, 3);
  box(x, 0, 1, 150, timber[2]);
  box(x + 1, 0, 1, 150, timber[4]);
  box(x + w - 2, 0, 2, 150, timber[1]);
  moulding(x - 1, 21, w + 2, [5, 4, 3, 1]);
  moulding(x - 2, wainscot, w + 4, [5, 4, 3, 1]);
  plank(x - 1, wainscot + 4, w + 2, 36, 3);
  box(x - 1, wainscot + 4, 1, 36, timber[4]);
  box(x + w - 1, wainscot + 4, 2, 36, timber[1]);
  if (r > 7) sunk(x + 3, wainscot + 8, w - 6, 25, 3);
  moulding(x - 3, 139, w + 6, [5, 4]);
  plank(x - 3, 141, w + 6, 12, 3, false);
  moulding(x - 3, 153, w + 6, [1, 0]);
}
const spring = 104;
const rings = [
  [36, 0x4a3524],
  [38.5, 0x35211a],
  [40, timber[1]],
  [42, timber[4]],
  [47.5, timber[3]],
  [49.4, timber[5]],
  [50.5, timber[2]],
];
const archway = crisp(268, 52, 105, 99, (px, y) => {
  const x = px - 320;
  const r = y < spring ? Math.hypot(x, y - spring) : Math.abs(x);
  return rings.find(([reach]) => r < reach)?.[1] ?? null;
});
const gate = crisp(300, 88, 41, 37, (px, y) => {
  const x = px - 320;
  const r = y < 108 ? Math.hypot(x, y - 108) : Math.abs(x);
  if (r > 18.5) return null;
  if (r > 17.4) return timber[1];
  if (r > 15.4) return timber[4];
  if (Math.abs(((x + 22.5) % 5) - 2.5) < 0.55 || (y > 114 && y < 115.1)) return 0xb07a45;
  return r < 9 ? 0xffeebf : 0xffdc9a;
});
function stairs() {
  for (let i = 0; i < 8; i++) {
    const half = 20 + i * 2;
    const y = 122 + i * 4;
    box(320 - half, y, 2 * half + 1, 1, timber[5]);
    box(320 - half, y + 1, 2 * half + 1, 2, timber[3]);
    box(320 - half, y + 3, 2 * half + 1, 1, timber[2]);
  }
}
function jamb(dir) {
  const x = dir < 0 ? 270 : 359;
  moulding(x - 1, spring - 1, 13, [5, 4, 2]);
  plank(x, spring + 2, 11, 39, 3);
  box(x, spring + 2, 1, 39, timber[4]);
  box(x + 9, spring + 2, 2, 39, timber[1]);
  moulding(x - 1, 143, 13, [5, 4, 3, 3, 3, 3, 3, 3, 3, 1, 0]);
}
function passage() {
  archway();
  gate();
  stairs();
  halo(320, 108, 40, 42, 0xff9048, 0.2);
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
  box(x - 1, y - 16 - reach, 3, reach, groove);
  sconce(x, y);
}
const posts = [
  [30, 14],
  [89, 7],
  [259, 6],
];
export function room() {
  wall();
  for (const [from, to] of [
    [0, 14],
    [97, 252],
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
  }
  windows();
  for (const x of [63, 576]) banner(x);
  for (const x of [259, 380]) hangingLantern(x, 44, 6);
  for (const x of [30, 609]) hangingLantern(x, 72, 3);
}
