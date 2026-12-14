import type { Material, Shade } from "./palette";
import { offsetShape, type Shape } from "./raster";

export type Lineage = "teal" | "rose" | "glow";

export interface LifeWorld {
  readonly columns: number;
  readonly rows: number;
  readonly cells: readonly (Lineage | null)[];
}

export function lifeWorld(rows: readonly string[]): LifeWorld {
  const lineages: Record<string, Lineage> = { t: "teal", r: "rose", g: "glow" };
  const columns = Math.max(...rows.map((row) => row.length));
  const cells: (Lineage | null)[] = [];
  for (const row of rows) {
    for (let x = 0; x < columns; x += 1) {
      cells.push(lineages[row.charAt(x)] ?? null);
    }
  }
  return { columns, rows: rows.length, cells };
}

export function lifeRows(world: LifeWorld): string[] {
  const letters: Record<Lineage, string> = { teal: "t", rose: "r", glow: "g" };
  const rows: string[] = [];
  for (let y = 0; y < world.rows; y += 1) {
    let row = "";
    for (let x = 0; x < world.columns; x += 1) {
      const cell = world.cells[y * world.columns + x];
      row += cell ? letters[cell] : ".";
    }
    rows.push(row);
  }
  return rows;
}

function cellAt(world: LifeWorld, x: number, y: number): Lineage | null {
  const wrappedX = (x + world.columns) % world.columns;
  const wrappedY = (y + world.rows) % world.rows;
  return world.cells[wrappedY * world.columns + wrappedX] ?? null;
}

function majority(parents: readonly Lineage[]): Lineage {
  const counts = new Map<Lineage, number>();
  for (const parent of parents) {
    counts.set(parent, (counts.get(parent) ?? 0) + 1);
  }
  let best = parents[0] ?? "teal";
  for (const parent of parents) {
    if ((counts.get(parent) ?? 0) > (counts.get(best) ?? 0)) {
      best = parent;
    }
  }
  return best;
}

export function nextGeneration(world: LifeWorld): LifeWorld {
  const cells: (Lineage | null)[] = [];
  for (let y = 0; y < world.rows; y += 1) {
    for (let x = 0; x < world.columns; x += 1) {
      const neighbours: Lineage[] = [];
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const neighbour = dx === 0 && dy === 0 ? null : cellAt(world, x + dx, y + dy);
          if (neighbour) {
            neighbours.push(neighbour);
          }
        }
      }
      const self = cellAt(world, x, y);
      if (self && (neighbours.length === 2 || neighbours.length === 3)) {
        cells.push(self);
      } else if (!self && neighbours.length === 3) {
        cells.push(majority(neighbours));
      } else {
        cells.push(null);
      }
    }
  }
  return { columns: world.columns, rows: world.rows, cells };
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function soup(columns: number, rows: number, seed: number): LifeWorld {
  const random = seededRandom(seed);
  const bands: readonly Lineage[] = ["teal", "glow", "rose"];
  const cells: (Lineage | null)[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const band = bands[Math.min(bands.length - 1, Math.floor((x / columns) * bands.length))];
      cells.push(random() < 0.38 ? (band ?? "teal") : null);
    }
  }
  return { columns, rows, cells };
}

const CELL_PITCH = 3;

export function lifePainting(width: number, height: number, generations = 20, seed = 58): Shape[] {
  const columns = Math.floor(width / CELL_PITCH);
  const rows = Math.floor(height / CELL_PITCH);
  const left = Math.floor((width - columns * CELL_PITCH + 1) / 2);
  const top = Math.floor((height - rows * CELL_PITCH + 1) / 2);
  let world = soup(columns, rows, seed);
  let previous = world;
  for (let generation = 0; generation < generations; generation += 1) {
    previous = world;
    world = nextGeneration(world);
  }
  const shapes: Shape[] = [
    { kind: "rect", x: 0, y: 0, width, height, material: ink(0) },
    { kind: "rect", x: 1, y: 1, width: width - 2, height: height - 2, material: ink(3) },
  ];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const x = left + column * CELL_PITCH;
      const y = top + row * CELL_PITCH;
      const cell = world.cells[index];
      const fading = previous.cells[index];
      if (cell) {
        shapes.push(cellSquare(x, y, cell, LIVE_CELL));
      } else if (fading) {
        shapes.push(cellSquare(x, y, fading, FADING_CELL));
      } else {
        shapes.push({ kind: "rect", x, y, width: 2, height: 2, material: ink(2) });
      }
    }
  }
  return shapes;
}

