import { pixels, width, height, line, oval, box, bead, poly } from "./pixels.mjs";
import { tone, hash, bronze, trim, midnight, blend } from "./materials.mjs";
import { writeRgbaPng } from "../png.mjs";
const shadow = 0x0b0915,
  face = 0x2a1e24;
function newel(x, y) {
  box(x - 11, y + 10, 23, 80, shadow);
  box(x - 8, y + 15, 17, 63, face);
  box(x - 6, y + 15, 12, 63, midnight);
  box(x + 8, y + 16, 2, 63, 0x48302a);
  for (const dy of [9, 13, 22]) trim(x - 14, y + dy, 29, [0x70402e, face, shadow, shadow]);
  box(x - 8, y, 17, 10, shadow);
  bead(x - 12, y + 7, 25, 5, face, 2);
  oval(x, y - 2, 12, 13, shadow);
  oval(x, y - 3, 10, 11, 0x33222b);
  oval(x - 2, y - 6, 8, 7, 0x59382c);
  oval(x - 4, y - 9, 4, 3, 0xaa6539);
  oval(x - 4, y - 11, 2, 1, 0xffc25f);
}
function palm(x, y, s) {
  for (let i = 0; i < 17; i++) {
    const a = -1.48 + i * 0.18;
    const size = 42 + hash(i, x) * 44;
    const leaf = tone(0x26373a, 0.46 + hash(i, y) * 0.45);
    const tip = [x + s * Math.round(size * Math.sin(a)), y - Math.round(size * Math.cos(a))];
    const mid = [
      x + s * Math.round(size * Math.sin(a) * 0.52),
      y - Math.round(size * Math.cos(a) * 0.5) - 15,
    ];
    const dx = Math.round(9 * Math.cos(a)),
      dy = Math.round(9 * Math.sin(a)) * s;
    poly([x, y, mid[0] + dx, mid[1] + dy, ...tip, mid[0] - dx, mid[1] - dy], leaf, shadow);
    line(...mid, ...tip, blend(leaf, bronze, 0.23));
  }
}
export function balcony() {
  pixels.fill(0);
  for (const s of [1, -1]) {
    const at = (x) => (s === 1 ? x : 639 - x);
    for (let i = 0; i < 9; i++) {
      const x = at(12 + i * 26);
      box(x - 4, 337, 9, 35, shadow);
      oval(x, 350, 6, 8, face);
      box(x - 3, 340, 2, 30, 0x593728);
    }
    const left = s === 1 ? 0 : 405;
    trim(left, 331, 235, [
      0x63412d,
      bronze,
      0x77442e,
      0x48302b,
      0x33212a,
      0x241923,
      shadow,
      shadow,
      face,
      face,
      midnight,
      shadow,
    ]);
    for (const x of [3, 122, 231]) newel(at(x), x === 231 ? 317 : 327);
    palm(at(0), 358, s);
  }
  const bytes = Buffer.alloc(width * height * 4);
  for (let y = 232; y < height; y++)
    for (let x = 0; x < width; x++) {
      let w = 0,
        a = 0,
        r = 0,
        g = 0,
        b = 0;
      for (let v = -4; v <= 4; v++)
        for (let u = -4; u <= 4; u++) {
          const c =
            pixels[Math.min(height - 1, y + v) * width + Math.min(width - 1, Math.max(0, x + u))];
          const k = Math.max(0, 19 - u * u - v * v);
          w += k;
          if (!c) continue;
          a += k;
          r += k * (c >> 16);
          g += k * ((c >> 8) & 255);
          b += k * (c & 255);
        }
      if (a) bytes.set([r / a, g / a, b / a, (255 * a) / w], (y * width + x) * 4);
    }
  writeRgbaPng("src/render/balcony.png", width, height, bytes);
}
