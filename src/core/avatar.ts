import type { Point } from "./geometry";
import type { Lamp } from "./lighting";
import type { Material } from "./palette";
import type { Shape } from "./raster";
import { ellipse, pattern, tones } from "./shapes";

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

const TOP_ROW = 3;
const HEAD_HEIGHT = 22;
const TORSO_HEIGHT = 12;
const SHOE_HEIGHT = 3;

const INK: Material = { ramp: "ink", shade: 0 };

const LEGEND: Readonly<Record<string, Material>> = {
  O: INK,
  E: INK,
  S: { ramp: "ink", shade: 1 },
  ...tones("hair", "abcde"),
  ...tones("skin", "01234"),
  ...tones("jacket", "kqjJL"),
  ...tones("cloth", "56789"),
  ...tones("marble", "uxyzZ"),
  w: { ramp: "marble", shade: 4 },
  n: { ramp: "skin", shade: 1 },
  r: { ramp: "rose", shade: 4 },
  m: { ramp: "velvet", shade: 0 },
  t: { ramp: "velvet", shade: 3 },
};

const HAIR_CROWN = [
  "........aa.aaa.aa.......",
  "......aadeaddeeacbO.....",
  "....aadeeedddeedccbO....",
  "...adeeeedddddeddccbO...",
  "..adeeeddddcdddddccbbO..",
  "..adeeddddcddddcdcccbO..",
  ".addeddddcdddddcddccbbO.",
  ".adddddcddddddcdddcccbO.",
  "adddddcdddddcdddddccbcbO",
];

const FRONT_HEAD = [
  ...HAIR_CROWN,
  "adddd2ddddd2dddd2dcbcbbO",
  "adcd222cd2222cc222c2bbbO",
  "adcb4433333333333332bbaO",
  "adcb43bb3333333bb332bbaO",
  "adcb443wE333333wE332bbaO",
  "1323433EE333333EE332212O",
  "1323333EE333233EE332212O",
  ".1333rr3333333333rr221O.",
  "..13333333mmmm3333322O..",
  "...13333333tt33333322O..",
  "...13333333333333222O...",
  "....133333333332222O....",
  "......11111OOOOOOO......",
];

const BACK_HEAD = [
  ...HAIR_CROWN,
  "adeddddcdddddcddddcccbbO",
  "addddddcddddddcdddcccbbO",
  "adddddcdddddddcddccccbaO",
  "addddcddddddddcdcccccbaO",
  "adcddcdddddddcddccccbbaO",
  "132cdcddddddcdcccccbb21O",
  "132ccdcddddcdcccccbbb21O",
  ".13cccdcdddcdccccbbbb1O.",
  "..accccdcdccdcccbbbbbO..",
  "...abccccbcccbccbbbbO...",
  "...abbcb2bcbb2bcbbbaO...",
  "....aabb2222222bbbaO....",
  "......aa1222222aOO......",
];

const SIDE_HEAD = [
  ".......aa.aaa.aa.......",
  ".....aadeaddeeacbO.....",
  "...aadeeedddeedccbO....",
  "..adeeeedddddeddccbO...",
  ".adeeeddddcdddddccbbO..",
  ".adeeddddcddddcdcccbO..",
  "addeddddcdddddcddccbbO.",
  "adddddcddddddcdddcccbO.",
  "addddcdddddcdddddccbcO.",
  "addddcdddddcddd2dd2cdO.",
  "adddcdddcdddc22d222c3O.",
  "addcdddcdcb4333333333O.",
  "adcddcdcdcb4333bbb333O.",
  "adcdcdb1324333333wE33O.",
  "adcdcdb1224333333EE33OO",
  "adcdcbb1323333333EE333O",
  ".adcbbb13323333rr3333O.",
  "..adbbb123333333333m3O.",
  "...abb1223333333333mO..",
  "....a12223333333333O...",
  ".....1122233333332O....",
  "......1111OOOOOOOO.....",
];

const FRONT_TORSO = [
  "OJLLJJnnnnJJjjqO",
  "OLJjJLJnnJLjjjqO",
  "OLJjjJLJJLjjjqqO",
  "OLJjjwjjjjwjjqqO",
  "OLJjjwjjjjwjjqqO",
  "OLJjjwjjjjwjjqkO",
  "OJJjjjjjjjjjjqkO",
  "OJjqqqqqqqqqqjkO",
  "OJjqJJJJJJJJqjkO",
  "OJjqjjjjjjjjqjkO",
  "OJjqqqqqqqqqqjkO",
  "OqqqqqqqqqqqqkkO",
];

const BACK_TORSO = [
  "OJLLJJjjjjjjjqqO",
  "OLJJLJJjjjJjjjqO",
  "OLJqJjjjjjjqjqqO",
  "OLJjqJjjjjqjjjqO",
  "OLJjjqqqqqqjjjqO",
  "OLJjjjjjjjjjjqqO",
  "OJJjjjjjjjjjjqkO",
  "OJJjjjjjjjjjjqkO",
  "OJjjjjjjqjjjjqkO",
  "OJjjjjjqjjjjjqkO",
  "OJjjjjjjjjjjjqkO",
  "OqqqqqqqqqqqqkkO",
];

