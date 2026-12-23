import { crisp } from "./crisp.mjs";
import { lifePainting } from "./life-painting.mjs";
import { tutorPainting } from "./tutor-painting.mjs";
import {
  bevel,
  box,
  dot,
  ink as outline,
  wood,
  brass,
  amber,
  oak,
  shade,
  edge,
  gold,
  glint,
} from "./pixels.mjs";
import { blend } from "./materials.mjs";
const ink = 0x1a1019;
const surround = [
  [54.5, ink],
  [53.4, 0x8a5533],
  [52.4, 0x5b372a],
  [48.4, 0x3a211f],
  [47.4, 0xa0663a],
  [46.4, 0x74452b],
  [42.4, ink],
  [41.4, 0xffd27a],
  [40.4, 0xb87432],
];
const sky = [
  [24, 0xffd07c],
  [40, 0xffdc92],
  [58, 0xffe8ae],
  [76, 0xfff1c8],
];
const trees = [
  [-28, 104, 5],
  [-21, 107, 3.5],
  [22, 108, 4],
  [28, 106, 5.5],
];
function land(x, y) {
  const far = 96 - 4 * Math.sin((x + 20) / 19),
    middle = 104 + 3 * Math.sin((x + 6) / 14),
    near = 113 - 2.5 * Math.cos(x / 13);
  if (y > near) return y < near + 1.5 ? 0xe9a24f : 0xd08840;
  for (const [across, down, r] of trees) {
    const u = x - across,
      v = y - down;
    if (Math.hypot(u, v) < r) return u + v < -r * 0.3 ? 0xe9a24f : 0xc67c38;
    if (Math.abs(u) < 0.6 && v > 0) return 0xa9652f;
  }
  if (y > middle) return y < middle + 1.5 ? 0xffd48a : 0xf3b96b;
  return y > far ? 0xffe2a8 : null;
}
function view(x, y, side) {
  const sun = Math.hypot(x - 8, y - 80);
  if (sun < 10) return 0xffffff;
  return (
    land(x * side, y) ?? (sun < 17 ? 0xfffbe4 : (sky.find(([below]) => y < below)?.[1] ?? 0xfff7da))
  );
}
const bar = (offset) => (offset < -0.5 ? 0x9a5c33 : offset < 0.5 ? 0x6b3a26 : 0x43231f);
function leading(x, y) {
  if (y > 48.5) {
    const down = [50, 75, 101].find((middle) => Math.abs(y - middle) < 1.5);
    if (down) return bar(y - down);
    const across = [-32, -16, 0, 16, 32].find((middle) => Math.abs(x - middle) < 1.5);
    return across === undefined ? null : bar(x - across);
  }
  const up = 50 - y,
    r = Math.hypot(x, up);
  if (r < 7.5) return r > 6.4 ? ink : r > 4.4 ? 0xb87830 : r > 2 ? 0xeab14e : 0xffe29a;
  if (Math.abs(r - 15.5) < 1.1 || Math.abs(r - 30.5) < 1.1) return 0x6b3a26;
  if (r < 15.5) return null;
  const spoke = (Math.round((Math.atan2(x, up) * 8) / Math.PI) * Math.PI) / 8;
  return Math.abs(x * Math.cos(spoke) - up * Math.sin(spoke)) < 1 ? 0x6b3a26 : null;
}
const lunette = 0xfff6d6;
function pane(x, y, side) {
  const streak = (x + y * 0.8 + 400) % 48;
  const lit = streak < 4 || (streak > 6 && streak < 8);
  const color = y < 49 && Math.hypot(x, 50 - y) < 15 ? lunette : view(x, y, side);
  return lit && y < 90 ? blend(color, 0xfffdf0, 0.45) : color;
}
function windowAt(cx) {
  return crisp(cx - 55, 0, 111, 124, (px, y) => {
    const x = px - cx;
    const r = y < 50 ? Math.hypot(x, 50 - y) : Math.abs(x);
    if (r > 54.5) return null;
    if (r > 39.4) return surround.findLast(([edge]) => r <= edge)[1];
    return leading(x, y) ?? pane(x, y, cx < 320 ? 1 : -1);
  });
}
const centres = [152, 487];
const casements = centres.map(windowAt);
export function casement(hidden = () => false) {
  for (const paint of casements) paint(hidden);
  for (const cx of centres)
    crispTrim(
      cx - 54,
      123,
      109,
      [0xffe7a6, 0xe2a24a, 0x8f5429, ink, 0x6e4129, 0x4a2a22, ink],
      hidden,
    );
}
function crispTrim(left, top, w, colors, hidden) {
  for (const [row, color] of colors.entries())
    for (let x = left; x < left + w; x++) if (!hidden(x, top + row)) dot(x, top + row, color);
}
function painting(x, scene) {
  const y = 68;
  box(x + 2, y + 3, 45, 44, 0x2d1e24);
  bevel(x, y, 45, 44, oak, brass, shade);
  bevel(x + 3, y + 3, 39, 38, 0x8ab4ad, wood, amber);
  scene(x + 5, 73);
  for (const dx of [0, 38])
    for (const dy of [0, 37]) {
      bevel(x + dx, y + dy, 7, 7, brass, gold, edge, outline);
      dot(x + dx + 2, y + 2 + dy, glint);
    }
}
export function windows() {
  casement();
  painting(207, lifePainting);
  painting(388, tutorPainting);
}
