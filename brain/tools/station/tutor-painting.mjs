import { box, dot, path, ink } from "./pixels.mjs";
const middle = 17,
  top = 2,
  reach = [
    3, 4, 4, 4, 6, 6, 6, 4, 4, 4, 7, 9, 10, 11, 11, 12, 12, 12, 12, 12, 12, 11, 11, 10, 9, 7, 5,
  ];
const canvas = 0xe6c9a4,
  paper = 0xb7a5d6,
  grid = 0x9a84c4,
  flat = 0xeadde6,
  flatGrid = 0xc8b4d8,
  accent = 0x4a22c4;
const cork = 0xd98a48,
  glass = 0x9fd3de,
  frost = 0xe4fbf7,
  pink = 0xf0409c,
  rose = 0xff7cc0,
  plum = 0xb02596,
  violet = 0x74209a;
function inside(dx, row) {
  return row >= 0 && row < reach.length && Math.abs(dx) <= reach[row];
}
function rim(dx, row) {
  return (
    !inside(dx - 1, row) || !inside(dx + 1, row) || !inside(dx, row - 1) || !inside(dx, row + 1)
  );
}
function paint(x, y, half, colour) {
  for (let row = 0; row < reach.length; row++)
    for (let dx = -reach[row]; dx <= reach[row]; dx++)
      if (half(dx)) dot(x + middle + dx, y + top + row, colour(dx, row));
}
function backgrounds(x, y) {
  box(x, y, 17, 34, canvas);
  box(x, y + 27, 17, 7, 0xb97f5c);
  box(x, y + 27, 17, 1, 0x96604a);
  box(x + 17, y, 18, 34, paper);
  for (let i = 20; i < 35; i += 4) box(x + i, y, 1, 34, grid);
  for (let j = 2; j < 34; j += 4) box(x + 17, y + j, 18, 1, grid);
}
function drawing(x, y) {
  paint(
    x,
    y,
    (dx) => dx >= 0,
    (dx, row) => {
      if (rim(dx, row)) return accent;
      return (dx + middle) % 4 === 0 || (row + top) % 4 === 2 ? flatGrid : flat;
    },
  );
}
function material(dx, row) {
  if (row < 4) return dx < -1 ? 0xffc27a : cork;
  if (row === 4 || row === 7) return 0x5a97ab;
  if (row < 14) return dx + reach[row] < 3 ? frost : glass;
  const depth = row + Math.floor((dx + 12) / 4);
  if (depth < 22) return pink;
  return depth < 25 ? plum : violet;
}
function finished(x, y) {
  box(x + 7, y + 29, 10, 1, 0x7c4a40);
  paint(
    x,
    y,
    (dx) => dx < 0,
    (dx, row) => (rim(dx, row) ? ink : material(dx, row)),
  );
  box(x + 12, y + 7, 5, 1, 0xffffff);
  box(x + 8, y + 16, 9, 1, rose);
  path([x + 8, y + 19, x + 8, y + 22, x + 9, y + 23], 0xffffff);
  box(x + 9, y + 18, 2, 2, 0xffffff);
  path([x + 8, y + 25, x + 11, y + 27], rose);
}
export function tutorPainting(x, y) {
  backgrounds(x, y);
  drawing(x, y);
  finished(x, y);
}
