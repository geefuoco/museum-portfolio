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
  const centre = { x: -0.5, y: -8 };
  for (let y = -15; y <= -2; y += 1) {
    for (let x = -18; x <= 17; x += 1) {
      const nx = (x + 0.5 - centre.x) / 17.5;
      const ny = (y + 0.5 - centre.y) / 6.8;
      if (nx ** 4 + ny ** 4 > 1) {
        continue;
      }
      const front = y > -6 ? -1.5 : 0;
      paint(pillow, x, y, rounded("velvet", 1, 7, nx * 0.75, ny * 0.8 - 0.1, front));
    }
  }
  const tassel = (x: number): Cells =>
    lathe(
      x + 0.5,
      -4,
      [{ half: 1.5, bias: 1 }, { half: 1 }, { half: 1.5 }, { half: 1.5, bias: -1 }],
      "brass",
      2,
      8,
    );
  return [...outlined(pillow), ...outlined(tassel(-15)), ...outlined(tassel(14))];
}

const CROWN_POINTS: readonly { x: number; height: number; half: number }[] = [
  { x: -11, height: 7, half: 2 },
  { x: -6, height: 10, half: 2.4 },
  { x: 0, height: 13, half: 2.8 },
  { x: 6, height: 10, half: 2.4 },
  { x: 11, height: 7, half: 2 },
];

function crownBody(): Cells {
  const part = cells();
  const halfWidth = 12.5;
  const sag = (x: number): number => Math.round(2 * (1 - ((x + 0.5) / halfWidth) ** 2));
  const bandTop = -16;
  const brass = (x: number, bias: number): Material => {
    const u = (x + 0.5) / halfWidth;
    return { ramp: "brass", shade: shadeOf(1 + 7 * lit(u * 0.95, -0.2) + bias) };
  };
  for (let x = -12; x <= 12; x += 1) {
    const drop = sag(x);
    for (let row = 0; row < 6; row += 1) {
      const bias = row === 0 ? 1 : row === 1 ? 0.5 : row === 5 ? -1.5 : 0;
      paint(part, x, bandTop + row + drop, brass(x, bias));
    }
    for (let depth = 1; depth <= 4; depth += 1) {
      paint(part, x, bandTop - depth + drop, {
        ramp: "hair",
        shade: depth === 4 ? 2 : 3,
      });
    }
  }
  for (const point of CROWN_POINTS) {
    const baseY = bandTop + sag(point.x);
    for (let dy = 1; dy <= point.height; dy += 1) {
      const half = point.half * (1 - (dy - 1) / point.height);
      for (let x = Math.floor(point.x - half); x <= Math.ceil(point.x + half); x += 1) {
        if (Math.abs(x - point.x) > half) {
          continue;
        }
        const facet = x < point.x ? 1 : x > point.x ? -1 : 0.5;
        paint(part, x, baseY - dy, brass(x, facet));
      }
    }
    const tip = ellipseCells(
      { x: point.x + 0.5, y: baseY - point.height - 0.5 },
      1.6,
      1.6,
      (nx, ny) => rounded("brass", 3, 8, nx, ny),
    );
    for (const cell of tip.values()) {
      paint(part, cell.x, cell.y, cell.material);
    }
  }
  return part;
}

function gem(centre: Point, ramp: RampName): Shape[] {
  const part = ellipseCells(centre, 2.6, 3.2, (nx, ny) => rounded(ramp, 2, 8, nx, ny));
  return outlined(part, { ramp: "ink", shade: 4 });
}

