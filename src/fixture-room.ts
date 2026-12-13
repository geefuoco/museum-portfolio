import { galleryArchitecture } from "./core/architecture";
import { AVATAR_FEET, avatarShapes } from "./core/avatar";
import { curiosityShapes, isCuriosityKind } from "./core/curiosities";
import type { Point } from "./core/geometry";
import { sunlitWindow, type Lighting } from "./core/lighting";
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

export const WINDOW_CENTRES: readonly number[] = [41, 121, 199, 279];
export const WINDOW_TOP = 12;
export const WINDOW_SIZE = { width: 18, height: 14 } as const;
export const ARCH_SPAN = { left: 137, right: 183 } as const;
export const BACK_WALL = { top: 13, wainscotTop: 48, floorTop: 63 } as const;
const PAINTING_CANVAS = { width: 44, height: 26 } as const;
const HUNG_PAINTINGS: readonly { at: Point; painting: Painting }[] = [
  { at: { x: 57, y: 15 }, painting: lifePainting },
  { at: { x: 213, y: 15 }, painting: tutorPainting },
];
export const ROOM_BOUNDS = { left: 9, right: 311, top: 8, bottom: 170, chamfer: 19 } as const;
export const BOTTOM_DOOR = { left: 144, right: 176 } as const;
const SIDE_WALL_DEPTH = 15;

export const PEDESTALS: readonly { at: Point; holds: string }[] = [
  { at: { x: 48, y: 68 }, holds: "crown" },
  { at: { x: 105, y: 106 }, holds: "crystal" },
  { at: { x: 200, y: 70 }, holds: "skull" },
  { at: { x: 272, y: 68 }, holds: "armillary" },
  { at: { x: 270, y: 120 }, holds: "amphora" },
];
export const PEDESTAL_TOPS: Readonly<Record<string, Point>> = Object.fromEntries(
  PEDESTALS.map((stand) => [stand.holds, pedestalTop(stand.at)]),
);
export const ROPED_PEDESTALS: readonly string[] = ["crown", "crystal", "armillary", "amphora"];
export const SIDE_BENCHES: readonly Point[] = [
  { x: 23, y: 98 },
  { x: 298, y: 100 },
];
export const FLOOR_BENCHES: readonly Point[] = [
  { x: 74, y: 157 },
  { x: 243, y: 157 },
];
export const SIGN_STANDS: readonly Point[] = [
  { x: 70, y: 137 },
  { x: 220, y: 86 },
];
export const BARREL_PLANT: Point = { x: 26, y: 163 };
export const RECEPTION_DESK: Point = { x: 179, y: 140 };
export const AVATAR_STANDS_AT: Point = { x: 182, y: 120 };

const DAYLIGHT_AMBIENT = 0;
const DAYLIGHT_WARMTH = { strength: 0.65, ramps: ["parquet", "plaster"] } as const;
const WINDOW_PANES = { columns: 2, rows: 2, mullion: 1.5 } as const;
const DAYLIGHT_SUN = {
  sun: { sideways: 0.5, forwards: 1.3 },
  floorStrength: 2.5,
  airStrength: 1,
  floorRamps: ["parquet"],
  airRamps: ["plaster", "wood", "parquet"],
  warmth: 2,
  airWarmth: 1,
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
  return {
    ambient: DAYLIGHT_AMBIENT,
    lamps: [],
    beams: sunlit,
    warmth: DAYLIGHT_WARMTH,
  };
}
