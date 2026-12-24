import { bead, box, dot, oval, pixels, width } from "./pixels.mjs";
import { tone } from "./materials.mjs";
import { bark, moulding, plank, sunk, timber } from "./timber.mjs";
import { writeRgbaPng } from "../png.mjs";

const BALCONY = { width: 672, height: 372 };
const wing = 260,
  raised = 100;
const railTop = 341 - raised,
  floor = BALCONY.height - raised;
function ball(cx, cy, r) {
  oval(cx, cy, r, r, bark);
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d > r - 0.6) continue;
      const z = Math.sqrt(1 - (d / r) ** 2);
      const facing = (-x * 0.55 - y * 0.7) / r + z * 0.45;
      const level =
        facing > 0.93 ? 6 : facing > 0.76 ? 5 : facing > 0.45 ? 4 : facing > 0.05 ? 3 : 2;
      dot(cx + x, cy + y, timber[facing < -0.35 ? 1 : level]);
    }
  box(cx - 5, cy - 6, 2, 1, 0xf0c98c);
}
function newel(x, top) {
  box(x - 6, top + 10, 13, 5, bark);
  box(x - 5, top + 11, 11, 3, timber[2]);
  box(x - 5, top + 11, 5, 1, timber[4]);
  bead(x - 13, top + 14, 27, 6, bark, 1);
  moulding(x - 12, top + 15, 25, [5, 4, 3, 2]);
  box(x - 11, top + 20, 23, 80, bark);
  plank(x - 10, top + 20, 21, 80, 3);
  box(x - 10, top + 20, 1, 80, timber[4]);
  box(x + 9, top + 20, 2, 80, timber[1]);
  moulding(x - 10, top + 20, 21, [1]);
  sunk(x - 6, top + 25, 13, 60, 3);
  ball(x, top, 11);
}
function baluster(x) {
  for (const [down, half, level] of [
    [0, 5, 3],
    [3, 3, 2],
    [5, 5, 3],
    [8, 4, 3],
    [11, 4, 3],
    [14, 5, 3],
    [17, 5, 3],
    [20, 5, 3],
  ]) {
    const y = railTop + 11 + down;
    box(x - half, y, 2 * half + 1, 3, bark);
    box(x - half + 1, y, 2 * half - 1, 3, timber[level]);
    box(x - half + 1, y, 2, 3, timber[level + 1]);
    box(x + half - 2, y, 2, 3, timber[1]);
  }
}
const frondInk = 0x15231b,
  leaves = [0x24382b, 0x30503a, 0x436a48, 0x628a56];
function frond(x, y, angle, length, droop, s, tint) {
  const spine = [];
  let [u, v, turn] = [x, y, angle];
  for (let i = 0; i <= length; i++) {
    spine.push([u, v, turn]);
    u += Math.sin(turn);
    v -= Math.cos(turn);
    turn += (droop * i) / length ** 2;
  }
  const blades = spine.flatMap(([px, py, facing], i) => {
    if (i < 8 || i % 4) return [];
    const size = 15 * Math.sin(Math.PI * Math.min(1, 0.22 + (0.76 * i) / length)) + 1;
    return [-1, 1].map((side) => {
      const lean = facing + side * 0.85;
      const cells = [];
      for (let t = 0; t <= size; t += 0.5) {
        const fat = Math.max(0, Math.round(1.6 * Math.sin((Math.PI * t) / size)));
        cells.push([px + Math.sin(lean) * t, py - Math.cos(lean) * t, fat]);
      }
      return { cells, side };
    });
  });
  const put = (px, py, fat, c) => {
    const at = Math.round(px);
    box(
      s === 1 ? at - fat : wing - 1 - at - fat,
      Math.round(py) - fat,
      2 * fat + 1,
      2 * fat + 1,
      c,
    );
  };
  for (const { cells, side } of blades) {
    for (const [px, py, fat] of cells) put(px, py, fat + 1, frondInk);
    for (const [px, py, fat] of cells) put(px, py, fat, tone(leaves[side < 0 ? 2 : 1], tint));
    for (const [px, py] of cells.slice(2, -4)) put(px, py, 0, tone(leaves[side < 0 ? 3 : 2], tint));
  }
  for (const [px, py] of spine) put(px, py, 0, tone(leaves[3], tint * 1.05));
}
function fern(s) {
  for (const [angle, length, droop, tint] of [
    [0.1, 52, 0.7, 0.7],
    [0.95, 58, 0.9, 0.75],
    [0.55, 66, 0.9, 0.85],
    [1.35, 54, 0.6, 0.85],
    [-0.35, 46, -0.6, 0.85],
    [0.2, 56, 0.8, 1],
    [1.15, 60, 1, 1],
    [0.75, 50, 1.1, 1.08],
  ])
    frond(14, floor + 2, angle, length, droop, s, tint);
}
function side(s) {
  pixels.fill(0);
  const at = (x) => (s === 1 ? x : wing - 1 - x);
  for (const x of [22, 49, 76, 103, 158, 185, 212]) baluster(at(x));
  const rail = s === 1 ? 0 : at(243);
  moulding(rail, railTop, 244, [-1, 6, 5, 4, 3, 3, 3, 2, 1, 1, -1]);
  plank(rail, railTop + 4, 244, 3, 3, false);
  newel(at(131), 334 - raised);
  newel(at(243), 325 - raised);
  fern(s);
  return pixels.slice();
}
export function balcony() {
  const bytes = Buffer.alloc(BALCONY.width * BALCONY.height * 4);
  for (const s of [1, -1]) {
    const art = side(s);
    const left = s === 1 ? 0 : BALCONY.width - wing;
    for (let y = 0; y < floor; y++)
      for (let x = 0; x < wing; x++) {
        const color = art[y * width + x];
        if (color)
          bytes.writeUInt32BE(
            ((color << 8) | 255) >>> 0,
            ((y + raised) * BALCONY.width + left + x) * 4,
          );
      }
  }
  writeRgbaPng("src/render/balcony.png", BALCONY.width, BALCONY.height, bytes);
}
