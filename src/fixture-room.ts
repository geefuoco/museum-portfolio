import { galleryArchitecture } from "./core/architecture";
import { AVATAR_FEET, avatarShapes } from "./core/avatar";
import { curiosityShapes, isCuriosityKind } from "./core/curiosities";
import type { Point } from "./core/geometry";
import { floorPool, windowBeam, type Lighting } from "./core/lighting";
import {
  barrelPlant,
  castShadow,
  floorBench,
  pedestal,
  pedestalTop,
  receptionDesk,
  ropedEnclosure,
  sideBench,
  signStand,
} from "./core/furniture";
import { createFrame, drawShapes, type MaterialFrame, type Shape } from "./core/raster";

export const FIXTURE_WIDTH = 320;
export const FIXTURE_HEIGHT = 180;

export const WINDOW_CENTRES: readonly number[] = [55, 107, 212, 264];
export const WINDOW_TOP = 12;
export const WINDOW_SIZE = { width: 20, height: 14 } as const;
export const ARCH_SPAN = { left: 137, right: 183 } as const;
export const BACK_WALL = { top: 13, wainscotTop: 30, floorTop: 45 } as const;
export const ROOM_BOUNDS = { left: 9, right: 311, top: 8, bottom: 170, chamfer: 19 } as const;
export const BOTTOM_DOOR = { left: 144, right: 176 } as const;
const SIDE_WALL_DEPTH = 15;

export const PEDESTALS: readonly { at: Point; holds: string }[] = [
  { at: { x: 57, y: 71 }, holds: "crown" },
  { at: { x: 105, y: 98 }, holds: "crystal" },
  { at: { x: 210, y: 79 }, holds: "skull" },
  { at: { x: 262, y: 74 }, holds: "armillary" },
  { at: { x: 263, y: 119 }, holds: "amphora" },
];
export const PEDESTAL_TOPS: Readonly<Record<string, Point>> = Object.fromEntries(
  PEDESTALS.map((stand) => [stand.holds, pedestalTop(stand.at)]),
);
export const ROPED_PEDESTALS: readonly string[] = ["crown", "crystal", "armillary", "amphora"];
export const SIDE_BENCHES: readonly Point[] = [
  { x: 23, y: 98 },
  { x: 296, y: 100 },
];
export const FLOOR_BENCHES: readonly Point[] = [
  { x: 74, y: 157 },
  { x: 243, y: 157 },
];
export const SIGN_STANDS: readonly Point[] = [
  { x: 70, y: 137 },
  { x: 230, y: 93 },
];
export const BARREL_PLANT: Point = { x: 26, y: 163 };
export const RECEPTION_DESK: Point = { x: 179, y: 140 };
export const AVATAR_STANDS_AT: Point = { x: 182, y: 120 };

const DAYLIGHT_AMBIENT = 0;
const DAYLIGHT_WARMTH = { strength: 0.65, ramps: ["parquet", "plaster"] } as const;
const WINDOW_SHAFT_BANDS = [
  { reach: 72, spread: 12, strength: 1.2, lights: ["parquet", "plaster", "wood"] },
  { reach: 72, spread: 12, strength: 1, lights: ["parquet"] },
] as const;
const PEDESTAL_POOL = {
  below: 12,
  size: { width: 56, height: 30, rim: 0.3 },
  strength: 2.2,
  warmth: 1.5,
} as const;

function drawArchitecture(frame: MaterialFrame): void {
  drawShapes(
    frame,
    galleryArchitecture({
      width: FIXTURE_WIDTH,
      height: FIXTURE_HEIGHT,
      room: ROOM_BOUNDS,
      backWall: BACK_WALL,
      sideWallDepth: SIDE_WALL_DEPTH,
      windows: { centres: WINDOW_CENTRES, top: WINDOW_TOP, ...WINDOW_SIZE },
      arch: ARCH_SPAN,
      bottomDoor: BOTTOM_DOOR,
    }),
  );
}

