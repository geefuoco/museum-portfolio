import type { Point } from "./geometry";
import type { Lamp } from "./lighting";
import type { Material, RampName, Shade } from "./palette";
import type { Shape } from "./raster";
import { ellipse } from "./shapes";
import { tracedAvatarFront } from "./traced/avatar-front";

export type Facing = "down" | "up" | "left" | "right";

export interface AvatarPose {
  facing: Facing;
  walkPhase: number | null;
}

export const AVATAR_SIZE = { width: 32, height: 52 } as const;

export const AVATAR_FEET: Point = { x: 16, y: 48 };

export const AVATAR_LIGHT: Lamp = { x: 16, y: 30, radius: 56, strength: 1.2 };

export const WALK_BOB = 2;
export const WALK_STEP_REACH = 2;
export const WALK_SIDE_STRIDE = 4;
export const WALK_ARM_SWING = 2;

type Cell = Material | null;
type Grid = readonly (readonly Cell[])[];

interface Span {
  from: number;
  to: number;
}

interface Area {
  rows: Span;
  columns: Span;
}

const SYMBOLS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=?@^~<>:;";

function gridOf(shape: Shape): Grid {
  if (shape.kind !== "pattern") {
    return [];
  }
  const width = Math.max(...shape.rows.map((row) => row.length));
  return shape.rows.map((row) =>
    Array.from({ length: width }, (_, x) => shape.legend[row.charAt(x)] ?? null),
  );
}

function stamp(x: number, y: number, grid: Grid): Shape {
  const legend: Record<string, Material> = {};
  const symbolOf = new Map<string, string>();
  const rows = grid.map((row) =>
    row
      .map((cell) => {
        if (cell === null) {
          return ".";
        }
        const key = `${cell.ramp}${cell.shade}`;
        let symbol = symbolOf.get(key);
        if (symbol === undefined) {
          symbol = SYMBOLS.charAt(symbolOf.size);
          symbolOf.set(key, symbol);
          legend[symbol] = cell;
        }
        return symbol;
      })
      .join(""),
  );
  return { kind: "pattern", x, y, rows, legend };
}

function within(span: Span, at: number): boolean {
  return at >= span.from && at <= span.to;
}

function cut(grid: Grid, area: Area): Grid {
  return grid
    .slice(area.rows.from, area.rows.to + 1)
    .map((row) => row.slice(area.columns.from, area.columns.to + 1));
}

function rowsOf(grid: Grid, rows: Span): Grid {
  return grid.slice(rows.from, rows.to + 1);
}

function erased(grid: Grid, area: Area): Grid {
  return grid.map((row, y) =>
    row.map((cell, x) => (within(area.rows, y) && within(area.columns, x) ? null : cell)),
  );
}

function recoloured(grid: Grid, change: (cell: Material, x: number, y: number) => Cell): Grid {
  return grid.map((row, y) => row.map((cell, x) => (cell === null ? null : change(cell, x, y))));
}

function stretched(grid: Grid, at: number, by: number): Grid {
  if (by >= 0) {
    const copies = Array.from({ length: by }, () => grid[at] ?? []);
    return [...grid.slice(0, at + 1), ...copies, ...grid.slice(at + 1)];
  }
  return [...grid.slice(0, at), ...grid.slice(at - by)];
}

function withoutColumns(grid: Grid, columns: Span): Grid {
  return grid.map((row) => row.filter((_, x) => !within(columns, x)));
}

const FRONT = gridOf(tracedAvatarFront());

const FOOT_COLUMN = 11;
const TRACE_LEFT = AVATAR_FEET.x - FOOT_COLUMN;
const TRACE_TOP = AVATAR_FEET.y - FRONT.length + 1;

const HEAD_ROWS: Span = { from: 0, to: 17 };
const FACE_ROWS: Span = { from: 9, to: 17 };
const UPPER_ROWS: Span = { from: 0, to: 32 };
const HOOD_ROWS: Span = { from: 18, to: 21 };
const LEG_ROWS: Span = { from: 33, to: 40 };
const ARM: Area = { rows: { from: 22, to: 32 }, columns: { from: 0, to: 4 } };
const BODY_COLUMNS: Span = { from: 5, to: 18 };
const LEFT_LEG_COLUMNS: Span = { from: 0, to: 11 };
const RIGHT_LEG_COLUMNS: Span = { from: 12, to: 20 };
const ARM_STRETCH_ROW = 4;
const LEG_STRETCH_ROW = 1;

const MIRRORED_ARM_LEFT = BODY_COLUMNS.from + BODY_COLUMNS.to - ARM.columns.to;

