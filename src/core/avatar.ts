import type { Point } from "./geometry";
import type { Lamp } from "./lighting";
import type { Material, RampName, Shade } from "./palette";
import type { Shape } from "./raster";
import { ellipse, pattern } from "./shapes";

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
const HEAD_HEIGHT = 20;
const TORSO_HEIGHT = 12;
const SHOE_HEIGHT = 3;

const OUTLINE: Material = { ramp: "ink", shade: 2 };

function shadesOf(ramp: RampName, shadeByCharacter: Readonly<Record<string, Shade>>) {
  const legend: Record<string, Material> = {};
  for (const [character, shade] of Object.entries(shadeByCharacter)) {
    legend[character] = { ramp, shade };
  }
  return legend;
}

const LEGEND: Readonly<Record<string, Material>> = {
  O: OUTLINE,
  E: { ramp: "ink", shade: 0 },
  S: { ramp: "ink", shade: 4 },
  ...shadesOf("hair", { A: 2, B: 3, C: 4, D: 5, F: 6, G: 7, H: 8 }),
  ...shadesOf("skin", { a: 3, b: 4, c: 5, d: 6, e: 7, f: 8 }),
  ...shadesOf("jacket", { j: 2, k: 3, l: 4, J: 5, K: 6, L: 7 }),
  ...shadesOf("cloth", { "4": 2, "5": 3, "6": 4, "7": 5, "8": 6, "9": 7 }),
  ...shadesOf("marble", { u: 3, x: 4, y: 6, z: 7, Z: 8, w: 8 }),
  r: { ramp: "rose", shade: 7 },
  M: { ramp: "velvet", shade: 1 },
  t: { ramp: "velvet", shade: 5 },
};

const HAIR_CROWN = [
  "........OO.OOO.OO.......",
  ".....OOGHGOHGGOGGFOO....",
  "....OGHHGGGHHGGGGGFFO...",
  "...OGHHGDGGGHHGGDGGFDO..",
  "..OGHGGDGGGGHGGGGDGGFDO.",
  ".OGHGGDGGGGDGGGGDGGGFDDO",
  ".OGGGDGGGGDGGGGGDGGGFDDO",
  "OGGGDGGGGDGGGGGDGGGGFDCO",
  "OGGDGGGGDGGGGGGGGDGGFDCO",
];

const FRONT_HEAD = [
  ...HAIR_CROWN,
  "OGGDbbGDbbbGDbbbbGDbbDCO",
  "OGFcddeddddddddddddcbDCO",
  "OGcddddwEddedddwEdddcDCO",
  "OGcddddEEddddddEEdddcDCO",
  "ObcddddEEddddddEEddddcbO",
  "ObcddrrddddMMddddrrddcbO",
  ".ObcdddddddttdddddddcbO.",
  "..ObcddddddddddddddcbO..",
  "...ObbcddddddddddcbaO...",
  "....ObbcccccccccbaaO....",
  "......OOOOOOOOOOOO......",
];

const BACK_HEAD = [
  ...HAIR_CROWN,
  "OGGGFGGGGFGGGGFGGGGGFDCO",
  "OGGGGFGGGGGFGGGGFGGGFDCO",
  "OGGGFGGGGFGGGGGFGGGFDCCO",
  "OGGFGGGGFGGGGGFGGGGDDCCO",
  "OcFGGGFGGGGGGFGGGGDDCCbO",
  "ObFGGFGGGGGFGGGGDDDCCCaO",
  ".OFGFGGGGFGGGGGDDDCCCCO.",
  "..OFGGGFGGGGDDDDCCCCCO..",
  "...OCDDDcbbbbbbcDDCCO...",
  "....OCDcbbbbbbbbcDCO....",
  "......OOOOOOOOOOOO......",
];

