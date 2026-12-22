import {
  box,
  line,
  poly,
  oval,
  bevel,
  bead,
  dot,
  within,
  ink,
  dark,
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
function painting(x, coast) {
  const y = 68;
  box(x + 2, y + 3, 45, 44, 0x2d1e24);
  bevel(x, y, 45, 44, oak, brass, shade);
  bevel(x + 3, y + 3, 39, 38, 0x8ab4ad, wood, amber);
  box(x + 5, 73, 35, 34, 0x8fb6ac);
  box(x + 5, 79, 35, 11, 0xc3caa2);
  box(x + 5, 86, 35, 12, 0xf4d68f);
  for (const [dx, dy] of [
    [10, 81],
    [29, 78],
  ]) {
    bead(x + dx - 5, dy, 12, 3, 0xffe6a5);
    bead(x + dx - 2, dy - 2, 6, 3, 0xffe6a5);
  }
  if (!coast) {
    poly(
      [
        x + 5,
        90,
        x + 13,
        84,
        x + 17,
        87,
        x + 24,
        79,
        x + 32,
        88,
        x + 36,
        84,
        x + 39,
        86,
        x + 39,
        105,
        x + 5,
        105,
      ],
      0x827d56,
    );
    poly([x + 20, 84, x + 24, 79, x + 29, 85, x + 25, 83, x + 24, 84, x + 23, 82], 0xffebb4);
    poly(
      [x + 5, 87, x + 15, 92, x + 19, 96, x + 26, 94, x + 39, 86, x + 39, 106, x + 5, 106],
      0x515d40,
    );
    box(x + 5, 98, 35, 9, 0x508b8c);
    box(x + 17, 99, 11, 1, 0xb6c6a2);
    box(x + 21, 102, 5, 1, 0x94b8a3);
    for (const s of [0, 1]) {
      for (let i = 0; i < 4; i++) {
        const tx = x + (s ? 37 - i * 3 : 7 + i * 3),
          ty = 88 + i * 3;
        poly([tx - 2, ty + 9, tx, ty, tx + 2, ty + 9], 0x30473a);
      }
    }
    poly([x + 5, 98, x + 20, 105, x + 20, 106, x + 5, 106], 0x696630);
    poly([x + 39, 97, x + 27, 104, x + 24, 106, x + 39, 106], 0x3e533a);
  } else {
    box(x + 5, 93, 35, 14, 0x47767d);
    box(x + 5, 93, 35, 2, 0x86a697);
    box(x + 7, 100, 10, 1, 0xe3c885);
    box(x + 13, 102, 6, 1, 0x90aca1);
    poly(
      [x + 15, 99, x + 23, 95, x + 28, 89, x + 39, 90, x + 39, 106, x + 22, 106, x + 30, 103],
      0xa95c28,
    );
    poly([x + 21, 96, x + 28, 88, x + 39, 89, x + 39, 93], 0x5d5c30);
    poly([x + 26, 91, x + 27, 79, x + 30, 79, x + 31, 91], 0xffebbb);
    box(x + 27, 84, 4, 3, 0xb9482a);
    box(x + 26, 78, 6, 2, dark);
    box(x + 27, 75, 4, 3, wood);
    box(x + 28, 76, 2, 2, gold);
    dot(x + 29, 74, dark);
  }
  for (const dx of [0, 38])
    for (const dy of [0, 37]) {
      bevel(x + dx, y + dy, 7, 7, brass, gold, edge, ink);
      dot(x + dx + 2, y + 2 + dy, glint);
    }
}
export function windows() {
  for (const x of [152, 487]) windowScene(x);
  painting(207, false);
  painting(388, true);
}
