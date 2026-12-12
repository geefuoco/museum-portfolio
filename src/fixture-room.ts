import { AVATAR_FEET, AVATAR_LIGHT, avatarShapes } from "./core/avatar";
import type { Point } from "./core/geometry";
import type { Lamp, Lighting } from "./core/lighting";
import { easelCanvas, lifePainting, petriDish, tutorPainting } from "./core/paintings";
import {
  TILE_SIZE,
  WALL_HEIGHT,
  bench,
  doorway,
  easel,
  floorLamp,
  floorLampLight,
  floorTile,
  palm,
  pictureLight,
  pictureLightLamp,
  plaque,
  runner,
  velvetRope,
  vitrine,
  vitrineGlow,
  wallFrame,
  wallSegment,
  type Prop,
} from "./core/props";
import { createFrame, drawShapes, type MaterialFrame, type Shape } from "./core/raster";

export const FIXTURE_WIDTH = 320;
export const FIXTURE_HEIGHT = 180;

const NIGHT_AMBIENT = -1.25;

interface Hanging {
  at: Point;
  painting: (width: number, height: number) => Shape[];
}

const PAINTING_SIZE = { width: 72, height: 34 };
const HANGINGS: readonly Hanging[] = [
  { at: { x: 34, y: 6 }, painting: lifePainting },
  { at: { x: 214, y: 6 }, painting: tutorPainting },
];
const DOORWAY_AT: Point = { x: 142, y: 6 };
const RUNNER_X = 136;
const LAMP_POSITIONS: readonly Point[] = [
  { x: 12, y: 96 },
  { x: 294, y: 96 },
];
const VITRINE_AT: Point = { x: 52, y: 84 };
const EASEL_AT: Point = { x: 234, y: 70 };
const BENCH_AT: Point = { x: 138, y: 120 };
const AVATAR_STANDS_AT: Point = { x: 176, y: 108 };

function place(frame: MaterialFrame, prop: Prop, at: Point): void {
  drawShapes(frame, prop.shapes, at);
}

function drawWall(frame: MaterialFrame): void {
  for (let x = 0; x < FIXTURE_WIDTH; x += TILE_SIZE) {
    place(frame, wallSegment(), { x, y: 0 });
  }
  place(frame, doorway(), DOORWAY_AT);
  for (const { at, painting } of HANGINGS) {
    const hung = wallFrame(PAINTING_SIZE.width, PAINTING_SIZE.height);
    place(frame, hung, at);
    drawShapes(frame, painting(hung.interior.width, hung.interior.height), {
      x: at.x + hung.interior.x,
      y: at.y + hung.interior.y,
    });
    place(frame, pictureLight(40), { x: at.x + 16, y: 1 });
    place(frame, plaque(), { x: at.x + 29, y: 43 });
  }
}

function drawFloor(frame: MaterialFrame): void {
  for (let y = WALL_HEIGHT; y < FIXTURE_HEIGHT; y += TILE_SIZE) {
    for (let x = 0; x < FIXTURE_WIDTH; x += TILE_SIZE) {
      place(frame, floorTile(), { x, y });
    }
  }
  place(frame, runner(FIXTURE_HEIGHT - WALL_HEIGHT), { x: RUNNER_X, y: WALL_HEIGHT });
}

function drawDisplays(frame: MaterialFrame): void {
  for (const { at } of HANGINGS) {
    place(frame, velvetRope(64), { x: at.x + 4, y: WALL_HEIGHT + 2 });
  }
  const tray = vitrine([]);
  place(frame, vitrine(petriDish(tray.interior.width, tray.interior.height)), VITRINE_AT);
  const stand = easel([]);
  place(frame, easel(easelCanvas(stand.interior.width, stand.interior.height)), EASEL_AT);
}

function avatarTopLeft(): Point {
  return { x: AVATAR_STANDS_AT.x - AVATAR_FEET.x, y: AVATAR_STANDS_AT.y - AVATAR_FEET.y };
}

function offset(lamp: Lamp, at: Point): Lamp {
  return { ...lamp, x: at.x + lamp.x, y: at.y + lamp.y };
}

export function fixtureRoomFrame(): MaterialFrame {
  const frame = createFrame(FIXTURE_WIDTH, FIXTURE_HEIGHT);
  drawFloor(frame);
  drawWall(frame);
  drawDisplays(frame);
  place(frame, palm(), { x: 0, y: 30 });
  place(frame, palm(), { x: FIXTURE_WIDTH - 32, y: 30 });
  place(frame, palm(), { x: 112, y: 22 });
  place(frame, palm(), { x: 176, y: 22 });
  place(frame, bench(), BENCH_AT);
  for (const at of LAMP_POSITIONS) {
    place(frame, floorLamp(), at);
  }
  drawShapes(frame, avatarShapes({ facing: "down", walkPhase: null }), avatarTopLeft());
  return frame;
}

export function fixtureRoomLighting(): Lighting {
  return {
    ambient: NIGHT_AMBIENT,
    lamps: [
      ...LAMP_POSITIONS.map((at) => offset(floorLampLight(), at)),
      ...HANGINGS.map(({ at }) => offset(pictureLightLamp(40), { x: at.x + 16, y: 1 })),
      offset(vitrineGlow(), VITRINE_AT),
      offset(AVATAR_LIGHT, avatarTopLeft()),
    ],
  };
}
