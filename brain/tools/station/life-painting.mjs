import { bead, box } from "./pixels.mjs";
const night = 0x07070e,
  vacant = 0x151223,
  size = 9,
  pitch = 10;
const teal = { rim: 0x9dffe6, body: 0x22cfb5, low: 0x0f7a75, ember: 0x1a6664, ash: 0x103238 },
  blue = { rim: 0x9be0ff, body: 0x2f92ff, low: 0x2152b4, ember: 0x2b4fa0, ash: 0x182550 },
  violet = { rim: 0xe0c0ff, body: 0x9c58f7, low: 0x5c2cad },
  pink = { rim: 0xffc6d2, body: 0xff5488, low: 0xa9265f },
  yellow = { rim: 0xfffac4, body: 0xffd036, low: 0xc07a1e };
const living = [
  [1, 0, blue],
  [2, 1, violet],
  [0, 2, teal],
  [1, 2, yellow],
  [2, 2, pink],
];
const ancestors = [
  [0, 0, teal],
  [1, 1, blue],
];
const unborn = [
  [2, 0],
  [0, 1],
];
function livingCell(x, y, { rim, body, low }) {
  bead(x, y, size, size, low);
  box(x, y + 1, size - 1, size - 3, body);
  box(x + 1, y, size - 2, 1, rim);
  box(x, y + 1, 1, size - 3, rim);
  box(x + 2, y + 2, 3, 1, rim);
  box(x + 2, y + 3, 1, 2, rim);
}
function ancestorCell(x, y, { ember, ash }) {
  bead(x, y, size, size, ember);
  box(x + 1, y + 1, size - 2, size - 2, ash);
}
export function lifePainting(x, y) {
  const place = (cells, draw) => {
    for (const [column, row, genes] of cells)
      draw(x + 3 + column * pitch, y + 3 + row * pitch, genes);
  };
  box(x, y, 35, 34, night);
  place(unborn, (u, v) => bead(u, v, size, size, vacant));
  place(ancestors, ancestorCell);
  place(living, livingCell);
}
