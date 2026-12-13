import type { Point } from "./geometry";
import type { Lamp } from "./lighting";
import type { Material, RampName, Shade } from "./palette";
import type { Shape } from "./raster";

export type Facing = "down" | "up" | "left" | "right";

export interface AvatarPose {
  facing: Facing;
  walkPhase: number | null;
}

export const AVATAR_SIZE = { width: 16, height: 24 } as const;

export const AVATAR_FEET: Point = { x: 8, y: 22 };

export const AVATAR_LIGHT: Lamp = { x: 8, y: 15, radius: 28, strength: 1.2 };

export const WALK_BOB = 1;
export const WALK_STEP_REACH = 1;
export const WALK_SIDE_STRIDE = 2;
export const WALK_ARM_SWING = 1;

const TOP_ROW = 3;
const HEAD_HEIGHT = 10;
const HIP_ROW = 18;
const ARM_LENGTH = 4;

interface Motion {
  bob: number;
  leftLegForward: number;
}

function motionOf(walkPhase: number | null): Motion {
  if (walkPhase === null) {
    return { bob: 0, leftLegForward: 0 };
  }
  const turn = 2 * Math.PI * (walkPhase - Math.floor(walkPhase));
  return {
    bob: Math.round(Math.abs(Math.sin(turn))),
    leftLegForward: Math.round(Math.cos(turn)) + 0,
  };
}

function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  ramp: RampName,
  shade: Shade,
): Shape {
  return { kind: "rect", x, y, width, height, material: { ramp, shade } };
}

function pixel(x: number, y: number, ramp: RampName, shade: Shade): Shape {
  return { kind: "pixel", x, y, material: { ramp, shade } };
}

function groundShadow(): Shape {
  return {
    kind: "ellipse",
    x: 3,
    y: 21,
    width: 10,
    height: 3,
    material: { ramp: "ink", shade: 0 },
  };
}

const HEAD_LEGEND: Readonly<Record<string, Material>> = {
  O: { ramp: "ink", shade: 0 },
  d: { ramp: "hair", shade: 1 },
  h: { ramp: "hair", shade: 2 },
  H: { ramp: "hair", shade: 3 },
  L: { ramp: "hair", shade: 4 },
  k: { ramp: "skin", shade: 2 },
  S: { ramp: "skin", shade: 3 },
  W: { ramp: "skin", shade: 4 },
  e: { ramp: "ink", shade: 0 },
  r: { ramp: "rose", shade: 4 },
  m: { ramp: "velvet", shade: 2 },
};

const FRONT_HEAD = [
  "...O.OOO.O..",
  "..OHOHLHOHO.",
  ".OHLHHhHhhO.",
  "OHHhHhhhHhdO",
  "OhhShhShShdO",
  "OhSWShSSSShO",
  "OdSeSSSSeSdO",
  "OdSeSSSSeSdO",
  ".OrSSmmSSrO.",
  "..OOkkkkOO..",
];

const BACK_HEAD = [
  "...O.OOO.O..",
  "..OHOHLHOHO.",
  ".OHLHHhHhhO.",
  "OHHhHhhhhhdO",
  "OhHhhhhhhhdO",
  "OhhhhhhhhhdO",
  "OhhhhhhhhddO",
  "OdhhhhhhhddO",
  ".OdhhhhhddO.",
  "..OOddddOO..",
];

const SIDE_HEAD = [
  "..O.OOO.O...",
  ".OHOHLHOHO..",
  ".OHLHHhHhhOO",
  "OHHhHhhhhhHO",
  "OhhhhhhhShSO",
  "OhhhhhhSSSSO",
  "OdhhkkhSSeSO",
  "OdhhkShSSeSO",
  ".OdhhhSSSrSO",
  "..OOOOkkkOO.",
];

function head(rows: readonly string[], top: number, x = 2): Shape {
  return { kind: "pattern", x, y: top, rows, legend: HEAD_LEGEND };
}

function frontHead(top: number): Shape[] {
  return [head(FRONT_HEAD, top)];
}

function backHead(top: number): Shape[] {
  return [head(BACK_HEAD, top)];
}

function sideHead(top: number): Shape[] {
  return [head(SIDE_HEAD, top, 3)];
}

const TORSO_LEGEND: Readonly<Record<string, Material>> = {
  O: { ramp: "ink", shade: 0 },
  k: { ramp: "jacket", shade: 0 },
  q: { ramp: "jacket", shade: 1 },
  j: { ramp: "jacket", shade: 2 },
  J: { ramp: "jacket", shade: 3 },
  M: { ramp: "marble", shade: 4 },
};

