import type { Point } from "./geometry";
import type { Material, RampName } from "./palette";
import type { Shape } from "./raster";
import {
  cells,
  ellipseCells,
  has,
  lathe,
  lit,
  merge,
  outlined,
  paint,
  polygonCells,
  rounded,
  shadeOf,
  star,
  type Cells,
  type LatheRow,
} from "./sculpt";

export const CURIOSITY_KINDS = ["crown", "crystal", "skull", "armillary", "amphora"] as const;

export type CuriosityKind = (typeof CURIOSITY_KINDS)[number];

export function isCuriosityKind(name: string): name is CuriosityKind {
  return (CURIOSITY_KINDS as readonly string[]).includes(name);
}

function contactShadow(radiusX: number): Shape[] {
  return [
    ...[
      ...ellipseCells({ x: 0, y: -1.5 }, radiusX, 2.5, () => ({ ramp: "wood", shade: 5 })).values(),
    ].map(({ x, y, material }) => ({ kind: "pixel" as const, x, y, material })),
  ];
}

function only(part: Cells, keep: (x: number, y: number) => boolean): Cells {
  const kept = cells();
  for (const cell of part.values()) {
    if (keep(cell.x, cell.y)) {
      paint(kept, cell.x, cell.y, cell.material);
    }
  }
  return kept;
}

function cushion(): Shape[] {
  const pillow = cells();
  const centre = { x: 0, y: -10 };
  for (let y = -19; y <= -2; y += 1) {
    for (let x = -18; x <= 17; x += 1) {
      const nx = (x + 0.5 - centre.x) / 17.5;
      const ny = (y + 0.5 - centre.y) / 8.6;
      if (nx ** 4 + ny ** 4 > 1) {
        continue;
      }
      const light = lit(nx * 0.6, Math.min(0, ny) * 0.7);
      const top = ny < 0.25;
      const shade = top ? (light > 0.82 ? 7 : light > 0.62 ? 6 : 5) : ny > 0.75 ? 2 : 3;
      paint(pillow, x, y, { ramp: "velvet", shade });
    }
  }
  const tassel = (x: number): Cells =>
    lathe(
      x + 0.5,
      -5,
      [{ half: 1.5, bias: 1 }, { half: 1.5 }, { half: 2 }, { half: 2, bias: -1 }],
      "brass",
      3,
      8,
    );
  return [...outlined(pillow), ...outlined(tassel(-16)), ...outlined(tassel(15))];
}

const CROWN_HALF = 12;
const FRONT_EDGE: readonly Point[] = [
  { x: -12, y: 16 },
  { x: -6, y: 7 },
  { x: 0, y: 13.5 },
  { x: 6, y: 7 },
  { x: 12, y: 16 },
];
const BACK_EDGE: readonly Point[] = [
  { x: -12, y: 16 },
  { x: -9, y: 14 },
  { x: -5.5, y: 18.5 },
  { x: -2.5, y: 15.5 },
  { x: 0, y: 21 },
  { x: 2.5, y: 15.5 },
  { x: 5.5, y: 18.5 },
  { x: 9, y: 14 },
  { x: 12, y: 16 },
];

function profile(edge: readonly Point[], x: number): number {
  for (let index = 1; index < edge.length; index += 1) {
    const a = edge[index - 1];
    const b = edge[index];
    if (a && b && x <= b.x) {
      return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
    }
  }
  return edge[edge.length - 1]?.y ?? 0;
}

function gold(light: number): Material {
  const shade =
    light > 0.92
      ? 7
      : light > 0.72
        ? 6
        : light > 0.45
          ? 5
          : light > 0.25
            ? 4
            : light > 0.12
              ? 3
              : 2;
  return { ramp: "brass", shade: shade as Material["shade"] };
}

function crownBottom(x: number): number {
  return -10 + Math.round(1 - (x / CROWN_HALF) ** 2);
}

function crownTips(edge: readonly Point[], peaks: readonly number[]): Cells {
  const part = cells();
  for (const index of peaks) {
    const peak = edge[index];
    if (!peak) {
      continue;
    }
    const centre = { x: peak.x + 0.5, y: crownBottom(peak.x) - peak.y - 0.5 };
    const tip = ellipseCells(centre, 1.5, 1.5, (nx, ny) => gold(lit(nx, ny) + 0.15));
    for (const cell of tip.values()) {
      paint(part, cell.x, cell.y, cell.material);
    }
  }
  return part;
}