function crown(): Shape[] {
  const bandMiddle = -16 + 2 + 3;
  return [
    ...cushion(),
    ...outlined(crownBody()),
    ...gem({ x: 0.5, y: bandMiddle + 0.5 }, "rose"),
    ...star(-6, -34, 2),
    ...star(7, -36, 2),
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

function boneShade(y: number, top: number, bottom: number, x: number): Material {
  const t = (y - top) / (bottom - top);
  return { ramp: "bone", shade: shadeOf(8 - 3.5 * t - (x > 12 ? 0.6 : 0)) };
}

const CRANIUM: readonly Point[] = [
  { x: -22, y: -41 },
  { x: -16, y: -47 },
  { x: -5, y: -48 },
  { x: 5, y: -46 },
  { x: 15, y: -43 },
  { x: 21, y: -40 },
  { x: 23, y: -36 },
  { x: 22, y: -32 },
  { x: 8, y: -31 },
  { x: -4, y: -30 },
  { x: -14, y: -26 },
  { x: -22, y: -29 },
  { x: -24, y: -35 },
];

const JAW: readonly Point[] = [
  { x: -21, y: -30 },
  { x: -12, y: -27 },
  { x: 1, y: -24 },
  { x: 18, y: -23 },
  { x: 18, y: -20 },
  { x: 6, y: -16 },
  { x: -9, y: -15 },
  { x: -18, y: -19 },
  { x: -22, y: -25 },
];

const MOUTH: readonly Point[] = [
  { x: -12, y: -29 },
  { x: 21, y: -32 },
  { x: 19, y: -24 },
  { x: 1, y: -25 },
];

const SKULL_HOLES: readonly { centre: Point; radiusX: number; radiusY: number }[] = [
  { centre: { x: -16.5, y: -39 }, radiusX: 3.2, radiusY: 4.6 },
  { centre: { x: -9.5, y: -39 }, radiusX: 3.4, radiusY: 5 },
  { centre: { x: 0.5, y: -38 }, radiusX: 5, radiusY: 4 },
  { centre: { x: 10.5, y: -38.5 }, radiusX: 3, radiusY: 2.4 },
  { centre: { x: 18, y: -38 }, radiusX: 1.6, radiusY: 1.2 },
];

function skull(): Shape[] {
  const cranium = polygonCells(CRANIUM, (x, y) => boneShade(y, -48, -30, x));
  const jaw = polygonCells(JAW, (x, y) => boneShade(y, -28, -15, x));
  const mouth = polygonCells(MOUTH, (_x, y) => ({ ramp: "hair", shade: y < -29 ? 2 : 4 }));
  const head = merge(jaw, mouth, cranium);
  for (const hole of SKULL_HOLES) {
    const inside = ellipseCells(hole.centre, hole.radiusX, hole.radiusY, (nx, ny) =>
      nx * nx + ny * ny > 0.55 && ny > 0.2
        ? { ramp: "bone", shade: 3 }
        : { ramp: "hair", shade: ny < -0.2 ? 2 : 4 },
    );
    for (const cell of inside.values()) {
      paint(head, cell.x, cell.y, cell.material);
    }
  }
  for (let x = -9; x <= 20; x += 3) {
    const upperEdge = Math.round(-31 + ((x + 4) / 26) * -1);
    if (has(mouth, x, upperEdge + 1)) {
      paint(head, x, upperEdge + 1, { ramp: "bone", shade: 8 });
      paint(head, x, upperEdge + 2, { ramp: "bone", shade: 6 });
    }
  }
  for (let x = -6; x <= 17; x += 3) {
    for (let y = -30; y <= -22; y += 1) {
      if (has(mouth, x, y) && has(jaw, x, y + 1) && !has(mouth, x, y + 1)) {
        paint(head, x, y, { ramp: "bone", shade: 7 });
        paint(head, x, y - 1, { ramp: "bone", shade: 8 });
      }
    }
  }
  const rod = lathe(
    -2.5,
    -16,
    Array.from({ length: 14 }, () => ({ half: 1.5 })),
    "stone",
    2,
    6,
  );
  return [...contactShadow(9), ...outlined(rod), ...outlined(head)];
}

function ring(
  centre: Point,
  radiusX: number,
  radiusY: number,
  tilt: number,
  thickness: number,
  keep: (nx: number, ny: number) => boolean,
  dim: number,
): Cells {
  const part = cells();
  const angle = (tilt * Math.PI) / 180;
  const reach = Math.max(radiusX, radiusY) + 1;
  for (let y = Math.floor(centre.y - reach); y <= Math.ceil(centre.y + reach); y += 1) {
    for (let x = Math.floor(centre.x - reach); x <= Math.ceil(centre.x + reach); x += 1) {
      const dx = x + 0.5 - centre.x;
      const dy = y + 0.5 - centre.y;
      const rx = dx * Math.cos(angle) + dy * Math.sin(angle);
      const ry = -dx * Math.sin(angle) + dy * Math.cos(angle);
      const nx = rx / radiusX;
      const ny = ry / radiusY;
      const distance = Math.hypot(nx, ny);
      const inner = 1 - thickness / Math.min(radiusX, radiusY);
      if (distance > 1 || distance < Math.max(0, inner) || !keep(nx, ny)) {
        continue;
      }
      const sx = dx / Math.max(radiusX, radiusY);
      const sy = dy / Math.max(radiusX, radiusY);
      paint(part, x, y, {
        ramp: "brass",
        shade: shadeOf(2 + 6 * lit(sx * 0.85, sy * 0.85) - dim),
      });
    }
  }
  return part;
}

function armillary(): Shape[] {
  const centre = { x: 0.5, y: -27.5 };
  const back = (_nx: number, ny: number): boolean => ny < 0;
  const front = (_nx: number, ny: number): boolean => ny >= 0;
  const all = (): boolean => true;
  const pointer = cells();
  for (let step = -17; step <= 15; step += 1) {
    const x = Math.round(centre.x + step * 0.62);
    const y = Math.round(centre.y - step * 0.78);
    paint(pointer, x, y, { ramp: "brass", shade: shadeOf(6 - (step > 0 ? 1 : 0)) });
  }
  const arrow = polygonCells(
    [
      { x: 9, y: -40.5 },
      { x: 14, y: -45 },
      { x: 12.5, y: -38 },
    ],
    () => ({ ramp: "brass", shade: 7 }),
  );
  const stem = lathe(
    0.5,
    -12,
    [
      { half: 1.5 },
      { half: 2.5, bias: 0.5 },
      { half: 2.5, bias: -0.5 },
      { half: 1.5 },
      { half: 1.5 },
      { half: 1.5 },
      { half: 2.5 },
    ],
    "brass",
    2,
    8,
  );
  const base = lathe(
    0.5,
    -5,
    [
      { half: 3.5, bias: 1 },
      { half: 5.5, bias: 0.5 },
      { half: 8, bias: 0 },
      { half: 8, bias: -1.5 },
    ],
    "brass",
    2,
    8,
  );
  return [
    ...contactShadow(10),
    ...outlined(merge(stem, base)),
    ...outlined(ring(centre, 17, 5.5, 0, 2, back, 1.5)),
    ...outlined(ring(centre, 14, 5, -35, 2.2, back, 1.5)),
    ...outlined(ring(centre, 14, 15, 0, 2.4, all, 0)),
    ...outlined(merge(pointer, arrow)),
    ...outlined(ellipseCells(centre, 3.6, 3.6, (nx, ny) => rounded("brass", 3, 8, nx, ny))),
    ...outlined(ring(centre, 14, 5, -35, 2.2, front, 0)),
    ...outlined(ring(centre, 17, 5.5, 0, 2, front, 0)),
  ];
}

const AMPHORA_PROFILE: readonly LatheRow[] = [
  { half: 7, bias: 1 },
  { half: 7, bias: -0.5 },
  { half: 5, bias: -1 },
  { half: 4.5 },
  { half: 4.5 },
  { half: 4.5 },
  { half: 5 },
  { half: 6.5, bias: 0.5 },
  { half: 8.5, bias: 0.5 },
  { half: 10, bias: 0.5 },
  { half: 11, bias: 0.3 },
  { half: 11.5 },
  { half: 12 },
  { half: 12 },
  { half: 12 },
  { half: 12 },
  { half: 12 },
  { half: 11.5 },
  { half: 11.5 },
  { half: 11 },
  { half: 10.5, bias: -0.3 },
  { half: 9.5, bias: -0.5 },
  { half: 8.5, bias: -0.5 },
  { half: 7.5, bias: -0.8 },
  { half: 6.5, bias: -1 },
  { half: 5.5, bias: -1 },
  { half: 4.5, bias: -1 },
  { half: 4, bias: -1 },
  { half: 4, bias: -0.5 },
  { half: 5, bias: 0 },
  { half: 6, bias: -0.5 },
  { half: 6, bias: -1.5 },
];

const BAND_ROWS = { top: 13, bottom: 19 } as const;

const MOTIF = [" xxx   ", "x   x  ", "x   x  ", "x   x  ", " xxx   "];

function amphoraBody(): Cells {
  const top = -AMPHORA_PROFILE.length - 1;
  const centreX = 0.5;
  const body = lathe(centreX, top, AMPHORA_PROFILE, "terracotta", 2, 8);
  for (const cell of body.values()) {
    const row = cell.y - top;
    const darken = (amount: number): void => {
      cell.material = { ramp: "terracotta", shade: shadeOf(cell.material.shade - amount) };
    };
    if (row === 0 && Math.abs(cell.x + 0.5 - centreX) < 5) {
      cell.material = { ramp: "terracotta", shade: 1 };
    }
    if (row === BAND_ROWS.top || row === BAND_ROWS.bottom) {
      darken(3);
    }
    if (row > BAND_ROWS.top && row < BAND_ROWS.bottom) {
      const motifRow = MOTIF[row - BAND_ROWS.top - 1] ?? "";
      if (motifRow.charAt((cell.x + 31) % 7) === "x") {
        darken(3);
      }
    }
  }
  return body;
}

function handle(side: number): Cells {
  const part = cells();
  for (let step = 0; step <= 24; step += 1) {
    const angle = (step / 24) * Math.PI;
    const x = Math.round(0.5 + side * (5 + 6 * Math.sin(angle)));
    const y = Math.round(-27 - 3.5 * Math.cos(angle) - (step < 12 ? 1 : 0));
    const shade = side < 0 ? 6 : 3;
    paint(part, x, y, { ramp: "terracotta", shade: shadeOf(shade) });
    paint(part, x + side, y, { ramp: "terracotta", shade: shadeOf(shade - 1) });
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
