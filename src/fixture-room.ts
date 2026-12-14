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
  ninefoldShades,
  overlayFiveShadeWorld,
  type MaterialFrame,
  type Shape,
} from "./core/raster";

export const FIXTURE_WIDTH = 640;
export const FIXTURE_HEIGHT = 360;

export const WINDOW_CENTRES: readonly number[] = [110, 214, 424, 528];
export const WINDOW_TOP = 26;
export const WINDOW_SIZE = { width: 40, height: 28 } as const;
export const ARCH_SPAN = { left: 274, right: 366 } as const;
export const BACK_WALL = { top: 26, wainscotTop: 72, floorTop: 102 } as const;
const PAINTING_CANVAS = { width: 48, height: 32 } as const;
const HUNG_PAINTINGS: readonly { at: Point; painting: Painting }[] = [
  { at: { x: 136, y: 28 }, painting: (width, height) => lifePainting(width, height, 6, 93) },
  { at: { x: 448, y: 28 }, painting: tutorPainting },
];
export const ROOM_BOUNDS = { left: 18, right: 622, top: 16, bottom: 340, chamfer: 38 } as const;
export const BOTTOM_DOOR = { left: 288, right: 352 } as const;
const SIDE_WALL_DEPTH = 30;

function belowWindow(window: number, offset: Point): Point {
  const centre = WINDOW_CENTRES[window];
  if (centre === undefined) {
    throw new Error(`The back wall has no window ${window}`);
  }
  return { x: Math.round(centre) + offset.x, y: BACK_WALL.floorTop + offset.y };
}

function half(point: Point): Point {
  return { x: point.x / 2, y: point.y / 2 };
}

function twice(point: Point): Point {
  return { x: point.x * 2, y: point.y * 2 };
}

export const PEDESTALS: readonly { at: Point; holds: string }[] = [
  { at: belowWindow(0, { x: 0, y: 58 }), holds: "crown" },
  { at: belowWindow(1, { x: 0, y: 124 }), holds: "crystal" },
  { at: belowWindow(2, { x: 0, y: 74 }), holds: "skull" },
  { at: belowWindow(3, { x: 0, y: 62 }), holds: "armillary" },
  { at: belowWindow(3, { x: 0, y: 150 }), holds: "amphora" },
];
export const PEDESTAL_TOPS: Readonly<Record<string, Point>> = Object.fromEntries(
  PEDESTALS.map((stand) => [stand.holds, twice(pedestalTop(half(stand.at)))]),
);
export const ROPED_PEDESTALS: readonly string[] = ["crown", "crystal", "armillary", "amphora"];
export const SIDE_BENCHES: readonly Point[] = [
  { x: 46, y: 192 },
  { x: 594, y: 192 },
];
export const FLOOR_BENCHES: readonly Point[] = [
  { x: 148, y: 312 },
  { x: 486, y: 312 },
];
export const SIGN_STANDS: readonly Point[] = [{ x: 140, y: 288 }, belowWindow(2, { x: 38, y: 96 })];
export const BARREL_PLANT: Point = { x: 52, y: 326 };
export const RECEPTION_DESK: Point = { x: 358, y: 278 };
export const AVATAR_STANDS_AT: Point = { x: 364, y: 240 };

const DAYLIGHT_AMBIENT = 0;
const DAYLIGHT_WARMTH = { strength: 0.65, ramps: ["parquet", "plaster"] } as const;
const WINDOW_PANES = { columns: 2, rows: 2, mullion: 3 } as const;
const DAYLIGHT_SUN = {
  sun: { sideways: 0, forwards: 1, spread: 0.3 },
  floorStrength: 6,
  airStrength: 0,
  floorRamps: ["parquet"],
  warmth: 2,
  airWarmth: 1,
  airHaze: 0.75,
  airRamps: ["plaster", "wood", "parquet"],
} as const;
const DAYLIGHT_SPOTLIGHT_POOL = {
  belowCentre: 24,
  radius: 48,
  squash: 0.45,
  strength: 3,
  rim: 0.3,
  ring: 2.5,
  warmth: 3,
  lights: ["parquet"],
} as const;
const DAYLIGHT_SPOTLIGHT_ON_DISPLAY = {
  radius: 32,
  strength: 2,
  rim: 0.5,
  lights: RAMP_NAMES.filter((ramp) => ramp !== "parquet"),
} as const;

function fiveShadeLayer(frame: MaterialFrame, draw: (world: MaterialFrame) => void): void {
  const world = createFrame(FIXTURE_WIDTH / DETAIL_SCALE, FIXTURE_HEIGHT / DETAIL_SCALE);
  draw(world);
  overlayFiveShadeWorld(frame, world);
}