function flipped(grid: Grid): Grid {
  return grid.map((row) => [...row].reverse());
}

const UPPER = erased(rowsOf(FRONT, UPPER_ROWS), ARM);
const ARM_GRID = cut(FRONT, ARM);
const LEFT_LEG = cut(FRONT, { rows: LEG_ROWS, columns: LEFT_LEG_COLUMNS });
const RIGHT_LEG = cut(FRONT, { rows: LEG_ROWS, columns: RIGHT_LEG_COLUMNS });

function material(ramp: RampName, shade: number): Material {
  return { ramp, shade: Math.min(8, Math.max(0, shade)) as Shade };
}

function isFaceFeature(cell: Material): boolean {
  return cell.ramp === "skin" || cell.ramp === "velvet" || (cell.ramp === "ink" && cell.shade < 4);
}

const HAIR_ABOVE_FACE = 7;
const SCALP_ROWS: Span = { from: 0, to: 15 };

const BACK_UPPER = recoloured(UPPER, (cell, x, y) => {
  if (within(SCALP_ROWS, y) && isFaceFeature(cell)) {
    const above = UPPER[y - HAIR_ABOVE_FACE]?.[x];
    return above?.ramp === "hair" ? above : material("hair", 6);
  }
  if (within(HEAD_ROWS, y) && cell.ramp === "velvet") {
    return material("skin", 5);
  }
  if (within(HOOD_ROWS, y) && cell.ramp === "skin") {
    return material("cloth", 6);
  }
  if (cell.ramp === "jacket") {
    return material("cloth", 8);
  }
  return cell;
});

const FAR_EYE_COLUMN = 10;
const HAIR_BAND_ROW = 8;
const SIDE_FACE: Area = { rows: FACE_ROWS, columns: { from: 7, to: 20 } };
const SIDE_FACE_SHIFT = 2;
const SIDE_TORSO_ROWS: Span = { from: HEAD_ROWS.to + 1, to: UPPER_ROWS.to };
const SIDE_TORSO_DROP: Span = { from: 5, to: 6 };
const SIDE_ARM: Area = { rows: { from: 25, to: 32 }, columns: { from: 1, to: 4 } };
const SLEEVE_EDGE: Material = { ramp: "ink", shade: 6 };
const SIDE_LEG_ROWS: Span = { from: 1, to: 7 };
const NEAR_LEG_COLUMNS: Span = { from: 1, to: 6 };
const FAR_LEG_COLUMNS: Span = { from: 5, to: 10 };
const SIDE_LEG_LEFT = 9;
const SIDE_ARM_LEFT = 9;

function faceTurnedRight(head: Grid): Grid {
  return head.map((row, y) =>
    row.map((cell, x) => {
      if (!within(SIDE_FACE.rows, y) || !within(SIDE_FACE.columns, x)) {
        return cell;
      }
      const source = x - SIDE_FACE_SHIFT;
      if (source < SIDE_FACE.columns.from) {
        return head[HAIR_BAND_ROW]?.[x] ?? null;
      }
      const moved = row[source] ?? null;
      return moved !== null && source === FAR_EYE_COLUMN && isFaceFeature(moved)
        ? material("skin", 6)
        : moved;
    }),
  );
}

const SIDE_HEAD = faceTurnedRight(rowsOf(UPPER, HEAD_ROWS));
const SIDE_TORSO = withoutColumns(
  recoloured(rowsOf(UPPER, SIDE_TORSO_ROWS), (cell) =>
    cell.ramp === "jacket" ? material("cloth", 8) : cell,
  ),
  SIDE_TORSO_DROP,
);
const SLEEVE_SHADOW = 2;
const SIDE_ARM_GRID = recoloured(
  cut(FRONT, SIDE_ARM).map((row) => [...row, row.at(-1)?.ramp === "cloth" ? SLEEVE_EDGE : null]),
  (cell) => (cell.ramp === "cloth" ? material("cloth", cell.shade - SLEEVE_SHADOW) : cell),
);
const NEAR_LEG = cut(RIGHT_LEG, { rows: SIDE_LEG_ROWS, columns: NEAR_LEG_COLUMNS });
const FAR_LEG = cut(LEFT_LEG, { rows: SIDE_LEG_ROWS, columns: FAR_LEG_COLUMNS });

interface Motion {
  bob: number;
  stride: number;
}

function motionOf(walkPhase: number | null): Motion {
  if (walkPhase === null) {
    return { bob: 0, stride: 0 };
  }
  const turn = 2 * Math.PI * (walkPhase - Math.floor(walkPhase));
  return { bob: Math.abs(Math.sin(turn)), stride: Math.cos(turn) };
}