interface CellTones {
  lit: Shade;
  body: Shade;
  shaded: Shade;
}

const LIVE_CELL: CellTones = { lit: 8, body: 5, shaded: 3 };
const FADING_CELL: CellTones = { lit: 2, body: 1, shaded: 0 };

function cellSquare(x: number, y: number, lineage: Lineage, tones: CellTones): Shape {
  return {
    kind: "pattern",
    x,
    y,
    rows: ["lb", "bs"],
    legend: {
      l: { ramp: lineage, shade: tones.lit },
      b: { ramp: lineage, shade: tones.body },
      s: { ramp: lineage, shade: tones.shaded },
    },
  };
}

function ink(shade: Shade): Material {
  return { ramp: "ink", shade };
}

export const POTION = [
  "....oooo....",
  "...occcko...",
  "...okkkko...",
  "....owgo....",
  "....owgo....",
  "...owlbgo...",
  "..olhbbbso..",
  ".olhhlbbbso.",
  ".olhlbbbbso.",
  ".obbbbbbsno.",
  "..osbbbsno..",
  "...oooooo...",
];

const POTION_ROLES: Readonly<Record<string, Material>> = {
  o: { ramp: "ink", shade: 0 },
  c: { ramp: "wood", shade: 6 },
  k: { ramp: "wood", shade: 4 },
  w: { ramp: "marble", shade: 8 },
  g: { ramp: "marble", shade: 5 },
  h: { ramp: "rose", shade: 8 },
  l: { ramp: "rose", shade: 6 },
  b: { ramp: "rose", shade: 4 },
  s: { ramp: "rose", shade: 2 },
  n: { ramp: "rose", shade: 1 },
};

const GUIDE: Material = { ramp: "rose", shade: 0 };

export function lessonSprite(scale: number, drawnColumns: number): Shape[] {
  const shapes: Shape[] = [];
  const guideAt = Math.floor(scale / 2);
  POTION.forEach((row, y) => {
    [...row].forEach((role, x) => {
      const target = POTION_ROLES[role];
      if (!target) {
        return;
      }
      if (x < drawnColumns || role === "o") {
        shapes.push({
          kind: "rect",
          x: x * scale,
          y: y * scale,
          width: scale,
          height: scale,
          material: target,
        });
      } else {
        shapes.push({
          kind: "pixel",
          x: x * scale + guideAt,
          y: y * scale + guideAt,
          material: GUIDE,
        });
      }
    });
  });
  return shapes;
}

function blankCanvas(width: number, height: number): Shape[] {
  return [
    { kind: "rect", x: 0, y: 0, width, height, material: { ramp: "marble", shade: 2 } },
    {
      kind: "rect",
      x: 1,
      y: 1,
      width: width - 2,
      height: height - 2,
      material: { ramp: "marble", shade: 5 },
    },
    {
      kind: "rect",
      x: 1,
      y: 1,
      width: width - 2,
      height: 1,
      material: { ramp: "marble", shade: 7 },
    },
  ];
}

const ROLE_SWATCHES: readonly Material[] = [
  { ramp: "ink", shade: 0 },
  { ramp: "rose", shade: 4 },
  { ramp: "rose", shade: 2 },
  { ramp: "rose", shade: 8 },
];

const SWATCH = 4;