const FRONT_TORSO = ["OJjkkjqO", "OJMjjMqO", "OJMjjMqO", "OJjjjjqO", "OqqqqqkO"];

const BACK_TORSO = ["OJJjjjqO", "OJJjjjqO", "OJjjjjqO", "OJjjjqqO", "OqqqqqkO"];

const SIDE_TORSO = ["OJjjjkO", "OJjjjMO", "OJjjjMO", "OJjjjjO", "OqqqqkO"];

function torso(rows: readonly string[], x: number, top: number): Shape {
  return { kind: "pattern", x, y: top, rows, legend: TORSO_LEGEND };
}

function frontArm(x: number, top: number, reach: number, lit: boolean): Shape[] {
  const length = ARM_LENGTH + reach;
  const outer = lit ? x - 1 : x + 1;
  return [
    rect(outer, top + 1, 1, length, "ink", 0),
    rect(x, top, 1, length, "jacket", lit ? 3 : 1),
    pixel(x, top + length, "skin", lit ? 3 : 2),
  ];
}

function frontLeg(x: number, hip: number, reach: number, lit: boolean): Shape[] {
  const ground = AVATAR_FEET.y + reach;
  const length = ground - 1 - hip;
  return [
    rect(x, hip, 3, length, "cloth", lit ? 2 : 1),
    rect(lit ? x : x + 2, hip, 1, length, "ink", 0),
    rect(x + 1, hip, 1, length, "cloth", lit ? 3 : 1),
    rect(x, ground - 1, 3, 1, "ink", 3),
    pixel(x + 1, ground - 1, "ink", 4),
    rect(x, ground, 3, 1, "ink", 1),
  ];
}

function frontBody(motion: Motion, facingDown: boolean): Shape[] {
  const top = TOP_ROW - motion.bob;
  const hip = HIP_ROW - motion.bob;
  const screenLeftForward = (facingDown ? -1 : 1) * motion.leftLegForward;
  const screenLeftLegReach = screenLeftForward * WALK_STEP_REACH;
  const screenLeftArmReach = -screenLeftForward * WALK_ARM_SWING;
  return [
    ...frontLeg(5, hip, screenLeftLegReach, true),
    ...frontLeg(8, hip, -screenLeftLegReach, false),
    torso(facingDown ? FRONT_TORSO : BACK_TORSO, 4, top + HEAD_HEIGHT),
    ...frontArm(3, top + HEAD_HEIGHT, screenLeftArmReach, true),
    ...frontArm(12, top + HEAD_HEIGHT, -screenLeftArmReach, false),
    ...(facingDown ? frontHead(top) : backHead(top)),
  ];
}

function sideLeg(x: number, hip: number, near: boolean): Shape[] {
  const ground = AVATAR_FEET.y;
  return [
    rect(x, hip, 2, ground - 1 - hip, "cloth", near ? 3 : 1),
    rect(x + 1, hip, 1, ground - 1 - hip, "cloth", near ? 2 : 0),
    rect(x, ground - 1, 2, 1, "ink", near ? 3 : 2),
    pixel(x + 1, ground - 1, "ink", near ? 4 : 2),
    rect(x, ground, 3, 1, "ink", 1),
  ];
}

function rightFacingBody(motion: Motion): Shape[] {
  const top = TOP_ROW - motion.bob;
  const hip = HIP_ROW - motion.bob;
  const stride = motion.leftLegForward * WALK_SIDE_STRIDE;
  const armSwing = motion.leftLegForward * WALK_ARM_SWING;
  const torsoTop = top + HEAD_HEIGHT;
  return [
    ...sideLeg(7 + stride, hip, false),
    ...sideLeg(7 - stride, hip, true),
    torso(SIDE_TORSO, 5, torsoTop),
    rect(7 + armSwing, torsoTop, 2, ARM_LENGTH, "jacket", 1),
    rect(7 + armSwing, torsoTop + 1, 1, ARM_LENGTH - 1, "jacket", 2),
    pixel(7 + armSwing, torsoTop, "jacket", 3),
    rect(7 + armSwing, torsoTop + ARM_LENGTH, 2, 1, "skin", 2),
    ...sideHead(top),
  ];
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
        rows: shape.rows.map((row) => [...row.padEnd(span, " ")].reverse().join("")),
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
