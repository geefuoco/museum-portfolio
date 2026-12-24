import {
  box,
  line,
  poly,
  path,
  oval,
  bevel as framed,
  bead,
  dot,
  dark,
  shade,
  wood,
  oak,
  edge,
  amber,
  brass,
  gold,
  glint,
} from "./pixels.mjs";
const ink = 0x472817;
const bevel = (x, y, w, h, fill, light, low) => framed(x, y, w, h, fill, light, low, ink);
function turned(x, y) {
  box(x - 3, y, 7, 21, ink);
  box(x - 2, y, 5, 20, shade);
  box(x - 2, y, 2, 18, oak);
  box(x - 2, y, 1, 17, edge);
  bevel(x - 5, y, 11, 6, wood, oak);
  bevel(x - 4, y + 15, 9, 6, wood, oak);
}
function bench() {
  bevel(97, 316, 76, 6, wood, oak, shade);
  for (const x of [96, 173]) turned(x, 311);
  bevel(87, 302, 96, 10, wood, edge, shade);
  box(90, 306, 90, 1, oak);
  box(91, 309, 88, 1, shade);
  poly([87, 302, 90, 292, 179, 292, 182, 302], oak, ink);
  box(91, 293, 88, 1, 0xc27f42);
  box(90, 297, 89, 1, shade);
  box(90, 298, 89, 1, 0xb9763c);
  box(89, 301, 92, 1, amber);
  box(94, 295, 22, 1, edge);
  box(152, 299, 18, 1, edge);
  box(123, 295, 16, 1, wood);
  for (const x of [93, 175]) {
    dot(x, 295, dark);
    dot(x, 299, dark);
  }
}
function fern() {
  const pot = 0xca8248,
    light = 0xf3b86a;
  poly([36, 305, 70, 305, 67, 325, 63, 331, 44, 331, 39, 326], shade, ink);
  poly([38, 306, 68, 306, 65, 325, 62, 329, 45, 329, 41, 325], pot);
  poly([42, 310, 62, 310, 61, 324, 58, 327, 46, 327, 44, 325], light);
  box(46, 315, 2, 7, 0xffcf7e);
  box(62, 315, 1, 7, 0xbd6e37);
  path([41, 324, 46, 327, 60, 327, 66, 324], 0xb46532);
  oval(53, 309, 18, 6, ink);
  box(34, 303, 39, 7, ink);
  oval(53, 309, 17, 5, oak);
  box(35, 303, 37, 6, pot);
  box(40, 308, 24, 3, light);
  box(64, 305, 7, 4, oak);
  oval(53, 304, 19, 5, ink);
  oval(53, 304, 18, 4, light);
  oval(53, 303, 15, 3, dark);
  oval(53, 302, 12, 3, 0x392019);
  const leaves = [
    [51, 301, 35, 272, 26, 284, 0],
    [52, 301, 66, 269, 85, 275, 0],
    [52, 301, 71, 263, 82, 283, 1],
    [53, 302, 51, 259, 26, 266, 1],
    [55, 301, 66, 277, 82, 296, 0],
    [55, 302, 33, 276, 23, 298, 1],
    [52, 303, 47, 253, 70, 255, 1],
    [54, 301, 58, 266, 85, 273, 1],
    [53, 303, 38, 281, 30, 303, 0],
    [54, 303, 66, 278, 73, 305, 1],
    [52, 305, 62, 283, 43, 279, 1],
  ];
  for (const [x, y, a, b, u, v, lit] of leaves) {
    const base = lit ? 0x3f6a24 : 0x2c4c20,
      mid = lit ? 0x5f9430 : 0x427028,
      hi = lit ? 0x97bf48 : 0x629238;
    const points = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32,
        s = 1 - t;
      const px = Math.round(s * s * x + 2 * t * s * a + t * t * u),
        py = Math.round(s * s * y + 2 * t * s * b + t * t * v);
      const r = Math.round(4 * Math.sin(t * Math.PI) ** 0.75);
      points.push([px, py, r]);
    }
    for (const [px, py, r] of points) oval(px, py, r + 1, r + 1, 0x28401f);
    for (const [px, py, r] of points) oval(px, py, r, r, base);
    for (let i = 7; i < 31; i += 5) {
      const [px, py, r] = points[i],
        [nx, ny] = points[i + 2];
      const angle = Math.atan2(ny - py, nx - px);
      for (const dir of [-1, 1]) {
        const dx = Math.round(Math.cos(angle + dir) * r),
          dy = Math.round(Math.sin(angle + dir) * r);
        line(px, py, px + dx, py + dy, mid);
        if (dy < 0) line(px, py - 1, px + dx, py + dy - 1, hi);
      }
    }
    for (let i = 5; i < 30; i++) {
      const [px, py] = points[i];
      box(px, py, 2, 1, i > 12 ? hi : mid);
    }
  }
}
function chair() {
  bevel(526, 258, 35, 29, wood, edge, shade);
  box(531, 265, 25, 18, ink);
  box(532, 266, 23, 12, 0x8f562b);
  for (let x = 534; x <= 552; x += 6) {
    box(x, 265, 4, 15, ink);
    box(x + 1, 266, 2, 14, wood);
    box(x + 1, 266, 1, 12, oak);
  }
  box(529, 260, 29, 1, 0xc27f42);
}
function book() {
  poly([526, 281, 547, 281, 569, 281, 576, 292, 576, 294, 533, 294], dark, ink);
  for (let i = 0; i <= 10; i++) {
    const x = 528 + Math.floor(i * 0.6),
      y = 279 + i;
    for (const dx of [0, 20]) {
      const u = x + dx;
      box(u, y, 21, 1, ink);
      box(u + 1, y, 19, 1, 0xe2a85f);
      box(u + 2, y, 16, 1, 0xffe4a1);
      box(u + 3, y, 2, 1, 0xfff1c3);
      if (i === 2 || i === 5 || i === 8) {
        box(u + 5, y, dx && i === 8 ? 7 : 11, 1, 0xc78b52);
        dot(u + 9, y, 0xffe4a1);
      }
    }
  }
  for (const dx of [0, 20]) {
    box(534 + dx, 290, 21, 3, wood);
    box(535 + dx, 290, 19, 2, 0xd89550);
    box(537 + dx, 290, 15, 1, 0xffdd90);
    box(531 + dx, 278, 14, 1, ink);
    box(533 + dx, 279, 11, 1, 0xfff1c3);
  }
  box(553, 290, 3, 6, 0x8e2620);
  box(553, 290, 1, 5, 0xcb4232);
}
function lamp() {
  oval(591, 288, 13, 5, shade);
  oval(590, 287, 11, 4, ink);
  oval(590, 287, 10, 3, oak);
  oval(590, 285, 9, 3, brass);
  oval(590, 284, 6, 2, edge);
  box(584, 285, 5, 1, gold);
  bevel(586, 279, 9, 7, brass, gold, edge);
  box(587, 261, 6, 19, ink);
  box(588, 263, 4, 17, edge);
  box(588, 263, 2, 17, brass);
  box(589, 264, 1, 16, glint);
  oval(603, 257, 5, 4, ink);
  oval(603, 257, 4, 3, edge);
  oval(603, 257, 3, 2, brass);
  dot(602, 256, glint);
  bead(569, 248, 35, 17, ink, 4);
  bead(570, 249, 33, 15, 0x1c5a30, 3);
  bead(572, 250, 29, 12, 0x2c8a44, 2);
  box(574, 251, 24, 2, 0x7fd07a);
  box(575, 251, 17, 1, 0xc8f0a8);
  box(580, 253, 9, 1, 0x54b060);
  box(574, 259, 23, 2, 0x1f6a36);
  box(575, 253, 4, 7, 0x4cab5c);
  box(576, 253, 2, 3, 0xd8f5b8);
  box(595, 254, 4, 7, 0x1b5a30);
  box(573, 262, 27, 1, 0xb8b060);
  box(575, 264, 24, 1, gold);
  box(577, 264, 14, 1, glint);
  line(600, 263, 600, 274, amber);
  oval(600, 275, 1, 1, gold);
}
function folios(x, y) {
  for (const [i, c] of [0x285363, 0x892e27, 0x435547].entries()) {
    const left = x + (i % 2) * 2,
      top = y - 4 * i;
    box(left, top, 19, 5, ink);
    box(left + 1, top, 17, 4, c);
    box(left + 3, top + 1, 14, 2, 0xcda469);
    box(left + 4, top + 1, 11, 1, 0xffdf95);
    dot(left + 1, top + 2, brass);
  }
  poly([x, y - 9, x + 3, y - 12, x + 21, y - 12, x + 18, y - 9], 0x405549, ink);
}
function seat() {
  for (const x of [94, 172]) {
    box(x - 3, 278, 6, 23, ink);
    box(x - 2, 278, 4, 20, wood);
    box(x - 2, 279, 1, 18, edge);
  }
  for (let x = 100; x < 171; x += 8) {
    box(x, 279, 4, 16, ink);
    box(x + 1, 280, 2, 14, wood);
  }
  bevel(89, 273, 89, 8, wood, edge, shade);
  bevel(91, 284, 85, 5, oak, edge, shade);
  for (const x of [94, 172]) {
    dot(x, 276, brass);
    dot(x, 286, brass);
  }
}
function desk() {
  chair();
  poly([503, 284, 513, 291, 513, 331, 505, 322], shade, ink);
  box(506, 295, 2, 25, wood);
  box(512, 296, 99, 34, ink);
  box(512, 300, 98, 29, wood);
  box(511, 301, 99, 4, shade);
  box(518, 326, 83, 2, shade);
  for (const [x, w] of [
    [522, 19],
    [546, 29],
    [580, 20],
  ]) {
    box(x, 305, w, 20, edge);
    box(x, 305, w - 1, 19, ink);
    box(x + 1, 306, w - 3, 17, shade);
    box(x + 3, 309, w - 6, 13, 0x744324);
    box(x + 3, 309, 1, 12, 0x845028);
  }
  for (const x of [516, 606]) {
    bevel(x - 4, 299, 9, 31, wood, oak, shade);
    bevel(x - 5, 324, 11, 8, wood, edge, shade);
  }
  bevel(509, 293, 104, 9, wood, edge, shade);
  poly([502, 278, 509, 294, 509, 302, 502, 291], shade, ink);
  poly([502, 278, 602, 278, 612, 294, 509, 294], edge, ink);
  path([504, 279, 601, 279, 609, 292], oak);
  box(510, 293, 101, 1, amber);
  box(515, 289, 12, 1, oak);
  box(516, 290, 8, 1, 0xbd7a3e);
  box(567, 282, 22, 1, oak);
  poly([524, 282, 570, 282, 578, 293, 531, 293], oak);
  poly([569, 292, 578, 280, 599, 280, 607, 292], 0xd88236);
  poly([576, 289, 582, 281, 596, 281, 601, 289], 0xe89640);
  for (const x of [516, 606]) {
    box(x - 1, 305, 2, 17, oak);
    box(x - 1, 306, 1, 14, edge);
    box(x - 2, 303, 5, 1, brass);
    box(x - 2, 323, 5, 1, brass);
  }
  folios(507, 284);
  book();
  lamp();
}
export const pieces = {
  bench() {
    seat();
    bench();
    folios(145, 296);
  },
  fern,
  desk,
};
export function furniture() {
  for (const paint of Object.values(pieces)) paint();
}
