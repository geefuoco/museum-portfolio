import { dot } from "./pixels.mjs";

const green = {
  ink: 0x26361a,
  low: 0x47682c,
  mid: 0x5f8437,
  high: 0x82a548,
  vein: 0xb9c878,
  dimVein: 0x7c9b4c,
};
const cap = [0x3a1e11, 0x5b341c, 0x7d4d28, 0xa16a3a];
const nut = [0x8b5428, 0xb6793c, 0xd49a52, 0xf0c884];
const twig = 0x4a2a17;

const lobes = [
  { from: 0.24, to: 0.31, out: 0.155, r: 0.06 },
  { from: 0.42, to: 0.545, out: 0.245, r: 0.078 },
  { from: 0.65, to: 0.785, out: 0.225, r: 0.078 },
];
const limbs = [
  [0.1, 0, 0.03, 0.42, 0, 0.115],
  [0.42, 0, 0.115, 0.8, 0, 0.125],
  [0.8, 0, 0.115, 0.92, 0, 0.085],
  ...lobes.flatMap(({ from, to, out, r }) =>
    [-1, 1].map((side) => [from, 0, 0.05, to, side * out, r]),
  ),
];
function onLimb(along, across, [a, s, r, b, t, q]) {
  const u = b - a,
    v = t - s;
  const k = Math.max(0, Math.min(1, ((along - a) * u + (across - s) * v) / (u * u + v * v)));
  return Math.hypot(along - a - k * u, across - s - k * v) < r + k * (q - r);
}

const sides = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const samples = [-0.375, -0.125, 0.125, 0.375];
function cellSet() {
  const cells = new Map();
  const key = (x, y) => `${x},${y}`;
  return {
    add: (x, y, value) => cells.set(key(x, y), [x, y, value]),
    has: (x, y) => cells.has(key(x, y)),
    drop: (x, y) => cells.delete(key(x, y)),
    list: () => [...cells.values()],
  };
}
function outline(cells, color) {
  for (const [x, y] of cells.list())
    for (const [u, v] of sides) if (!cells.has(x + u, y + v)) dot(x + u, y + v, color);
}
function trimNubs(cells) {
  for (let pass = 0; pass < 3; pass++)
    for (const [x, y] of cells.list())
      if (sides.filter(([u, v]) => cells.has(x + u, y + v)).length < 2) cells.drop(x, y);
}

export function leaf(x, y, angle, length, sideVeins = true) {
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  const place = (px, py) => [
    ((px - x) * sin - (py - y) * cos) / length,
    ((px - x) * cos + (py - y) * sin) / length,
  ];
  const at = (along, across) => [
    x + (along * sin + across * cos) * length,
    y + (across * sin - along * cos) * length,
  ];
  const covers = (px, py) => {
    const [along, across] = place(px, py);
    return limbs.some((limb) => onLimb(along, across, limb));
  };
  const cells = cellSet();
  const reach = Math.ceil(length * 1.1) + 2;
  for (let j = y - reach; j <= y + reach; j++)
    for (let i = x - reach; i <= x + reach; i++) {
      const hits = samples.flatMap((v) => samples.filter((u) => covers(i + u, j + v)));
      if (hits.length >= 8) cells.add(i, j);
    }
  trimNubs(cells);
  outline(cells, green.ink);
  for (const [i, j] of cells.list()) {
    const upper = !cells.has(i, j - 1) || !cells.has(i - 1, j);
    const lower = !cells.has(i, j + 1) || !cells.has(i + 1, j);
    const lit = place(i, j)[1] < 0;
    if (lit) dot(i, j, upper ? green.high : green.mid);
    else dot(i, j, upper && !lower ? green.mid : green.low);
  }
  const vein = (from, to, color) => {
    const [a, b] = at(...from),
      [c, d] = at(...to);
    const steps = Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b)));
    for (let k = 0; k <= steps; k++) {
      const i = Math.round(a + ((c - a) * k) / steps),
        j = Math.round(b + ((d - b) * k) / steps);
      if (cells.has(i, j)) dot(i, j, color);
    }
  };
  if (sideVeins)
    for (const { from, to, out } of lobes) {
      vein([from, 0], [to, -0.95 * out], green.vein);
      vein([from, 0], [to, 0.95 * out], green.dimVein);
    }
  vein([0, 0], [8 / 9, 0], green.vein);
  for (let k = 0; k <= length * 0.16; k++) {
    const [i, j] = at(k / length, 0).map(Math.round);
    if (!cells.has(i, j)) dot(i, j, twig);
  }
}

export function acorn(cx, rim, half) {
  const capHalf = half + 1.6,
    capHeight = half * 0.95,
    nutHeight = half * 1.85;
  const cells = cellSet();
  for (let y = 1 - Math.ceil(capHeight); y <= 0; y++)
    for (let x = -Math.floor(capHalf); x <= capHalf; x++) {
      if ((x / capHalf) ** 2 + (y / capHeight) ** 2 > 1) continue;
      const weave = (x + y) & 1;
      const turn = x / (half + 1.4);
      const level = turn < -0.35 ? 2 + weave : turn > 0.45 ? 1 : 1 + weave;
      cells.add(cx + x, rim + y, cap[y === 0 ? 1 : level]);
    }
  for (let y = 1; y <= nutHeight; y++) {
    const down = y / nutHeight;
    const wide = half * Math.sqrt(1 - Math.max(0, (down - 0.15) / 0.85) ** 2.3);
    for (let x = -Math.floor(wide); x <= wide; x++) {
      const turn = wide > 0 ? x / wide + down * 0.2 : 0;
      const gleam = ((x / half + 0.42) / 0.2) ** 2 + ((down - 0.36) / 0.24) ** 2 < 1;
      const level = gleam ? 3 : y === 1 ? 1 : turn < 0.3 ? 2 : turn < 0.72 ? 1 : 0;
      cells.add(cx + x, rim + y, nut[level]);
    }
  }
  cells.add(cx, rim + Math.round(nutHeight), nut[1]);
  outline(cells, cap[0]);
  for (const [x, y, color] of cells.list()) dot(x, y, color);
  for (let k = 0; k < Math.max(2, half / 2); k++) dot(cx, rim + Math.round(-capHeight - k), cap[0]);
}