function crownBack(): Cells {
  const part = cells();
  for (let x = -CROWN_HALF; x <= CROWN_HALF; x += 1) {
    const bottom = crownBottom(x);
    const backTop = bottom - Math.round(profile(BACK_EDGE, x));
    const frontTop = bottom - Math.round(profile(FRONT_EDGE, x));
    for (let y = backTop; y < frontTop; y += 1) {
      const band = y - backTop;
      paint(
        part,
        x,
        y,
        band < 1 ? gold(0.4) : { ramp: "hair", shade: band === 1 ? 2 : y > frontTop - 3 ? 3 : 4 },
      );
    }
  }
  return merge(part, crownTips(BACK_EDGE, [2, 4, 6]));
}

function crownFront(): Cells {
  const part = cells();
  for (let x = -CROWN_HALF; x <= CROWN_HALF; x += 1) {
    const u = x / (CROWN_HALF + 0.5);
    const bottom = crownBottom(x);
    const top = bottom - Math.round(profile(FRONT_EDGE, x));
    for (let y = top; y <= bottom; y += 1) {
      const fromBottom = bottom - y;
      const rim = y === top ? 0.25 : fromBottom === 0 ? -0.3 : fromBottom === 1 ? 0.2 : 0;
      paint(part, x, y, gold(lit(u * 0.95, -0.1) + rim));
    }
  }
  for (const side of [-8, 7]) {
    const y = crownBottom(side) - 6;
    for (const [dx, dy, shade] of [
      [0, 0, 4],
      [1, 0, 2],
      [0, 1, 2],
      [1, 1, 1],
    ] as const) {
      paint(part, side + dx, y + dy, { ramp: "rose", shade });
    }
  }
  return merge(part, crownTips(FRONT_EDGE, [0, 2, 4]));
}

function gem(centre: Point, ramp: RampName): Shape[] {
  const part = ellipseCells(centre, 2, 3, (nx, ny) => rounded(ramp, 3, 8, nx, ny));
  return outlined(part, { ramp: "velvet", shade: 1 });
}

function crown(): Shape[] {
  return [
    ...cushion(),
    ...outlined(crownBack()),
    ...outlined(crownFront()),
    ...gem({ x: 0.5, y: crownBottom(0) - 5.5 }, "rose"),
    ...star(-8, -34, 2),
    ...star(9, -36, 2),
  ];
}

interface Prism {
  base: Point;
  lean: number;
  length: number;
  half: number;
  tip: number;
  tint: number;
}

const CRYSTALS: readonly Prism[] = [
  { base: { x: -3, y: -6 }, lean: -14, length: 24, half: 3.5, tip: 5, tint: -1.5 },
  { base: { x: 0.5, y: -5 }, lean: 0, length: 41, half: 6.5, tip: 9, tint: 0 },
  { base: { x: -5, y: -4 }, lean: -24, length: 28, half: 5, tip: 7, tint: -0.5 },
  { base: { x: 6, y: -4 }, lean: 22, length: 29, half: 5, tip: 7, tint: -1 },
  { base: { x: -9, y: -2 }, lean: -50, length: 9, half: 3, tip: 4, tint: 0 },
  { base: { x: 10, y: -2 }, lean: 48, length: 9, half: 3, tip: 4, tint: -1 },
  { base: { x: -5, y: -1 }, lean: -18, length: 10, half: 3, tip: 3, tint: 0.5 },
  { base: { x: 5, y: -1 }, lean: 14, length: 11, half: 3, tip: 3, tint: 0 },
];

function prism(shape: Prism): Shape[] {
  const angle = (shape.lean * Math.PI) / 180;
  const along = { x: Math.sin(angle), y: -Math.cos(angle) };
  const across = { x: Math.cos(angle), y: Math.sin(angle) };
  const at = (a: number, s: number): Point => ({
    x: shape.base.x + along.x * a + across.x * s,
    y: shape.base.y + along.y * a + across.y * s,
  });
  const shoulder = shape.length - shape.tip;
  const outlinePoints = [
    at(-3, -shape.half),
    at(-3, shape.half),
    at(shoulder, shape.half),
    at(shape.length, 0),
    at(shoulder, -shape.half),
  ];
  const part = polygonCells(outlinePoints, (x, y) => {
    const dx = x + 0.5 - shape.base.x;
    const dy = y + 0.5 - shape.base.y;
    const s = (dx * across.x + dy * across.y) / shape.half;
    const a = dx * along.x + dy * along.y;
    const inTip = a > shoulder;
    const facet = s < -0.38 ? 7 : s < 0.3 ? 5 : 3;
    const tipFacet = s < 0 ? 8 : 4;
    const streak = !inTip && Math.abs(s + 0.6) < 0.12 && a > shape.length * 0.25 ? 1 : 0;
    const foot = a < shape.length * 0.18 ? -1.5 : 0;
    const shade = (inTip ? tipFacet : facet) + streak + foot + shape.tint;
    return { ramp: "amethyst", shade: shadeOf(shade) };
  });
  return outlined(
    only(part, (_x, y) => y <= -2),
    { ramp: "amethyst", shade: 0 },
  );
}