const SIDE_HEAD = [
  "........OO.OOO.OO.......",
  ".....OOGHGOHGGOGGFOO....",
  "....OGHHGGGHHGGGGGFFO...",
  "...OGHHGDGGGHHGGDGGFDO..",
  "..OGHGGDGGGGHGGGGDGGFDO.",
  ".OGHGGDGGGGDGGGGDGGGFDDO",
  ".OGGGDGGGGDGGGGGDGGGFDDO",
  "OGGGDGGGGDGGGGGDGGGGFDCO",
  "OGGDGGGGDGGGGGGGGDGGFDCO",
  "OGGGFGGGGFGGGGFbbFbbFbbO",
  "OGGFGGGGFGGGGFcddedddddO",
  "OGFGGGFGGGbcFdddddddwEdO",
  "OGGFGGFGGbccddddddddEEdO",
  "OCGFGGFGGGbaddddddddEEdO",
  ".OCDGGFGGGGbdddddddrrddO",
  ".OCDDGFGGGcdddddddddtdO.",
  "..OCDDGGFGbcdddddddddO..",
  "...OCDDCabbcccccccbbO...",
  "....OCDCabbccccccbaO....",
  "......OOOOOOOOOOOO......",
];

const FRONT_TORSO = [
  "OLKLLKabbaKLLlkO",
  "OLKJKLKbbKLKJlkO",
  "OLKJJKLKKLKJJlkO",
  "OLKJJwJJJJwJJlkO",
  "OLKJJwJJJJwJJlkO",
  "OLKJJzJJJJzJJlkO",
  "OKKJJJJJJJJJJlkO",
  "OKJllllllllllkkO",
  "OKJlJJJJJJJJlJkO",
  "OKJlJJJJJJJJlJkO",
  "OJJllllllllllJkO",
  "OkllllllllllllkO",
];

const BACK_TORSO = [
  "OLKKJJJJJJJJJlkO",
  "OLKllJJJJJJllJkO",
  "OLKJlJJJJJJlJlkO",
  "OLKJJlllllllJlkO",
  "OLKJJJJJJJJJJlkO",
  "OLKJJJJJJJJJJlkO",
  "OKKJJJJJJJJJJlkO",
  "OKKJJJJJJJJJJlkO",
  "OKJJJJJJJJJJJlkO",
  "OJJJJJJJJJJJJlkO",
  "OJJJJJJJJJJJJlkO",
  "OkllllllllllllkO",
];

const SIDE_TORSO = [
  "OLKKJJJJJJJJlO",
  "OLKJJJJJJJJJlO",
  "OLKJJJJJJJJwlO",
  "OLKJJJJJJJJwlO",
  "OLKJJJJJJJJzlO",
  "OKKJJJJJJJJJlO",
  "OKKJJJJJJJJJlO",
  "OKJJJJJlllllkO",
  "OKJJJJJlJJJJkO",
  "OKJJJJJlJJJJkO",
  "OKJJJJJlllllkO",
  "OkllllllllllkO",
];

interface Limb {
  head: readonly string[];
  middle: string;
  middleLength: number;
  foot: readonly string[];
}

const LIT_ARM: Limb = {
  head: ["..OK", ".OLK", "OLKJ", "OLKJ"],
  middle: "OKJJ",
  middleLength: 3,
  foot: ["OKJl", "OllO", "OdcO", "OcbO", ".OO."],
};

const SHADED_ARM: Limb = {
  head: ["JO..", "JlO.", "JJlO", "JJlO"],
  middle: "JlkO",
  middleLength: 3,
  foot: ["lkjO", "OjjO", "OcbO", "ObaO", ".OO."],
};

const SIDE_ARM: Limb = {
  head: [".JJJ.", "OLKJO", "OLKJO", "OKKJO"],
  middle: "OKJlO",
  middleLength: 3,
  foot: ["OKJlO", "OllkO", "OdcbO", "OcbaO", ".OOO."],
};

const LIT_LEG = { top: "O6665O", middle: "O8776O", hem: "O7665O" };
const SHADED_LEG = { top: "O5554O", middle: "O6654O", hem: "O5544O" };
const NEAR_SIDE_LEG = LIT_LEG;
const FAR_SIDE_LEG = { top: "O5544O", middle: "O5544O", hem: "O5444O" };

const LIT_SHOE = ["OZZzzyO", "OZzyyxO", "OSSSSSO"];
const SHADED_SHOE = ["OzzyyxO", "OyyxxuO", "OSSSSSO"];
const NEAR_SIDE_SHOE = ["OZZzzyO.", "OZzzyyxO", "OSSSSSSO"];
const FAR_SIDE_SHOE = ["OyyxxuO.", "OyxxuuuO", "OSSSSSSO"];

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
    sprite(4, top, SIDE_HEAD),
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