function scaled(amount: number, by: number): number {
  return Math.round(amount * by) + 0;
}

function groundShadow(): Shape {
  return ellipse(5, AVATAR_FEET.y - 2, 22, 5, "parquet", 0);
}

function legShape(grid: Grid, x: number, hip: number, ground: number, at = LEG_STRETCH_ROW): Shape {
  const length = ground - hip + 1;
  return stamp(x, hip, stretched(grid, at, length - grid.length));
}

function armShape(grid: Grid, x: number, top: number, reach: number): Shape {
  return stamp(x, top, stretched(grid, ARM_STRETCH_ROW, reach));
}

function frontBody(motion: Motion, facingDown: boolean): Shape[] {
  const bob = scaled(motion.bob, WALK_BOB);
  const top = TRACE_TOP - bob;
  const hip = top + LEG_ROWS.from;
  const screenLeftForward = (facingDown ? -1 : 1) * motion.stride;
  const legReach = scaled(screenLeftForward, WALK_STEP_REACH);
  const armReach = scaled(-screenLeftForward, WALK_ARM_SWING);
  const armTop = top + ARM.rows.from;
  const shoulderLeft = TRACE_LEFT + ARM.columns.from;
  return [
    legShape(LEFT_LEG, TRACE_LEFT + LEFT_LEG_COLUMNS.from, hip, AVATAR_FEET.y + legReach),
    legShape(RIGHT_LEG, TRACE_LEFT + RIGHT_LEG_COLUMNS.from, hip, AVATAR_FEET.y - legReach),
    stamp(TRACE_LEFT, top, facingDown ? UPPER : BACK_UPPER),
    armShape(ARM_GRID, shoulderLeft, armTop, armReach),
    armShape(flipped(ARM_GRID), TRACE_LEFT + MIRRORED_ARM_LEFT, armTop, -armReach),
  ];
}

function swungArm(grid: Grid, x: number, top: number, swing: number): Shape[] {
  return grid.map((row, index) =>
    stamp(x + Math.round((swing * index) / (grid.length - 1)), top + index, [row]),
  );
}

function rightFacingBody(motion: Motion): Shape[] {
  const bob = scaled(motion.bob, WALK_BOB);
  const top = TRACE_TOP - bob;
  const hip = top + LEG_ROWS.from;
  const stride = scaled(motion.stride, WALK_SIDE_STRIDE);
  const armSwing = scaled(motion.stride, WALK_ARM_SWING);
  const narrowedBy = SIDE_TORSO_DROP.to - SIDE_TORSO_DROP.from + 1;
  const legLeft = TRACE_LEFT + SIDE_LEG_LEFT;
  return [
    legShape(FAR_LEG, legLeft + stride, hip, AVATAR_FEET.y, 0),
    legShape(NEAR_LEG, legLeft - stride, hip, AVATAR_FEET.y, 0),
    stamp(TRACE_LEFT + narrowedBy, top + SIDE_TORSO_ROWS.from, SIDE_TORSO),
    stamp(TRACE_LEFT, top, SIDE_HEAD),
    ...swungArm(SIDE_ARM_GRID, TRACE_LEFT + SIDE_ARM_LEFT, top + SIDE_ARM.rows.from, armSwing),
  ];
}

function mirrorRow(row: string): string {
  return [...row].reverse().join("");
}

function mirror(shape: Shape): Shape {
  const width = AVATAR_SIZE.width;
  switch (shape.kind) {
    case "pixel":
      return { ...shape, x: width - 1 - shape.x };
    case "rect":
    case "ellipse":
      return { ...shape, x: width - shape.x - shape.width };
    case "line":
      return { ...shape, x0: width - 1 - shape.x0, x1: width - 1 - shape.x1 };
    case "pattern": {
      const span = Math.max(...shape.rows.map((row) => row.length));
      return {
        ...shape,
        x: width - shape.x - span,
        rows: shape.rows.map((row) => mirrorRow(row.padEnd(span, " "))),
      };
    }
  }
}

export function avatarShapes(pose: AvatarPose): Shape[] {
  const motion = motionOf(pose.walkPhase);
  switch (pose.facing) {
    case "down":
      return [groundShadow(), ...frontBody(motion, true)];
    case "up":
      return [groundShadow(), ...frontBody(motion, false)];
    case "right":
      return [groundShadow(), ...rightFacingBody(motion)];
    case "left":
      return [groundShadow(), ...rightFacingBody(motion).map(mirror)];
  }
}