function drawFurniture(frame: MaterialFrame): void {
  for (const at of SIDE_BENCHES) {
    castShadow(frame, { x: at.x - 6, y: at.y + 9, width: 15, height: 9 });
  }
  for (const at of FLOOR_BENCHES) {
    castShadow(frame, { x: at.x - 16, y: at.y + 1, width: 34, height: 7 });
  }
  for (const foot of SIGN_STANDS) {
    castShadow(frame, { x: foot.x - 5, y: foot.y - 3, width: 12, height: 5 });
  }
  castShadow(frame, { x: BARREL_PLANT.x - 7, y: BARREL_PLANT.y - 3, width: 16, height: 6 });
  castShadow(frame, {
    x: RECEPTION_DESK.x - 1,
    y: RECEPTION_DESK.y + 20,
    width: 33,
    height: 8,
  });
  for (const { at } of PEDESTALS) {
    castShadow(frame, { x: at.x - 12, y: at.y + 9, width: 27, height: 9 });
  }
  const pieces: { footY: number; shapes: Shape[] }[] = [
    ...SIDE_BENCHES.map((at) => ({ footY: at.y + 16, shapes: sideBench(at) })),
    ...FLOOR_BENCHES.map((at) => ({ footY: at.y + 5, shapes: floorBench(at) })),
    ...SIGN_STANDS.map((foot) => ({ footY: foot.y, shapes: signStand(foot) })),
    { footY: BARREL_PLANT.y, shapes: barrelPlant(BARREL_PLANT) },
    { footY: RECEPTION_DESK.y + 24, shapes: receptionDesk(RECEPTION_DESK) },
    ...PEDESTALS.map(({ at, holds }) => {
      if (!ROPED_PEDESTALS.includes(holds)) {
        return { footY: at.y + 14, shapes: pedestal(at) };
      }
      const enclosure = ropedEnclosure(at);
      return {
        footY: at.y + 21,
        shapes: [...enclosure.behind, ...pedestal(at), ...enclosure.inFront],
      };
    }),
  ];
  pieces.sort((a, b) => a.footY - b.footY);
  for (const piece of pieces) {
    drawShapes(frame, piece.shapes);
  }
}

function drawCuriosities(frame: MaterialFrame): void {
  for (const stand of PEDESTALS) {
    const top = PEDESTAL_TOPS[stand.holds];
    if (top && isCuriosityKind(stand.holds)) {
      drawShapes(frame, curiosityShapes(stand.holds), top);
    }
  }
}

function avatarTopLeft(): Point {
  return { x: AVATAR_STANDS_AT.x - AVATAR_FEET.x, y: AVATAR_STANDS_AT.y - AVATAR_FEET.y };
}

export function fixtureRoomFrame(): MaterialFrame {
  const frame = createFrame(FIXTURE_WIDTH, FIXTURE_HEIGHT);
  drawArchitecture(frame);
  drawFurniture(frame);
  drawCuriosities(frame);
  drawShapes(frame, avatarShapes({ facing: "down", walkPhase: null }), avatarTopLeft());
  return frame;
}

export function fixtureRoomLighting(): Lighting {
  const shafts = WINDOW_CENTRES.flatMap((centre) =>
    WINDOW_SHAFT_BANDS.map((band) =>
      windowBeam(
        {
          left: centre - WINDOW_SIZE.width / 2,
          right: centre + WINDOW_SIZE.width / 2,
          sill: WINDOW_TOP + WINDOW_SIZE.height,
        },
        band,
      ),
    ),
  );
  const pools = PEDESTALS.map(({ at }) => ({
    ...floorPool(
      { x: at.x, y: at.y + PEDESTAL_POOL.below },
      PEDESTAL_POOL.size,
      PEDESTAL_POOL.strength,
      ["parquet"],
    ),
    warmth: PEDESTAL_POOL.warmth,
  }));
  return {
    ambient: DAYLIGHT_AMBIENT,
    lamps: pools,
    beams: shafts,
    warmth: DAYLIGHT_WARMTH,
  };
}
