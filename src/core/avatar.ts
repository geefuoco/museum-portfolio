import type { Point } from "./geometry";
import type { RampName, Shade } from "./palette";
import type { Shape } from "./raster";

export type Facing = "down" | "up" | "left" | "right";

export interface AvatarPose {
  facing: Facing;
  walkPhase: number | null;
}

export const AVATAR_SIZE = { width: 16, height: 24 } as const;

export const AVATAR_FEET: Point = { x: 8, y: 22 };

export const WALK_BOB = 1;
export const WALK_STEP_REACH = 1;
export const WALK_SIDE_STRIDE = 2;
export const WALK_ARM_SWING = 1;

const HIP_ROW = 17;
const HEAD_HEIGHT = 10;
const ARM_LENGTH = 5;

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

function headOutline(top: number): Shape[] {
  return [rect(4, top, 8, 1, "hair", 0), rect(3, top + 1, 10, 8, "hair", 0)];
}

function frontHead(top: number): Shape[] {
  return [
    ...headOutline(top),
    rect(4, top + 1, 8, 3, "hair", 2),
    rect(5, top + 1, 3, 1, "hair", 3),
    rect(4, top + 4, 1, 4, "hair", 1),
    rect(11, top + 4, 1, 4, "hair", 1),
    rect(5, top + 4, 6, 4, "skin", 2),
    rect(5, top + 4, 1, 2, "skin", 3),
    rect(5, top + 4, 2, 1, "hair", 2),
    pixel(10, top + 4, "hair", 1),
    rect(5, top + 8, 6, 1, "skin", 1),
    rect(5, top + 9, 6, 1, "skin", 0),
    pixel(6, top + 6, "ink", 1),
    pixel(9, top + 6, "ink", 1),
  ];
}

function backHead(top: number): Shape[] {
  return [
    ...headOutline(top),
    rect(4, top + 1, 8, 8, "hair", 2),
    rect(5, top + 1, 3, 1, "hair", 3),
    rect(4, top + 2, 1, 3, "hair", 3),
    rect(4, top + 7, 8, 1, "hair", 1),
    rect(10, top + 2, 2, 6, "hair", 1),
    rect(5, top + 9, 6, 1, "hair", 0),
  ];
}

function sideHead(top: number): Shape[] {
  return [
    ...headOutline(top),
    rect(4, top + 1, 8, 3, "hair", 2),
    rect(5, top + 1, 3, 1, "hair", 3),
    rect(4, top + 4, 4, 4, "hair", 2),
    rect(4, top + 4, 1, 4, "hair", 1),
    rect(8, top + 4, 4, 4, "skin", 2),
    rect(12, top + 4, 1, 5, "skin", 0),
    pixel(8, top + 4, "skin", 3),
    pixel(7, top + 6, "skin", 1),
    rect(4, top + 8, 4, 1, "hair", 1),
    rect(8, top + 8, 4, 1, "skin", 1),
    rect(5, top + 9, 3, 1, "hair", 0),
    rect(8, top + 9, 3, 1, "skin", 0),
    pixel(10, top + 6, "ink", 1),
  ];
}

function frontTorso(top: number): Shape[] {
  return [
    rect(4, top, 8, 6, "jacket", 0),
    rect(5, top, 6, 5, "jacket", 2),
    rect(5, top, 1, 5, "jacket", 3),
    rect(10, top, 1, 5, "jacket", 1),
  ];
}

function frontArm(x: number, top: number, reach: number, lit: boolean): Shape[] {
  const length = ARM_LENGTH + reach;
  return [
    rect(x, top, 1, length, "jacket", lit ? 3 : 1),
    pixel(x, top + length, "skin", lit ? 3 : 2),
  ];
}

function frontLeg(x: number, hip: number, reach: number, lit: boolean): Shape[] {
  const ground = AVATAR_FEET.y + reach;
  return [
    rect(x, hip, 3, ground - 1 - hip, "cloth", lit ? 2 : 1),
    rect(lit ? x + 2 : x, hip, 1, ground - 1 - hip, "cloth", 0),
    rect(x, ground - 1, 3, 1, "ink", 2),
    rect(x, ground, 3, 1, "ink", 1),
  ];
}

function frontBody(motion: Motion, facingDown: boolean): Shape[] {
  const top = 1 - motion.bob;
  const hip = HIP_ROW - motion.bob;
  const screenLeftForward = (facingDown ? -1 : 1) * motion.leftLegForward;
  const screenLeftLegReach = screenLeftForward * WALK_STEP_REACH;
  const screenLeftArmReach = -screenLeftForward * WALK_ARM_SWING;
  return [
    ...frontLeg(5, hip, screenLeftLegReach, true),
    ...frontLeg(8, hip, -screenLeftLegReach, false),
    ...frontTorso(top + HEAD_HEIGHT),
    ...frontArm(3, top + HEAD_HEIGHT, screenLeftArmReach, true),
    ...frontArm(12, top + HEAD_HEIGHT, -screenLeftArmReach, false),
    ...(facingDown ? frontHead(top) : backHead(top)),
  ];
}

function sideLeg(x: number, hip: number, near: boolean): Shape[] {
  const ground = AVATAR_FEET.y;
  return [
    rect(x, hip, 2, ground - 1 - hip, "cloth", near ? 2 : 1),
    rect(x, ground - 1, 2, 1, "ink", near ? 2 : 1),
    rect(x, ground, 3, 1, "ink", 1),
  ];
}

function rightFacingBody(motion: Motion): Shape[] {
  const top = 1 - motion.bob;
  const hip = HIP_ROW - motion.bob;
  const stride = motion.leftLegForward * WALK_SIDE_STRIDE;
  const armSwing = motion.leftLegForward * WALK_ARM_SWING;
  const torsoTop = top + HEAD_HEIGHT;
  return [
    ...sideLeg(7 + stride, hip, false),
    ...sideLeg(7 - stride, hip, true),
    rect(5, torsoTop, 6, 6, "jacket", 0),
    rect(6, torsoTop, 4, 5, "jacket", 2),
    rect(6, torsoTop, 1, 5, "jacket", 3),
    rect(7 + armSwing, torsoTop, 2, 5, "jacket", 1),
    pixel(7 + armSwing, torsoTop, "jacket", 3),
    rect(7 + armSwing, torsoTop + 5, 2, 1, "skin", 2),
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
