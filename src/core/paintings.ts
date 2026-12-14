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
  const shapes: Shape[] = [{ kind: "rect", x: 0, y: 0, width, height, material: ink(1) }];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const x = left + column * CELL_PITCH;
      const y = top + row * CELL_PITCH;
      const cell = world.cells[index];
      const fading = previous.cells[index];
      if (cell) {
        shapes.push(cellSquare(x, y, cell, 2, 4));
      } else if (fading) {
        shapes.push(cellSquare(x, y, fading, 0, 1));
      } else {
        shapes.push({ kind: "rect", x, y, width: 2, height: 2, material: ink(0) });
      }
    }
  }
  return shapes;
}

function cellSquare(x: number, y: number, lineage: Lineage, body: Shade, lit: Shade): Shape {
  return {
    kind: "pattern",
    x,
    y,
    rows: ["lb", "bb"],
    legend: { l: { ramp: lineage, shade: lit }, b: { ramp: lineage, shade: body } },
  };
}

function ink(shade: Shade): Material {
  return { ramp: "ink", shade };
}

export const POTION = [
  "....oooo....",
  "...occcco...",
  "...occcco...",
  "....oggo....",
  "....oggo....",
  "...ogbbgo...",
  "..obhbbbbo..",
  ".obhhbbbbso.",
  ".obhbbbbbso.",
  ".obbbbbbsso.",
  "..osbbbsso..",
  "...oooooo...",
];

const POTION_ROLES: Readonly<Record<string, Material>> = {
  o: { ramp: "ink", shade: 0 },
  c: { ramp: "wood", shade: 3 },
  g: { ramp: "marble", shade: 4 },
  b: { ramp: "rose", shade: 2 },
  s: { ramp: "rose", shade: 1 },
  h: { ramp: "rose", shade: 4 },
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
    { kind: "rect", x: 0, y: 0, width, height, material: { ramp: "marble", shade: 1 } },
    {
      kind: "rect",
      x: 1,
      y: 1,
      width: width - 2,
      height: height - 2,
      material: { ramp: "marble", shade: 2 },
    },
  ];
}

const ROLE_SWATCHES: readonly Material[] = [
  { ramp: "ink", shade: 0 },
  { ramp: "rose", shade: 2 },
  { ramp: "rose", shade: 1 },
  { ramp: "rose", shade: 4 },
];

export function tutorPainting(width: number, height: number): Shape[] {
  const scale = Math.max(1, Math.floor((height - 2) / POTION.length));
  const spriteSize = POTION.length * scale;
  const canvasSize = spriteSize + 2;
  const margin = scale;
  const canvasLeft = margin;
  const canvasTop = Math.floor((height - canvasSize) / 2);
  const shapes: Shape[] = [
    { kind: "rect", x: 0, y: 0, width, height, material: { ramp: "cloth", shade: 0 } },
    { kind: "rect", x: 0, y: 0, width, height: scale, material: { ramp: "cloth", shade: 2 } },
    ...blankCanvas(canvasSize, canvasSize).map((shape) =>
      offsetShape(shape, { x: canvasLeft, y: canvasTop }),
    ),
    ...lessonSprite(scale, 6).map((shape) =>
      offsetShape(shape, { x: canvasLeft + 1, y: canvasTop + 1 }),
    ),
  ];
  const panelLeft = canvasLeft + canvasSize + margin + 1;
  const panelWidth = width - panelLeft - margin;
  const swatch = scale + 2;
  const labelLeft = panelLeft + swatch + scale;
  ROLE_SWATCHES.forEach((material, index) => {
    const y = canvasTop + index * (swatch + 1);
    shapes.push(
      {
        kind: "rect",
        x: panelLeft,
        y,
        width: swatch,
        height: swatch,
        material: { ramp: "marble", shade: 1 },
      },
      { kind: "rect", x: panelLeft + 1, y: y + 1, width: swatch - 2, height: swatch - 2, material },
      {
        kind: "rect",
        x: labelLeft,
        y: y + 1,
        width: Math.max(1, panelLeft + panelWidth - labelLeft - ((index * 3) % 5)),
        height: 1,
        material: { ramp: "cloth", shade: 3 },
      },
    );
  });
  const steps = 4;
  const stepWidth = Math.floor((panelWidth + 1) / steps) - 1;
  const stepsTop = canvasTop + canvasSize - 2;
  const swatchesEnd = canvasTop + ROLE_SWATCHES.length * (swatch + 1);
  for (let step = 0; step < steps && stepsTop >= swatchesEnd; step += 1) {
    shapes.push({
      kind: "rect",
      x: panelLeft + step * (stepWidth + 1),
      y: stepsTop,
      width: stepWidth,
      height: 2,
      material: step < steps / 2 ? { ramp: "teal", shade: 3 } : { ramp: "cloth", shade: 2 },
    });
  }
  shapes.push({
    kind: "pattern",
    x: canvasLeft + 1 + 7 * scale,
    y: canvasTop + 1 + 6 * scale,
    rows: ["o..", "owo", "oo."],
    legend: { o: { ramp: "ink", shade: 0 }, w: { ramp: "marble", shade: 4 } },
  });
  return shapes;
}

export function easelCanvas(width: number, height: number): Shape[] {
  const spriteWidth = Math.max(...POTION.map((row) => row.length));
  const left = Math.floor((width - spriteWidth) / 2);
  const top = Math.floor((height - POTION.length) / 2);
  return [
    { kind: "rect", x: 0, y: 0, width, height, material: { ramp: "marble", shade: 2 } },
    ...lessonSprite(1, 12).map((shape) => offsetShape(shape, { x: left, y: top })),
  ];
}

export function petriDish(width: number, height: number): Shape[] {
  let world = soup(Math.floor(width / CELL_PITCH), Math.floor(height / CELL_PITCH), 21);
  for (let generation = 0; generation < 1; generation += 1) {
    world = nextGeneration(world);
  }
  const shapes: Shape[] = [
    { kind: "ellipse", x: 0, y: 0, width, height, material: { ramp: "marble", shade: 2 } },
    { kind: "ellipse", x: 1, y: 1, width: width - 2, height: height - 2, material: ink(0) },
    { kind: "line", x0: 4, y0: 3, x1: 8, y1: 1, material: { ramp: "marble", shade: 4 } },
  ];
  const radiusX = width / 2 - 2;
  const radiusY = height / 2 - 2;
  world.cells.forEach((cell, index) => {
    const x = 1 + (index % world.columns) * CELL_PITCH;
    const y = 1 + Math.floor(index / world.columns) * CELL_PITCH;
    const nx = (x + 1 - width / 2) / radiusX;
    const ny = (y + 1 - height / 2) / radiusY;
    if (cell && nx * nx + ny * ny <= 1) {
      shapes.push(cellSquare(x, y, cell, 3, 4));
    }
  });
  return shapes;
}