const SIDE_TORSO = [
  "OLLJjjjjjjJjqO",
  "OLJLJjjjjJjjqO",
  "OLJjLJjjjjjwqO",
  "OLJjjLjjjjjwqO",
  "OLJjjjjjjjjwqO",
  "OJJjjjjjjjjjqO",
  "OJJjjjjjjjjjqO",
  "OJjjjjjqqqqqqO",
  "OJjjjjjqJJJjkO",
  "OJjjjjjqjjjjkO",
  "OJjjjjjqqqqqkO",
  "OqqqqqqqqqqqkO",
];

interface Limb {
  head: readonly string[];
  middle: string;
  middleLength: number;
  foot: readonly string[];
}

const LIT_ARM: Limb = {
  head: ["..OJ", ".OLJ", "OLJj", "OLJj"],
  middle: "OJjj",
  middleLength: 3,
  foot: ["OJjq", "OqqO", "O43O", "O32O", ".OO."],
};

const SHADED_ARM: Limb = {
  head: ["jO..", "jqO.", "jjqO", "jjqO"],
  middle: "jqqO",
  middleLength: 3,
  foot: ["qqkO", "OkkO", "O32O", "O21O", ".OO."],
};

const SIDE_ARM: Limb = {
  head: [".kkk.", "OLJjO", "OLJjO", "OJJjO"],
  middle: "OJjqO",
  middleLength: 3,
  foot: ["OJjqO", "OqqkO", "O432O", "O321O", ".OOO."],
};

const LIT_LEG = { top: "O6665O", middle: "O8987O", hem: "O7776O" };
const SHADED_LEG = { top: "O5555O", middle: "O7765O", hem: "O6655O" };
const NEAR_SIDE_LEG = LIT_LEG;
const FAR_SIDE_LEG = { top: "O5555O", middle: "O6655O", hem: "O6555O" };

const LIT_SHOE = ["OZZzzyO", "OZzzyyO", "OSSSSSO"];
const SHADED_SHOE = ["OzzyxxO", "OzyyxxO", "OSSSSSO"];
const NEAR_SIDE_SHOE = ["OZZzzyO.", "OZzzzyyO", "OSSSSSSO"];
const FAR_SIDE_SHOE = ["OyyxxuO.", "OyxxxuuO", "OSSSSSSO"];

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

function sprite(x: number, y: number, rows: readonly string[]): Shape {
  return pattern(x, y, rows, LEGEND);
}

function limbRows(limb: Limb, reach: number): string[] {
  const middle = Array.from({ length: limb.middleLength + reach }, () => limb.middle);
  return [...limb.head, ...middle, ...limb.foot];
}

function swungLimb(limb: Limb, x: number, top: number, swing: number): Shape[] {
  const rows = limbRows(limb, 0);
  return rows.map((row, index) =>
    sprite(x + Math.round((swing * index) / (rows.length - 1)), top + index, [row]),
  );
}

interface Leg {
  top: string;
  middle: string;
  hem: string;
}

function leg(
  x: number,
  hip: number,
  ground: number,
  cloth: Leg,
  shoe: readonly string[],
  shoeShift = -1,
): Shape[] {
  const shoeTop = ground - SHOE_HEIGHT + 1;
  const middle = Array.from({ length: Math.max(0, shoeTop - hip - 2) }, () => cloth.middle);
  return [sprite(x, hip, [cloth.top, ...middle, cloth.hem]), sprite(x + shoeShift, shoeTop, shoe)];
}

function groundShadow(): Shape {
  return ellipse(5, AVATAR_FEET.y - 2, 22, 5, "parquet", 0);
}

function frontBody(motion: Motion, facingDown: boolean): Shape[] {
  const bob = scaled(motion.bob, WALK_BOB);
  const top = TOP_ROW - bob;
  const torsoTop = top + HEAD_HEIGHT;
  const hip = torsoTop + TORSO_HEIGHT;
  const screenLeftForward = (facingDown ? -1 : 1) * motion.stride;
  const legReach = scaled(screenLeftForward, WALK_STEP_REACH);
  const armReach = scaled(-screenLeftForward, WALK_ARM_SWING);
  return [
    ...leg(10, hip, AVATAR_FEET.y + legReach, LIT_LEG, LIT_SHOE),
    ...leg(16, hip, AVATAR_FEET.y - legReach, SHADED_LEG, SHADED_SHOE.map(mirrorRow), 0),
    sprite(8, torsoTop, facingDown ? FRONT_TORSO : BACK_TORSO),
    sprite(4, torsoTop + 1, limbRows(LIT_ARM, armReach)),
    sprite(24, torsoTop + 1, limbRows(SHADED_ARM, -armReach)),
    sprite(4, top, facingDown ? FRONT_HEAD : BACK_HEAD),
  ];
}

function rightFacingBody(motion: Motion): Shape[] {
  const bob = scaled(motion.bob, WALK_BOB);
  const top = TOP_ROW - bob;
  const torsoTop = top + HEAD_HEIGHT;
  const hip = torsoTop + TORSO_HEIGHT;
  const stride = scaled(motion.stride, WALK_SIDE_STRIDE);
  const armSwing = scaled(motion.stride, WALK_ARM_SWING);
  return [
    ...leg(13 + stride, hip, AVATAR_FEET.y, FAR_SIDE_LEG, FAR_SIDE_SHOE, 0),
    ...leg(13 - stride, hip, AVATAR_FEET.y, NEAR_SIDE_LEG, NEAR_SIDE_SHOE, 0),
    sprite(9, torsoTop, SIDE_TORSO),
    ...swungLimb(SIDE_ARM, 13, torsoTop, armSwing),
    sprite(5, top, SIDE_HEAD),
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