function drawArchitecture(world: MaterialFrame): void {
  drawShapes(
    world,
    galleryArchitecture({
      width: FIXTURE_WIDTH / 2,
      height: FIXTURE_HEIGHT / 2,
      room: {
        left: ROOM_BOUNDS.left / 2,
        right: ROOM_BOUNDS.right / 2,
        top: ROOM_BOUNDS.top / 2,
        bottom: ROOM_BOUNDS.bottom / 2,
        chamfer: ROOM_BOUNDS.chamfer / 2,
      },
      backWall: {
        top: BACK_WALL.top / 2,
        wainscotTop: BACK_WALL.wainscotTop / 2,
        floorTop: BACK_WALL.floorTop / 2,
      },
      sideWallDepth: SIDE_WALL_DEPTH / 2,
      windows: {
        centres: WINDOW_CENTRES.map((centre) => centre / 2),
        top: WINDOW_TOP / 2,
        width: WINDOW_SIZE.width / 2,
        height: WINDOW_SIZE.height / 2,
      },
      arch: { left: ARCH_SPAN.left / 2, right: ARCH_SPAN.right / 2 },
      bottomDoor: { left: BOTTOM_DOOR.left / 2, right: BOTTOM_DOOR.right / 2 },
    }),
  );
}

function drawHangings(world: MaterialFrame): void {
  const canvas = { width: PAINTING_CANVAS.width / 2, height: PAINTING_CANVAS.height / 2 };
  for (const { at, painting } of HUNG_PAINTINGS) {
    drawShapes(world, wallHanging(painting, canvas).shapes, half(at));
  }
}

function shadow(frame: MaterialFrame, x: number, y: number, width: number, height: number): void {
  castShadow(frame, { x: x * 2, y: y * 2, width: width * 2, height: height * 2 }, 2);
}

function drawShadows(frame: MaterialFrame): void {
  for (const at of SIDE_BENCHES.map(half)) {
    shadow(frame, at.x - 6, at.y + 9, 15, 9);
  }
  for (const at of FLOOR_BENCHES.map(half)) {
    shadow(frame, at.x - 16, at.y + 1, 34, 7);
  }
  for (const foot of SIGN_STANDS.map(half)) {
    shadow(frame, foot.x - 5, foot.y - 3, 12, 5);
  }
  const plant = half(BARREL_PLANT);
  shadow(frame, plant.x - 7, plant.y - 3, 16, 6);
  const desk = half(RECEPTION_DESK);
  shadow(frame, desk.x - 1, desk.y + 20, 33, 8);
  for (const at of PEDESTALS.map((stand) => half(stand.at))) {
    shadow(frame, at.x - 12, at.y + 9, 27, 9);
  }
}

function drawFurniture(world: MaterialFrame): void {
  const desk = half(RECEPTION_DESK);
  const plant = half(BARREL_PLANT);
  const pieces: { footY: number; shapes: Shape[] }[] = [
    ...SIDE_BENCHES.map(half).map((at) => ({ footY: at.y + 16, shapes: sideBench(at) })),
    ...FLOOR_BENCHES.map(half).map((at) => ({ footY: at.y + 5, shapes: floorBench(at) })),
    ...SIGN_STANDS.map(half).map((foot) => ({ footY: foot.y, shapes: signStand(foot) })),
    { footY: plant.y, shapes: barrelPlant(plant) },
    { footY: desk.y + 24, shapes: receptionDesk(desk) },
    ...PEDESTALS.map(({ at: native, holds }) => {
      const at = half(native);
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
    drawShapes(world, piece.shapes);
  }
}

function drawCuriosities(world: MaterialFrame): void {
  for (const stand of PEDESTALS) {
    const top = PEDESTAL_TOPS[stand.holds];
    if (top && isCuriosityKind(stand.holds)) {
      drawShapes(world, curiosityShapes(stand.holds), half(top));
    }
  }
}

function drawAvatar(frame: MaterialFrame): void {
  const topLeft = {
    x: AVATAR_STANDS_AT.x - AVATAR_FEET.x,
    y: AVATAR_STANDS_AT.y - AVATAR_FEET.y,
  };
  drawShapes(frame, ninefoldShades(avatarShapes({ facing: "down", walkPhase: null })), topLeft);
}

export function fixtureRoomFrame(): MaterialFrame {
  const frame = createFrame(FIXTURE_WIDTH, FIXTURE_HEIGHT);
  fiveShadeLayer(frame, (world) => {
    drawArchitecture(world);
    drawHangings(world);
  });
  drawShadows(frame);
  fiveShadeLayer(frame, (world) => {
    drawFurniture(world);
    drawCuriosities(world);
  });
  drawAvatar(frame);
  return frame;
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
