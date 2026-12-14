import { galleryArchitecture } from "./core/architecture";
import { AVATAR_FEET, avatarShapes } from "./core/avatar";
import { curiosityShapes, isCuriosityKind } from "./core/curiosities";
import type { Point } from "./core/geometry";
import { sunlitWindow, type Lighting } from "./core/lighting";
import { RAMP_NAMES } from "./core/palette";
import { lifePainting, tutorPainting } from "./core/paintings";
import { wallHanging, type Painting } from "./core/wall-hangings";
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
import {
  DETAIL_SCALE,
  createFrame,
  drawShapes,
  enlargeFrame,
  type MaterialFrame,
  type Shape,
} from "./core/raster";

export const FIXTURE_WIDTH = 320;
export const FIXTURE_HEIGHT = 180;

export const WINDOW_CENTRES: readonly number[] = [55, 107, 212, 264];
export const WINDOW_TOP = 13;
export const WINDOW_SIZE = { width: 20, height: 14 } as const;
export const ARCH_SPAN = { left: 137, right: 183 } as const;
export const BACK_WALL = { top: 13, wainscotTop: 36, floorTop: 51 } as const;
const PAINTING_CANVAS = { width: 24, height: 16 } as const;
const HUNG_PAINTINGS: readonly { at: Point; painting: Painting }[] = [
  { at: { x: 68, y: 14 }, painting: (width, height) => lifePainting(width, height, 6, 93) },
  { at: { x: 224, y: 14 }, painting: tutorPainting },
];
export const ROOM_BOUNDS = { left: 9, right: 311, top: 8, bottom: 170, chamfer: 19 } as const;
export const BOTTOM_DOOR = { left: 144, right: 176 } as const;
const SIDE_WALL_DEPTH = 15;

function belowWindow(window: number, offset: Point): Point {
  const centre = WINDOW_CENTRES[window];
  if (centre === undefined) {
    throw new Error(`The back wall has no window ${window}`);
  }
  return { x: Math.round(centre) + offset.x, y: BACK_WALL.floorTop + offset.y };
}

export const PEDESTALS: readonly { at: Point; holds: string }[] = [
  { at: belowWindow(0, { x: 0, y: 29 }), holds: "crown" },
  { at: belowWindow(1, { x: 0, y: 62 }), holds: "crystal" },
  { at: belowWindow(2, { x: 0, y: 37 }), holds: "skull" },
  { at: belowWindow(3, { x: 0, y: 31 }), holds: "armillary" },
  { at: belowWindow(3, { x: 0, y: 75 }), holds: "amphora" },
];
export const PEDESTAL_TOPS: Readonly<Record<string, Point>> = Object.fromEntries(
  PEDESTALS.map((stand) => [stand.holds, pedestalTop(stand.at)]),
);
export const ROPED_PEDESTALS: readonly string[] = ["crown", "crystal", "armillary", "amphora"];
export const SIDE_BENCHES: readonly Point[] = [
  { x: 23, y: 96 },
  { x: 297, y: 96 },
];
export const FLOOR_BENCHES: readonly Point[] = [
  { x: 74, y: 156 },
  { x: 243, y: 156 },
];
export const SIGN_STANDS: readonly Point[] = [{ x: 70, y: 144 }, belowWindow(2, { x: 19, y: 48 })];
export const BARREL_PLANT: Point = { x: 26, y: 163 };
export const RECEPTION_DESK: Point = { x: 179, y: 139 };
export const AVATAR_STANDS_AT: Point = { x: 182, y: 120 };

const DAYLIGHT_AMBIENT = 0;
const DAYLIGHT_WARMTH = { strength: 0.65, ramps: ["parquet", "plaster"] } as const;
const WINDOW_PANES = { columns: 2, rows: 2, mullion: 1.5 } as const;
const DAYLIGHT_SUN = {
  sun: { sideways: 0, forwards: 1, spread: 0.3 },
  floorStrength: 3,
  airStrength: 0,
  floorRamps: ["parquet"],
  warmth: 2,
  airWarmth: 1,
  airHaze: 0.75,
  airRamps: ["plaster", "wood", "parquet"],
} as const;
const DAYLIGHT_SPOTLIGHT_POOL = {
  belowCentre: 12,
  radius: 24,
  squash: 0.45,
  strength: 1.5,
  rim: 0.3,
  ring: 1.25,
  warmth: 3,
  lights: ["parquet"],
} as const;
const DAYLIGHT_SPOTLIGHT_ON_DISPLAY = {
  radius: 16,
  strength: 1,
  rim: 0.5,
  lights: RAMP_NAMES.filter((ramp) => ramp !== "parquet"),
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

function drawHangings(frame: MaterialFrame): void {
  for (const { at, painting } of HUNG_PAINTINGS) {
    drawShapes(frame, wallHanging(painting, PAINTING_CANVAS).shapes, at);
  }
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

function avatarDetailTopLeft(): Point {
  return {
    x: AVATAR_STANDS_AT.x * DETAIL_SCALE - AVATAR_FEET.x,
    y: AVATAR_STANDS_AT.y * DETAIL_SCALE - AVATAR_FEET.y,
  };
}

function drawDetail(detail: MaterialFrame): void {
  drawShapes(detail, avatarShapes({ facing: "down", walkPhase: null }), avatarDetailTopLeft());
}

export function fixtureRoomFrame(): MaterialFrame {
  const world = createFrame(FIXTURE_WIDTH, FIXTURE_HEIGHT);
  drawArchitecture(world);
  drawHangings(world);
  drawFurniture(world);
  drawCuriosities(world);
  const detail = enlargeFrame(world, DETAIL_SCALE);
  drawDetail(detail);
  return detail;
}

export function fixtureRoomLighting(): Lighting {
  const sunlit = WINDOW_CENTRES.flatMap((centre) =>
    sunlitWindow(
      {
        left: centre - WINDOW_SIZE.width / 2,
        right: centre + WINDOW_SIZE.width / 2,
        top: WINDOW_TOP,
        sill: WINDOW_TOP + WINDOW_SIZE.height,
        floorLine: BACK_WALL.floorTop,
        panes: WINDOW_PANES,
      },
      DAYLIGHT_SUN,
    ),
  );
  const { belowCentre, ...pool } = DAYLIGHT_SPOTLIGHT_POOL;
  const spotlights = PEDESTALS.flatMap(({ at }) => [
    { ...pool, x: at.x, y: at.y + belowCentre },
    { ...DAYLIGHT_SPOTLIGHT_ON_DISPLAY, x: at.x, y: at.y },
  ]);
  return {
    ambient: DAYLIGHT_AMBIENT,
    lamps: spotlights,
    beams: sunlit,
    warmth: DAYLIGHT_WARMTH,
  };
}
