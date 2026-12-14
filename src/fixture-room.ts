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
  enclosureFootY,
  floorBench,
  floorBenchFootY,
  pedestal,
  pedestalFootY,
  pedestalTop,
  receptionDesk,
  receptionDeskFootY,
  ropedEnclosure,
  sideBench,
  sideBenchFootY,
  signStand,
  softShadow,
} from "./core/furniture";
import { createFrame, drawShapes, type MaterialFrame, type Shape } from "./core/raster";

export const FIXTURE_WIDTH = 640;
export const FIXTURE_HEIGHT = 360;

export const WINDOW_CENTRES: readonly number[] = [110, 214, 424, 528];
export const WINDOW_TOP = 26;
export const WINDOW_SIZE = { width: 40, height: 28 } as const;
export const ARCH_SPAN = { left: 274, right: 366 } as const;
export const BACK_WALL = { top: 26, wainscotTop: 72, floorTop: 102 } as const;
const PAINTING_CANVAS = { width: 40, height: 26 } as const;
const HUNG_PAINTINGS: readonly { betweenWindows: [number, number]; painting: Painting }[] = [
  { betweenWindows: [0, 1], painting: (width, height) => lifePainting(width, height, 10, 8) },
  { betweenWindows: [2, 3], painting: tutorPainting },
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

export const PEDESTALS: readonly { at: Point; holds: string }[] = [
  { at: belowWindow(0, { x: 0, y: 58 }), holds: "crown" },
  { at: belowWindow(1, { x: 0, y: 124 }), holds: "crystal" },
  { at: belowWindow(2, { x: 0, y: 74 }), holds: "skull" },
  { at: belowWindow(3, { x: 0, y: 62 }), holds: "armillary" },
  { at: belowWindow(3, { x: 0, y: 150 }), holds: "amphora" },
];
export const PEDESTAL_TOPS: Readonly<Record<string, Point>> = Object.fromEntries(
  PEDESTALS.map((stand) => [stand.holds, pedestalTop(stand.at)]),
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
  airHaze: 0.8,
  airFade: 0.15,
  floorHaze: 0.3,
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
  for (const { betweenWindows, painting } of HUNG_PAINTINGS) {
    const hanging = wallHanging(painting, PAINTING_CANVAS);
    const [left, right] = betweenWindows.map((window) => belowWindow(window, { x: 0, y: 0 }).x);
    const centreX = ((left ?? 0) + (right ?? 0)) / 2;
    const plasterHeight = BACK_WALL.wainscotTop - BACK_WALL.top;
    drawShapes(frame, hanging.shapes, {
      x: Math.round(centreX - hanging.width / 2),
      y: BACK_WALL.top + Math.floor((plasterHeight - hanging.height) / 2),
    });
  }
}

function drawShadows(frame: MaterialFrame): void {
  for (const at of SIDE_BENCHES) {
    softShadow(frame, { x: at.x - 13, y: at.y + 26, width: 28, height: 16 });
  }
  for (const at of FLOOR_BENCHES) {
    softShadow(frame, { x: at.x - 33, y: at.y + 4, width: 68, height: 14 });
  }
  for (const foot of SIGN_STANDS) {
    softShadow(frame, { x: foot.x - 10, y: foot.y - 5, width: 22, height: 9 });
  }
  softShadow(frame, { x: BARREL_PLANT.x - 14, y: BARREL_PLANT.y - 6, width: 30, height: 11 });
  softShadow(frame, { x: RECEPTION_DESK.x - 2, y: RECEPTION_DESK.y + 40, width: 64, height: 14 });
  for (const { at } of PEDESTALS) {
    softShadow(frame, { x: at.x - 25, y: at.y + 18, width: 52, height: 16 });
  }
}

function drawFurniture(frame: MaterialFrame): void {
  const pieces: { footY: number; shapes: Shape[] }[] = [
    ...SIDE_BENCHES.map((at) => ({ footY: sideBenchFootY(at), shapes: sideBench(at) })),
    ...FLOOR_BENCHES.map((at) => ({ footY: floorBenchFootY(at), shapes: floorBench(at) })),
    ...SIGN_STANDS.map((foot) => ({ footY: foot.y, shapes: signStand(foot) })),
    { footY: BARREL_PLANT.y, shapes: barrelPlant(BARREL_PLANT) },
    { footY: receptionDeskFootY(RECEPTION_DESK), shapes: receptionDesk(RECEPTION_DESK) },
    ...PEDESTALS.map(({ at, holds }) => {
      if (!ROPED_PEDESTALS.includes(holds)) {
        return { footY: pedestalFootY(at), shapes: pedestal(at) };
      }
      const enclosure = ropedEnclosure(at);
      return {
        footY: enclosureFootY(at),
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

function drawAvatar(frame: MaterialFrame): void {
  const topLeft = {
    x: AVATAR_STANDS_AT.x - AVATAR_FEET.x,
    y: AVATAR_STANDS_AT.y - AVATAR_FEET.y,
  };
  drawShapes(frame, avatarShapes({ facing: "down", walkPhase: null }), topLeft);
}

export function fixtureRoomFrame(): MaterialFrame {
  const frame = createFrame(FIXTURE_WIDTH, FIXTURE_HEIGHT);
  drawArchitecture(frame);
  drawHangings(frame);
  drawShadows(frame);
  drawFurniture(frame);
  drawCuriosities(frame);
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
