import { offsetShape, type Shape } from "./raster";
import { TRACED_AMPHORA_SIZE, tracedAmphora } from "./traced/amphora";
import { TRACED_ARMILLARY_SIZE, tracedArmillary } from "./traced/armillary";
import { TRACED_CROWN_SIZE, tracedCrown } from "./traced/crown";
import { TRACED_CRYSTAL_SIZE, tracedCrystal } from "./traced/crystal";
import { TRACED_SKULL_SIZE, tracedSkull } from "./traced/skull";
import { ellipseCells, star } from "./sculpt";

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

function crown(): Shape[] {
  return [
    offsetShape(tracedCrown(), {
      x: -Math.floor(TRACED_CROWN_SIZE.width / 2),
      y: -TRACED_CROWN_SIZE.height + 2,
    }),
    ...star(-8, -34, 2),
    ...star(9, -36, 2),
  ];
}

function crystal(): Shape[] {
  return [
    offsetShape(tracedCrystal(), { x: -24, y: -TRACED_CRYSTAL_SIZE.height + 1 }),
    ...star(-21, -35, 2),
    ...star(20, -35, 2),
    ...star(-12, -44, 1),
    ...star(14, -40, 1),
  ];
}

function skull(): Shape[] {
  return [
    ...contactShadow(9),
    offsetShape(tracedSkull(), { x: -22, y: -TRACED_SKULL_SIZE.height }),
  ];
}

function armillary(): Shape[] {
  return [
    ...contactShadow(10),
    offsetShape(tracedArmillary(), { x: -19, y: -TRACED_ARMILLARY_SIZE.height }),
  ];
}

function amphora(): Shape[] {
  return [
    ...contactShadow(9),
    offsetShape(tracedAmphora(), { x: -19, y: -TRACED_AMPHORA_SIZE.height + 1 }),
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
