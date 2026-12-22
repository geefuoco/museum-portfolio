import { box, dot, ink, oak, edge, pixels, width, height } from "./pixels.mjs";
import { rope, stanchion } from "./ropes.mjs";
const paint = 0x1d1216,
  yellow = 0xffc42e,
  lit = 0xffe27a,
  low = 0xd08a1e;
const worker = [
  ".....###.......",
  "....#####......",
  "....#####......",
  ".....###.......",
  "...............",
  "..#####........",
  ".#######.......",
  ".###.#####.....",
  ".###...###.....",
  ".####.....#....",
  ".#####.....#...",
  ".##.###.....#..",
  "###..##.....#..",
  "##...##....###.",
  "##...##...#####",
  "##...##..######",
];
function mirrorRightHalf(cx) {
  for (let y = 0; y < height; y++)
    for (let dx = 1; dx < width - cx; dx++) dot(cx - dx, y, pixels[y * width + cx + dx]);
}
function trestle(cx, bottom) {
  for (let up = 0; up < 24; up++) {
    const x = cx + 10 - Math.floor(up / 3);
    box(x - 1, bottom - up, 4, 1, ink);
    if (up) box(x, bottom - up, 2, 1, oak);
    if (up) dot(x, bottom - up, edge);
  }
}
function diamond(cx, cy, reach) {
  for (let dy = -reach; dy <= reach; dy++) {
    const half = reach - Math.abs(dy);
    box(cx - half, cy + dy, 2 * half + 1, 1, paint);
    if (half > 0) box(cx - half + 1, cy + dy, 2 * half - 1, 1, dy < 0 ? lit : low);
    if (half > 1) box(cx - half + 2, cy + dy, 2 * half - 3, 1, yellow);
  }
}
function pictogram(cx, top) {
  worker.forEach((row, y) =>
    [...row].forEach((mark, x) => {
      if (mark === "#") dot(cx - 7 + x, top + y, paint);
    }),
  );
}
export function barrierFeet(cx, floor) {
  return [
    [cx - 44, floor + 1, 14, 5, 0.93],
    [cx + 44, floor + 1, 14, 5, 0.93],
    [cx, floor + 2, 17, 4, 0.8],
  ];
}
export function barrier(cx, floor) {
  rope(cx, floor - 12, 42, 12.25);
  stanchion(cx + 44, floor, -1, 1);
  trestle(cx, floor + 2);
  diamond(cx, floor - 29, 17);
  mirrorRightHalf(cx);
  pictogram(cx, floor - 38);
}