function crystal(): Shape[] {
  return [
    ...CRYSTALS.flatMap(prism),
    ...star(-17, -36, 2),
    ...star(15, -42, 2),
    ...star(17, -24, 1),
  ];
}

function boneShade(y: number, top: number, bottom: number): Material {
  const t = (y - top) / (bottom - top);
  return { ramp: "bone", shade: t < 0.2 ? 8 : t < 0.65 ? 7 : t < 0.85 ? 6 : 5 };
}

const SKULL_LIFT = 3;

const CRANIUM: readonly Point[] = [
  { x: -21, y: -40 },
  { x: -14, y: -46 },
  { x: -8, y: -45 },
  { x: -5, y: -44 },
  { x: -3, y: -46 },
  { x: 2, y: -43 },
  { x: 10, y: -39 },
  { x: 17, y: -35 },
  { x: 22, y: -30 },
  { x: 21, y: -24 },
  { x: -4, y: -25 },
  { x: -18, y: -25 },
  { x: -22, y: -29 },
  { x: -22, y: -37 },
];

const JAW: readonly Point[] = [
  { x: -21, y: -26 },
  { x: -7, y: -23 },
  { x: 14, y: -13 },
  { x: 14, y: -8 },
  { x: 8, y: -5 },
  { x: -5, y: -10 },
  { x: -17, y: -17 },
  { x: -22, y: -23 },
];

const MOUTH: readonly Point[] = [
  { x: -20, y: -26 },
  { x: 21, y: -25 },
  { x: 14, y: -12.5 },
  { x: 5, y: -14.5 },
  { x: 0, y: -16.5 },
  { x: -8, y: -20.5 },
  { x: -17, y: -24.5 },
];

const SKULL_HOLES: readonly (readonly Point[])[] = [
  [
    { x: -17, y: -40 },
    { x: -14, y: -40 },
    { x: -12, y: -37 },
    { x: -12, y: -33 },
    { x: -14, y: -30 },
    { x: -17, y: -31 },
    { x: -18.5, y: -35 },
  ],
  [
    { x: -9, y: -41 },
    { x: -6, y: -41 },
    { x: -3.5, y: -37 },
    { x: -4, y: -32 },
    { x: -6, y: -29 },
    { x: -9, y: -30 },
    { x: -10.5, y: -35 },
  ],
  [
    { x: -1, y: -37 },
    { x: 3, y: -36 },
    { x: 7, y: -31 },
    { x: 5, y: -28 },
    { x: -1, y: -30 },
  ],
  [
    { x: 8, y: -32 },
    { x: 10, y: -32 },
    { x: 10, y: -28 },
    { x: 8, y: -29 },
  ],
  [
    { x: 13, y: -33 },
    { x: 16, y: -32 },
    { x: 18, y: -29 },
    { x: 15, y: -28 },
  ],
];

function skull(): Shape[] {
  const cranium = polygonCells(CRANIUM, (_x, y) => boneShade(y, -46, -25));
  const jaw = polygonCells(JAW, (_x, y) => boneShade(y, -24, -5));
  const mouth = polygonCells(MOUTH, (_x, y) => ({ ramp: "hair", shade: y < -22 ? 1 : 3 }));
  const head = merge(jaw, mouth, cranium);
  for (const hole of SKULL_HOLES) {
    const top = Math.min(...hole.map((point) => point.y));
    for (const cell of polygonCells(hole, (_x, y) => ({
      ramp: "hair",
      shade: y < top + 2 ? 1 : 3,
    })).values()) {
      paint(head, cell.x, cell.y, cell.material);
    }
  }
  for (let x = -2; x <= 18; x += 3) {
    paint(head, x, -24, { ramp: "bone", shade: 8 });
    paint(head, x + 1, -24, { ramp: "bone", shade: 7 });
    paint(head, x, -23, { ramp: "bone", shade: 7 });
    paint(head, x + 1, -23, { ramp: "bone", shade: 6 });
    paint(head, x, -22, { ramp: "bone", shade: 6 });
  }
  for (let x = -4; x <= 12; x += 3) {
    for (let y = -24; y <= -11; y += 1) {
      if (has(mouth, x, y) && has(jaw, x, y + 1) && !has(mouth, x, y + 1)) {
        paint(head, x, y, { ramp: "bone", shade: 8 });
        paint(head, x + 1, y, { ramp: "bone", shade: 7 });
        paint(head, x, y - 1, { ramp: "bone", shade: 8 });
        paint(head, x + 1, y - 1, { ramp: "bone", shade: 7 });
        paint(head, x, y - 2, { ramp: "bone", shade: 8 });
      }
    }
  }
  const rod = lathe(
    -7.5,
    -10,
    Array.from({ length: 10 + SKULL_LIFT }, () => ({ half: 1.5 })),
    "stone",
    2,
    6,
  );
  const lifted = [...outlined(rod), ...outlined(head)].map((shape) =>
    shape.kind === "pixel" ? { ...shape, y: shape.y - SKULL_LIFT } : shape,
  );
  return [...contactShadow(9), ...lifted];
}

