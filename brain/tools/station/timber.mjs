import { box, dot } from "./pixels.mjs";
import { grain, hash, region } from "./materials.mjs";

export const bark = 0x24110b;
export const groove = 0x4b2b19;
export const timber = [0x3a1e12, 0x52301c, 0x6a3f24, 0x7f4e2c, 0x966138, 0xb27a45, 0xd19c5c];

function streak(across, along, seed) {
  const g = grain(across * 0.9 + seed, along / 17 + seed * 3);
  return g > 0.74 ? -1 : g < 0.16 ? 1 : 0;
}
export function plank(x, y, w, h, level, upright = true) {
  const seed = Math.floor(hash(x, y) * 97);
  region(x, y, w, h, (i, j) => {
    const step = upright ? streak(i, j, seed) : streak(j, i, seed);
    return timber[Math.max(0, Math.min(timber.length - 1, level + step))];
  });
}
export function moulding(x, y, w, levels, edge = groove) {
  for (const [row, level] of levels.entries())
    box(x, y + row, w, 1, level < 0 ? edge : timber[level]);
}
export function sunk(x, y, w, h, level) {
  box(x, y, w, h, timber[level - 2]);
  box(x + 1, y + 1, w - 1, h - 1, timber[level + 1]);
  box(x + 1, y + 1, w - 2, h - 2, timber[level - 1]);
  if (w < 9 || h < 9) return;
  box(x + 3, y + 3, w - 6, h - 6, timber[level + 1]);
  box(x + 4, y + 4, w - 7, h - 7, timber[level - 2]);
  box(x + 4, y + 4, w - 8, h - 8, timber[level]);
}

const curl = ["..####..", ".#....#.", "#..##..#", "#.#..#..", "#..#.#..", ".#...#..", "..###..."];
const scroll = curl.map((row, y) => row + curl[curl.length - 1 - y]);
export const SCROLL = { width: scroll[0].length, height: scroll.length };
export function carved(along, across) {
  const column = ((Math.floor(along) % SCROLL.width) + SCROLL.width) % SCROLL.width;
  return scroll[Math.floor(across)]?.[column] === "#";
}
export function frieze(x, y, w, lit = 3, low = 0) {
  box(x, y, w, SCROLL.height + 2, timber[1]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < SCROLL.height; j++) {
      if (!carved(x + i, j)) continue;
      dot(x + i, y + 1 + j, timber[lit]);
      if (!carved(x + i, j + 1)) dot(x + i, y + 2 + j, timber[low]);
    }
}
