import {
  AVATAR_BACK,
  AVATAR_FRONT,
  AVATAR_LEGEND,
  AVATAR_SIDE_ARM,
  AVATAR_SIDE_ARM_BACK,
  AVATAR_SIDE_ARM_FORWARD,
  AVATAR_SIDE_BODY,
  AVATAR_SIDE_LEG,
} from "./avatar-art";
import type { Point } from "./geometry";
import type { Lamp } from "./lighting";
import type { Material, Shade } from "./palette";
import type { Shape } from "./raster";
import { ellipse } from "./shapes";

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

function gridOf(rows: readonly string[]): Grid {
  return rows.map((row) => [...row].map((symbol) => AVATAR_LEGEND[symbol] ?? null));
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
          symbol = String.fromCharCode(65 + symbolOf.size);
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

function erased(grid: Grid, areas: readonly Area[]): Grid {
  return grid.map((row, y) =>
    row.map((cell, x) =>
      areas.some((area) => within(area.rows, y) && within(area.columns, x)) ? null : cell,
    ),
  );
}

function stretched(grid: Grid, at: number, by: number): Grid {
  if (by >= 0) {
    const copies = Array.from({ length: by }, () => grid[at] ?? []);
    return [...grid.slice(0, at + 1), ...copies, ...grid.slice(at + 1)];
  }
  return [...grid.slice(0, at), ...grid.slice(at - by)];
}

const FIGURE_HEIGHT = AVATAR_FRONT.length;
const CENTRE_COLUMN = 10;
const FIGURE_LEFT = AVATAR_FEET.x - CENTRE_COLUMN;
const FIGURE_TOP = AVATAR_FEET.y - FIGURE_HEIGHT + 1;

const UPPER_ROWS: Span = { from: 0, to: 29 };
const HIP_ROW = 30;
const ARM_ROWS: Span = { from: 20, to: 30 };
const LEG_ROWS: Span = { from: HIP_ROW, to: FIGURE_HEIGHT - 1 };
const LEFT_ARM: Area = { rows: ARM_ROWS, columns: { from: 0, to: 4 } };
const RIGHT_ARM: Area = { rows: ARM_ROWS, columns: { from: 16, to: 20 } };
const LEFT_SLEEVE: Area = { rows: ARM_ROWS, columns: { from: 0, to: 3 } };
const RIGHT_SLEEVE: Area = { rows: ARM_ROWS, columns: { from: 17, to: 20 } };
const LEFT_LEG: Area = { rows: LEG_ROWS, columns: { from: 4, to: 10 } };
const RIGHT_LEG: Area = { rows: LEG_ROWS, columns: { from: 10, to: 16 } };
const ARM_STRETCH_ROW = 3;
const LEG_STRETCH_ROW = 2;

interface FrontParts {
  upper: Grid;
  leftArm: Grid;
  rightArm: Grid;
  leftLeg: Grid;
  rightLeg: Grid;
}

function frontPartsOf(rows: readonly string[]): FrontParts {
  const grid = gridOf(rows);
  return {
    upper: erased(grid.slice(UPPER_ROWS.from, UPPER_ROWS.to + 1), [LEFT_SLEEVE, RIGHT_SLEEVE]),
    leftArm: cut(grid, LEFT_ARM),
    rightArm: cut(grid, RIGHT_ARM),
    leftLeg: cut(grid, LEFT_LEG),
    rightLeg: cut(grid, RIGHT_LEG),
  };
}

const FRONT = frontPartsOf(AVATAR_FRONT);
const BACK = frontPartsOf(AVATAR_BACK);

const FAR_SHADOW = 2;
const SIDE_BODY = gridOf(AVATAR_SIDE_BODY);
const SIDE_ARM = gridOf(AVATAR_SIDE_ARM);
const SIDE_ARM_FORWARD = gridOf(AVATAR_SIDE_ARM_FORWARD);
const SIDE_ARM_BACK = gridOf(AVATAR_SIDE_ARM_BACK);
const NEAR_LEG = gridOf(AVATAR_SIDE_LEG);
const FAR_LEG = NEAR_LEG.map((row) =>
  row.map((cell) =>
    cell === null || cell.ramp === "ink"
      ? cell
      : { ramp: cell.ramp, shade: Math.max(0, cell.shade - FAR_SHADOW) as Shade },
  ),
);
const SIDE_ARM_COLUMN = 7;
const SIDE_LEG_COLUMN = 7;
const SIDE_LEG_STRETCH_ROW = 2;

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

function legShape(grid: Grid, x: number, hip: number, ground: number, at: number): Shape {
  const length = ground - hip + 1;
  return stamp(x, hip, stretched(grid, at, length - grid.length));
}

function armShape(grid: Grid, x: number, top: number, reach: number): Shape {
  return stamp(x, top, stretched(grid, ARM_STRETCH_ROW, reach));
}

function frontBody(parts: FrontParts, motion: Motion, facingDown: boolean): Shape[] {
  const top = FIGURE_TOP - scaled(motion.bob, WALK_BOB);
  const hip = top + HIP_ROW;
  const screenLeftForward = (facingDown ? -1 : 1) * motion.stride;
  const legReach = scaled(screenLeftForward, WALK_STEP_REACH);
  const armReach = scaled(-screenLeftForward, WALK_ARM_SWING);
  const armTop = top + ARM_ROWS.from;
  return [
    legShape(
      parts.leftLeg,
      FIGURE_LEFT + LEFT_LEG.columns.from,
      hip,
      AVATAR_FEET.y + legReach,
      LEG_STRETCH_ROW,
    ),
    legShape(
      parts.rightLeg,
      FIGURE_LEFT + RIGHT_LEG.columns.from,
      hip,
      AVATAR_FEET.y - legReach,
      LEG_STRETCH_ROW,
    ),
    stamp(FIGURE_LEFT, top, parts.upper),
    armShape(parts.leftArm, FIGURE_LEFT + LEFT_ARM.columns.from, armTop, armReach),
    armShape(parts.rightArm, FIGURE_LEFT + RIGHT_ARM.columns.from, armTop, -armReach),
  ];
}

function sideArmFor(swing: number): Grid {
  if (swing > 0) {
    return SIDE_ARM_FORWARD;
  }
  return swing < 0 ? SIDE_ARM_BACK : SIDE_ARM;
}

function rightFacingBody(motion: Motion): Shape[] {
  const top = FIGURE_TOP - scaled(motion.bob, WALK_BOB);
  const hip = top + HIP_ROW;
  const stride = scaled(motion.stride, WALK_SIDE_STRIDE);
  const armSwing = scaled(motion.stride, WALK_ARM_SWING);
  const legLeft = FIGURE_LEFT + SIDE_LEG_COLUMN;
  const waist = hip - 1;
  return [
    legShape(FAR_LEG, legLeft + stride, waist, AVATAR_FEET.y, SIDE_LEG_STRETCH_ROW),
    legShape(NEAR_LEG, legLeft - stride, waist, AVATAR_FEET.y, SIDE_LEG_STRETCH_ROW),
    stamp(FIGURE_LEFT, top, SIDE_BODY),
    stamp(FIGURE_LEFT + SIDE_ARM_COLUMN, top + ARM_ROWS.from, sideArmFor(armSwing)),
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
      return [groundShadow(), ...frontBody(FRONT, motion, true)];
    case "up":
      return [groundShadow(), ...frontBody(BACK, motion, false)];
    case "right":
      return [groundShadow(), ...rightFacingBody(motion)];
    case "left":
      return [groundShadow(), ...rightFacingBody(motion).map(mirror)];
  }
}