interface Hoop {
  radiusX: number;
  radiusY: number;
  tilt: number;
  thickness: number;
  dim: number;
}

function ring(centre: Point, hoop: Hoop, keep: (nx: number, ny: number) => boolean): Cells {
  const part = cells();
  const angle = (hoop.tilt * Math.PI) / 180;
  const reach = Math.max(hoop.radiusX, hoop.radiusY) + 1;
  for (let y = Math.floor(centre.y - reach); y <= Math.ceil(centre.y + reach); y += 1) {
    for (let x = Math.floor(centre.x - reach); x <= Math.ceil(centre.x + reach); x += 1) {
      const dx = x + 0.5 - centre.x;
      const dy = y + 0.5 - centre.y;
      const nx = (dx * Math.cos(angle) + dy * Math.sin(angle)) / hoop.radiusX;
      const ny = (-dx * Math.sin(angle) + dy * Math.cos(angle)) / hoop.radiusY;
      const distance = Math.hypot(nx, ny);
      const slope = Math.hypot(nx / hoop.radiusX, ny / hoop.radiusY) / Math.max(distance, 0.001);
      const inside = (1 - distance) / slope;
      if (distance > 1 || inside >= hoop.thickness || !keep(nx, ny)) {
        continue;
      }
      const edge = inside < 0.8 ? 0.15 : inside > hoop.thickness - 0.8 ? -0.2 : 0;
      const sx = dx / reach;
      const sy = dy / reach;
      paint(part, x, y, gold(lit(sx * 0.9, sy * 0.9) + edge - hoop.dim));
    }
  }
  return part;
}

const SPHERE_CENTRE: Point = { x: 0.5, y: -29.5 };
const MERIDIAN: Hoop = { radiusX: 15.5, radiusY: 16.5, tilt: 0, thickness: 2.6, dim: 0 };
const HORIZON: Hoop = { radiusX: 18.5, radiusY: 4.5, tilt: 0, thickness: 3, dim: -0.1 };
const HORIZON_CENTRE: Point = { x: SPHERE_CENTRE.x, y: SPHERE_CENTRE.y + 1.5 };
const ECLIPTICS: readonly Hoop[] = [
  { radiusX: 15, radiusY: 3.5, tilt: -45, thickness: 1.4, dim: 0.2 },
  { radiusX: 15, radiusY: 3.5, tilt: 45, thickness: 1.4, dim: 0.3 },
];
const INNER_OUTLINE: Material = { ramp: "brass", shade: 1 };

function armillary(): Shape[] {
  const back = (_nx: number, ny: number): boolean => ny < 0;
  const front = (_nx: number, ny: number): boolean => ny >= 0;
  const all = (): boolean => true;
  const pointer = cells();
  for (let step = -19; step <= 15; step += 1) {
    const x = Math.round(SPHERE_CENTRE.x + step * 0.6);
    const y = Math.round(SPHERE_CENTRE.y - step * 0.8);
    paint(pointer, x, y, gold(step > 0 ? 0.6 : 0.4));
  }
  const arrow = polygonCells(
    [
      { x: 10, y: -44 },
      { x: 14, y: -48.5 },
      { x: 15.5, y: -43.5 },
      { x: 12, y: -41 },
    ],
    (x) => gold(x < 13 ? 0.8 : 0.5),
  );
  const stand = lathe(
    0.5,
    -13,
    [
      { half: 2, bias: -1 },
      { half: 2 },
      { half: 2 },
      { half: 2 },
      { half: 3, bias: 0.5 },
      { half: 6, bias: 1.5 },
      { half: 7.5, bias: 1.5 },
      { half: 8, bias: 1 },
      { half: 8, bias: -1 },
      { half: 7.5, bias: -1.5 },
      { half: 6, bias: -2 },
    ],
    "brass",
    2,
    7,
  );
  return [
    ...contactShadow(10),
    ...outlined(stand),
    ...outlined(ring(HORIZON_CENTRE, HORIZON, back)),
    ...ECLIPTICS.flatMap((hoop) => outlined(ring(SPHERE_CENTRE, hoop, all), INNER_OUTLINE)),
    ...outlined(merge(pointer, arrow)),
    ...outlined(ring(SPHERE_CENTRE, MERIDIAN, all)),
    ...outlined(ellipseCells(SPHERE_CENTRE, 3.4, 3.4, (nx, ny) => gold(lit(nx, ny) + 0.1))),
    ...outlined(ring(HORIZON_CENTRE, HORIZON, front)),
  ];
}

