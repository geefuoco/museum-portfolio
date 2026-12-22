import { box, poly, path, line, dot, oval, bead, bevel, within } from "./pixels.mjs";
import {
  midnight,
  bronze,
  gilt,
  shine,
  ivory,
  grain,
  hash,
  tone,
  region,
  halo,
  facet,
  trim,
  sconce,
} from "./materials.mjs";
import { floor } from "./pavement.mjs";
import { windows } from "./windows.mjs";

const stone = 0x987158,
  sand = 0xd7aa77,
  walnut = 0x492e29,
  dusk = 0x34212a;
const rim = [midnight, 0x694632, sand, bronze, 0x3e2924, midnight];
function ashlar() {
  region(0, 0, 640, 150, (x, y) => {
    const row = Math.floor(y / 14),
      i = (x + row * 15) % 33,
      j = y % 14;
    const light =
      hash(Math.floor((x + row * 15) / 33), row) * 0.16 +
      grain(x / 6, y / 6) * 0.09 +
      hash(x, y) * 0.1;
    const c = i === 0 || j === 13 ? 0.53 : i === 1 || j === 0 ? 0.98 : 0.77;
    return tone(0x765449, (c + light) * 0.81, (c + light) * 0.85, c + light);
  });
  for (const y of [4, 14, 102, 109, 139, 145]) trim(0, y, 640, rim);
  box(0, 114, 640, 25, midnight);
  for (let i = 0; i < 640; i += 24) {
    bevel(i + 1, 114, 23, 26, 0x402f30, bronze, dusk);
    bevel(i + 4, 117, 17, 20, 0x2d3137, 0x533c32, 0x775541, midnight);
    box(i + 6, 119, 12, 2, 0x201b25);
  }
  for (let x = 0; x < 640; x += 7) bead(x, 9, 5, 5, 0x966740);
}
function fluted(cx, y, bottom, r, facing) {
  const x = cx - r,
    w = 2 * r + 1,
    h = bottom - y;
  box(x - 2, y, w + 4, h, midnight);
  const groove = Math.round(r / 2);
  region(x, y, w, h, (i, j) => {
    const t = (i - cx) / r;
    const lit = (1 - t * t) * 0.21 + 0.67 + facing * t * 0.35;
    const a = (i - x) % groove;
    const k = a === 0 ? 0.52 : a === 1 ? 1.27 : 1;
    const g = grain(i / 3, j / 6) * 0.16 + hash(i, j) * 0.1;
    return tone(stone, (lit * k + g) * Math.min(1, 0.54 + (j - y) / 24, 0.58 + (bottom - j) / 23));
  });
  for (const [v, s] of [
    [y, 5],
    [y + 8, 3],
    [y + 13, 1],
    [bottom - 18, 1],
    [bottom - 12, 3],
    [bottom - 5, 5],
  ]) {
    trim(x - s, v, w + s * 2, rim);
    if (s === 5) box(x - s + 1, v + 2, w + s * 2 - 2, 1, shine);
  }
}
function arch(cx, y, r, base, c) {
  within(
    (x, j) => j <= y,
    () => oval(cx, y, r, r, c),
  );
  box(cx - r, y, 2 * r + 1, base - y, c);
}
function stonework(cx, y, outer, inner, n) {
  for (let i = 0; i < n; i++) {
    const angle = ((i + 0.5) * Math.PI) / n - Math.PI / 2;
    const at = (r, t) => [cx + Math.round(r * Math.sin(t)), y - Math.round(r * Math.cos(t))];
    const a = angle - (Math.PI / n) * 0.5,
      b = angle + (Math.PI / n) * 0.5;
    const c = tone(stone, 0.58 + 0.22 * Math.cos(angle) + hash(i, outer) * 0.34);
    const p = [...at(outer, a), ...at(outer, b), ...at(inner, b), ...at(inner, a)];
    poly(p, c, walnut);
    line(...at(inner + 1, a), ...at(inner + 1, b), sand);
    line(...at(outer - 1, a), ...at(outer - 1, b), 0x684235);
  }
}
function passage() {
  for (const [r, c] of [
    [64, midnight],
    [62, bronze],
    [60, sand],
    [59, walnut],
    [48, midnight],
    [46, gilt],
    [44, walnut],
    [42, midnight],
    [38, 0x242130],
    [34, 0x363441],
    [31, 0x1b1d2b],
    [28, 0x525061],
  ])
    arch(320, 108, r, 150, c);
  stonework(320, 108, 58, 48, 17);
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = 320 + dir * (37 - 6 * i);
      box(x - 2, 100, 5, 39, 0x261f2a);
      box(x - dir, 102, 1, 32, 0x9f6745);
      trim(x - 3, 102, 7, [bronze, 0x473332, dusk]);
      sconce(x - dir * 3, 109, 0.55);
    }
  }
  for (const [r, c] of [
    [20, 0x161728],
    [18, 0x926949],
    [16, 0x453336],
    [14, 0xc18a57],
    [13, 0xf9bd6e],
  ])
    arch(320, 109, r, 21 + 109, c);
  box(307, 106, 27, 12, 0xffd888);
  for (let i = -2; i <= 2; i++) box(319 + i * 5, 98 + Math.abs(i) * 3, 2, 24, 0x774535);
  for (const y of [107, 117, 122]) box(306, y, 29, 1, 0x865343);
  for (let i = 0; i < 8; i++) {
    const w = 19 + i * 4;
    trim(320 - w, 122 + i * 4, w * 2 + 1, [0xb48053, 0x705146, 0x473038, 0x30202a]);
    box(320 - Math.floor(w * 0.48), 122 + i * 4, Math.floor(w * 0.96), 4, 0x703234);
    box(320 - Math.floor(w * 0.48), 122 + i * 4, Math.floor(w * 0.96), 1, 0x97483b);
  }
  for (const s of [-1, 1]) {
    path([320 + s * 10, 122, 320 + s * 24, 153], 0xba8850);
    fluted(320 + s * 52, 101, 154, 9, -s);
  }
  halo(320, 110, 42, 55, 0xffa449, 0.45);
}
function clock() {
  const x = 320,
    y = 30;
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x1 = x + dir * (28 + i * 5);
      box(x1 - 2, y - 20, 5, 43 - i * 5, walnut);
      box(x1 - 1, y - 19, 2, 41 - i * 5, bronze);
      box(x1 - 1, y - 19, 1, 38 - i * 5, gilt);
    }
  }
  for (const [r, c] of [
    [31, midnight],
    [29, bronze],
    [28, shine],
    [27, bronze],
    [26, dusk],
    [24, 0x423437],
    [23, gilt],
    [22, 0x1a1823],
    [20, 0xcd8543],
    [19, 0xffd487],
    [16, 0xffe5a4],
    [11, 0xedb967],
    [10, 0xffdc89],
  ])
    oval(x, y, r, r, c);
  for (let i = 0; i < 60; i++) {
    const t = (i * Math.PI) / 30;
    const p = (r) => [x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r)];
    dot(...p(18), bronze);
    if (i % 5) continue;
    oval(...p(25), 1, 1, shine);
    line(...p(14), ...p(17), walnut, i % 15 ? 1 : 2);
  }
  facet(x, y, 10, 2, 8, 0xffefa8, 0xeab45c);
  for (const [u, v] of [
    [328, 21],
    [310, 24],
  ]) {
    line(x, y, u, v, midnight, 2);
    oval(u, v, 1, 1, midnight);
  }
  oval(x, y, 3, 3, midnight);
  oval(x, y, 1, 1, shine);
  path([293, 24, 295, 18, 299, 12, 304, 8], ivory);
  for (const dir of [-1, 1]) {
    const xx = 320 + dir * 42;
    for (const h of [0, 6, 12]) line(xx, h, 320 + dir * 30, h + 20, bronze, 2);
    facet(xx, 34, 6, 2, 4);
  }
}
function bookcase(x) {
  box(x, 0, 49, 149, midnight);
  for (let y = -4; y < 139; y += 23) {
    for (let i = 3; i < 44;) {
      const n = hash(i + x, y);
      const w = 2 + Math.floor(n * 4),
        h = 9 + Math.floor(hash(y, i) * 10);
      const c = [0x794635, 0x674444, 0x374652, 0x746143, 0x56323a, 0x484739][
        Math.floor(hash(y, i + x) * 6)
      ];
      const top = y + 18 - h;
      box(x + i, top, w, h, c);
      box(x + i, top, 1, h, tone(c, 1.32));
      box(x + i, top + 2, w, 1, bronze);
      box(x + i, y + 14, w, 1, n > 0.47 ? 0xc38342 : 0x291b22);
      i += w + 1;
    }
    trim(x, y + 18, 49, [stone, walnut, walnut, midnight]);
  }
}
function banner(x) {
  for (let i = -16; i <= 16; i++) {
    const h = 59 - Math.abs(i);
    const c = tone(0x174356, 0.93 + Math.cos(i * 0.63) * 0.25);
    box(x + i, 0, 1, h, c);
    box(x + i, h - 6, 1, 2, gilt);
    box(x + i, h - 2, 1, 1, shine);
  }
  for (const i of [-15, -13, 13, 15]) box(x + i, 0, 1, 41, bronze);
  oval(x, 24, 9, 9, gilt);
  oval(x, 24, 8, 8, 0x163347);
  facet(x, 24, 14, 3, 8, shine, gilt);
  line(x, 59, x, 63, gilt);
  oval(x, 64, 1, 2, shine);
}
export function room() {
  ashlar();
  floor();
  passage();
  clock();
  for (const x of [33, 559]) bookcase(x);
  for (const x of [24, 86, 205, 255, 385, 435, 554, 616]) {
    const r = x === 24 || x === 616 ? 14 : x === 205 || x === 435 ? 5 : 8;
    fluted(x, -5, 155, r, x < 150 || (x > 400 && x < 480) ? 1 : -1);
  }
  windows();
  for (const x of [58, 582]) banner(x);
  for (const x of [253, 387]) {
    box(x - 2, 0, 5, 37, midnight);
    box(x, 0, 1, 37, bronze);
    sconce(x, 42, 1.17);
  }
}