export function tutorPainting(width: number, height: number): Shape[] {
  const scale = Math.max(1, Math.floor((height - 2) / POTION.length));
  const canvasSize = POTION.length * scale + 2;
  const canvasLeft = 1;
  const canvasTop = Math.floor((height - canvasSize) / 2);
  const panelLeft = canvasLeft + canvasSize + 2;
  const panelWidth = width - panelLeft - 1;
  const shapes: Shape[] = [
    { kind: "rect", x: 0, y: 0, width, height, material: { ramp: "cloth", shade: 1 } },
    {
      kind: "rect",
      x: panelLeft - 1,
      y: 0,
      width: 1,
      height,
      material: { ramp: "cloth", shade: 0 },
    },
    {
      kind: "rect",
      x: panelLeft,
      y: 1,
      width: panelWidth,
      height: 2,
      material: { ramp: "cloth", shade: 4 },
    },
    {
      kind: "rect",
      x: panelLeft + 1,
      y: 1,
      width: 1,
      height: 1,
      material: { ramp: "teal", shade: 7 },
    },
    ...blankCanvas(canvasSize, canvasSize).map((shape) =>
      offsetShape(shape, { x: canvasLeft, y: canvasTop }),
    ),
    ...lessonSprite(scale, 6).map((shape) =>
      offsetShape(shape, { x: canvasLeft + 1, y: canvasTop + 1 }),
    ),
  ];
  const labelLeft = panelLeft + SWATCH + 1;
  ROLE_SWATCHES.forEach((material, index) => {
    const y = 4 + index * (SWATCH + 1);
    shapes.push(
      {
        kind: "rect",
        x: panelLeft,
        y,
        width: SWATCH,
        height: SWATCH,
        material: { ramp: "marble", shade: 3 },
      },
      { kind: "rect", x: panelLeft + 1, y: y + 1, width: SWATCH - 2, height: SWATCH - 2, material },
      {
        kind: "rect",
        x: labelLeft,
        y: y + 1,
        width: Math.max(1, panelLeft + panelWidth - labelLeft - (index % 2)),
        height: 1,
        material: { ramp: "cloth", shade: 6 },
      },
      {
        kind: "rect",
        x: labelLeft,
        y: y + 2,
        width: Math.max(1, panelLeft + panelWidth - labelLeft - 1 - ((index + 1) % 2)),
        height: 1,
        material: { ramp: "cloth", shade: 3 },
      },
    );
  });
  const progressTop = height - 3;
  const done = Math.ceil(panelWidth / 2);
  shapes.push(
    {
      kind: "rect",
      x: panelLeft,
      y: progressTop,
      width: panelWidth,
      height: 2,
      material: { ramp: "cloth", shade: 3 },
    },
    {
      kind: "rect",
      x: panelLeft,
      y: progressTop,
      width: done,
      height: 2,
      material: { ramp: "teal", shade: 5 },
    },
    {
      kind: "rect",
      x: panelLeft,
      y: progressTop,
      width: done,
      height: 1,
      material: { ramp: "teal", shade: 7 },
    },
  );
  shapes.push({
    kind: "pattern",
    x: canvasLeft + 1 + 7 * scale,
    y: canvasTop + 1 + 6 * scale,
    rows: ["o...", "owo.", "owwo", "oo.."],
    legend: { o: { ramp: "ink", shade: 0 }, w: { ramp: "marble", shade: 8 } },
  });
  return shapes;
}

export function easelCanvas(width: number, height: number): Shape[] {
  const spriteWidth = Math.max(...POTION.map((row) => row.length));
  const left = Math.floor((width - spriteWidth) / 2);
  const top = Math.floor((height - POTION.length) / 2);
  return [
    { kind: "rect", x: 0, y: 0, width, height, material: { ramp: "marble", shade: 4 } },
    ...lessonSprite(1, 12).map((shape) => offsetShape(shape, { x: left, y: top })),
  ];
}

export function petriDish(width: number, height: number): Shape[] {
  let world = soup(Math.floor(width / CELL_PITCH), Math.floor(height / CELL_PITCH), 21);
  for (let generation = 0; generation < 1; generation += 1) {
    world = nextGeneration(world);
  }
  const shapes: Shape[] = [
    { kind: "ellipse", x: 0, y: 0, width, height, material: { ramp: "marble", shade: 4 } },
    { kind: "ellipse", x: 1, y: 1, width: width - 2, height: height - 2, material: ink(0) },
    { kind: "line", x0: 4, y0: 3, x1: 8, y1: 1, material: { ramp: "marble", shade: 8 } },
  ];
  const radiusX = width / 2 - 2;
  const radiusY = height / 2 - 2;
  world.cells.forEach((cell, index) => {
    const x = 1 + (index % world.columns) * CELL_PITCH;
    const y = 1 + Math.floor(index / world.columns) * CELL_PITCH;
    const nx = (x + 1 - width / 2) / radiusX;
    const ny = (y + 1 - height / 2) / radiusY;
    if (cell && nx * nx + ny * ny <= 1) {
      shapes.push(cellSquare(x, y, cell, LIVE_CELL));
    }
  });
  return shapes;
}