const AMPHORA_HALVES: readonly number[] = [
  7, 8, 8, 8, 8, 7.5, 5.5, 4.5, 4.5, 4.5, 5.5, 7.5, 9, 10, 10.8, 11.3, 11.7, 11.7, 11.7, 11.7, 11.7,
  11.7, 11.7, 11.6, 11.3, 10.8, 10, 9, 7.6, 6, 4.8, 4.5, 4.5, 5.5, 6.8, 7.2, 7.2, 6.5,
];

const AMPHORA_TOP = -AMPHORA_HALVES.length - 1;
const BAND_ROWS = { top: 15, bottom: 21 } as const;
const RIDGE_ROWS: readonly number[] = [6, 10, 32];
const MOTIF = [" xxx   ", "x   x  ", "x   x  ", "x   x  ", " xxx   "];

function amphoraBody(): Cells {
  const centreX = 0.5;
  const rows: LatheRow[] = AMPHORA_HALVES.map((half, row) => ({
    half,
    bias: row === 0 || row === 11 || row === 33 ? 1 : row > 24 ? -0.7 : 0,
  }));
  const body = lathe(centreX, AMPHORA_TOP, rows, "terracotta", 2, 7);
  for (const cell of body.values()) {
    const row = cell.y - AMPHORA_TOP;
    const darken = (amount: number): void => {
      cell.material = { ramp: "terracotta", shade: shadeOf(cell.material.shade - amount) };
    };
    const mouth = ((cell.x + 0.5 - centreX) / 6.2) ** 2 + ((row - 2.5) / 1.9) ** 2;
    if (mouth < 1) {
      cell.material = { ramp: "terracotta", shade: row < 3 ? 0 : 1 };
    }
    if (RIDGE_ROWS.includes(row)) {
      darken(2);
    }
    if (row === BAND_ROWS.top || row === BAND_ROWS.bottom) {
      darken(4);
    }
    if (row > BAND_ROWS.top && row < BAND_ROWS.bottom) {
      const motifRow = MOTIF[row - BAND_ROWS.top - 1] ?? "";
      if (motifRow.charAt((cell.x + 31) % 7) === "x") {
        darken(4);
      }
    }
  }
  return body;
}

const HANDLE_PATH: readonly Point[] = [
  { x: 5, y: 6.5 },
  { x: 9, y: 6 },
  { x: 12.5, y: 7 },
  { x: 14.5, y: 9.5 },
  { x: 14.5, y: 11.5 },
  { x: 12.5, y: 14 },
  { x: 10.5, y: 15 },
];

function handle(side: number): Cells {
  const part = cells();
  for (let index = 1; index < HANDLE_PATH.length; index += 1) {
    const a = HANDLE_PATH[index - 1];
    const b = HANDLE_PATH[index];
    if (!a || !b) {
      continue;
    }
    for (let t = 0; t <= 1; t += 0.1) {
      const x = Math.round(side * (a.x + (b.x - a.x) * t));
      const y = Math.round(AMPHORA_TOP + a.y + (b.y - a.y) * t);
      const shade = side < 0 ? 6 : 3;
      paint(part, x, y, { ramp: "terracotta", shade });
      paint(part, x + side, y, { ramp: "terracotta", shade: shadeOf(shade - 1) });
    }
  }
  return part;
}

function amphora(): Shape[] {
  return [
    ...contactShadow(9),
    ...outlined(handle(-1)),
    ...outlined(handle(1)),
    ...outlined(amphoraBody()),
  ];
}

const DRAWINGS: Readonly<Record<CuriosityKind, () => Shape[]>> = {
  crown,
  crystal,
  skull,
  armillary,
  amphora,
};

export function curiosityShapes(kind: CuriosityKind): Shape[] {
  return DRAWINGS[kind]();
}
