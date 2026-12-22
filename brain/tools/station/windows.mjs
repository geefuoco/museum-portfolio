import { lifePainting } from "./life-painting.mjs";
import { tutorPainting } from "./tutor-painting.mjs";
import {
  box,
  line,
  oval,
  bevel,
  dot,
  within,
  ink,
  wood,
  brass,
  amber,
  oak,
  shade,
  edge,
  gold,
  glint,
} from "./pixels.mjs";
import {
  midnight,
  bronze,
  gilt,
  shine,
  ivory,
  trim,
  hash,
  grain,
  tone,
  blend,
  region,
  facet,
} from "./materials.mjs";
function windowScene(cx) {
  const arch = (r, c) => {
    oval(cx, 50, r, r, c);
    box(cx - r, 50, r * 2 + 1, 76, c);
  };
  for (const [r, c] of [
    [55, midnight],
    [53, 0xad7147],
    [52, 0x584035],
    [49, midnight],
    [47, 0xa46b32],
    [46, 0x663920],
    [43, midnight],
    [41, gilt],
    [40, shine],
  ])
    arch(r, c);
  region(cx - 39, 10, 79, 113, (x, y, c) => {
    const dx = x - cx;
    if (y < 50 && dx * dx + (50 - y) ** 2 > 39 ** 2) return c;
    let color = blend(0xffb462, 0xffffe6, (y - 9) / 50);
    const horizon = 83 + Math.round(9 * grain(x / 17, 0));
    if (y > horizon) color = 0xffd386;
    const tree = grain(x / 9, y / 8) * 0.6 + grain(x / 17, y / 18) * 0.4;
    if (y > 94 + tree * 31 - Math.abs(dx) * 0.47) color = tone(0xee9842, 0.96 + 0.14 * hash(x, y));
    return color;
  });
  const frame = 0x4c2b23;
  for (let i = -4; i <= 4; i++) {
    const a = (i * Math.PI) / 8;
    const p = (r) => [cx + Math.round(Math.sin(a) * r), 50 - Math.round(Math.cos(a) * r)];
    line(...p(14), ...p(40), frame, 2);
  }
  for (let r of [31, 16])
    within(
      (x, y) => y < 51,
      () => {
        oval(cx, 50, r, r, frame);
        oval(cx, 50, r - 2, r - 2, r === 31 ? 0xffd777 : ivory);
        if (r === 31)
          for (let i = -3; i <= 3; i++) {
            const a = (i * Math.PI) / 8;
            const p = (r) => [cx + Math.round(Math.sin(a) * r), 50 - Math.round(Math.cos(a) * r)];
            line(...p(14), ...p(30), frame, 2);
          }
      },
    );
  for (let i = -2; i <= 2; i++) {
    const x = cx + i * 16;
    box(x - 1, 51, 3, 72, frame);
    box(x + 1, 51, 1, 72, bronze);
  }
  for (const y of [50, 74, 100, 123]) trim(cx - 40, y, 81, [frame, frame, bronze, shine]);
  for (let i = -2; i <= 2; i++) for (const y of [52, 75, 101]) oval(cx + i * 16, y, 2, 2, bronze);
  facet(cx, 46, 10, 2, 8, gilt, bronze);
  for (const s of [-1, 1]) {
    const x = cx + s * 46;
    box(x - 3, 55, 7, 65, 0x452929);
    box(x - 1, 55, 2, 65, 0x996039);
    box(x - s * 3, 55, 1, 65, shine);
    trim(x - 5, 49, 11, [midnight, gilt, bronze, frame, midnight]);
  }
  trim(cx - 54, 124, 109, [ivory, shine, bronze, midnight, 0x674330, 0x513431, midnight, midnight]);
}
function painting(x, scene) {
  const y = 68;
  box(x + 2, y + 3, 45, 44, 0x2d1e24);
  bevel(x, y, 45, 44, oak, brass, shade);
  bevel(x + 3, y + 3, 39, 38, 0x8ab4ad, wood, amber);
  scene(x + 5, 73);
  for (const dx of [0, 38])
    for (const dy of [0, 37]) {
      bevel(x + dx, y + dy, 7, 7, brass, gold, edge, ink);
      dot(x + dx + 2, y + 2 + dy, glint);
    }
}
export function windows() {
  for (const x of [152, 487]) windowScene(x);
  painting(207, lifePainting);
  painting(388, tutorPainting);
}
