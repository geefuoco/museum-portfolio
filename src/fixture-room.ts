import { AVATAR_FEET, avatarShapes } from "./core/avatar";
import type { Point } from "./core/geometry";
import type { Lamp, Lighting } from "./core/lighting";
import {
  TILE_SIZE,
  bench,
  fern,
  floorLamp,
  floorLampLight,
  floorTile,
  pedestal,
  velvetRope,
  wallFrame,
  wallSegment,
  type Prop,
} from "./core/props";
import { createFrame, drawShapes, type MaterialFrame, type Shape } from "./core/raster";

export const FIXTURE_WIDTH = 320;
export const FIXTURE_HEIGHT = 180;

const NIGHT_AMBIENT = -1.25;
const WALL_HEIGHT = wallSegment().height;
const LAMP_POSITIONS: readonly Point[] = [
  { x: 52, y: 64 },
  { x: 260, y: 64 },
];
const FRAME_POSITIONS: readonly Point[] = [
  { x: 100, y: 4 },
  { x: 200, y: 4 },
];
const AVATAR_STANDS_AT: Point = { x: 196, y: 150 };

function place(frame: MaterialFrame, prop: Prop, at: Point): void {
  drawShapes(frame, prop.shapes, at);
}

function placeholderPainting(width: number, height: number): Shape[] {
  return [
    { kind: "rect", x: 0, y: 0, width, height, material: { ramp: "cloth", shade: 1 } },
    {
      kind: "rect",
      x: 0,
      y: height - 7,
      width,
      height: 7,
      material: { ramp: "foliage", shade: 2 },
    },
    {
      kind: "ellipse",
      x: width - 8,
      y: 3,
      width: 5,
      height: 5,
      material: { ramp: "brass", shade: 3 },
    },
  ];
}

function drawWalls(frame: MaterialFrame): void {
  for (let x = 0; x < FIXTURE_WIDTH; x += TILE_SIZE) {
    place(frame, wallSegment(), { x, y: 0 });
  }
  for (const at of FRAME_POSITIONS) {
    const frameProp = wallFrame("small");
    place(frame, frameProp, at);
    drawShapes(frame, placeholderPainting(frameProp.interior.width, frameProp.interior.height), {
      x: at.x + frameProp.interior.x,
      y: at.y + frameProp.interior.y,
    });
  }
}

function drawFloor(frame: MaterialFrame): void {
  for (let y = WALL_HEIGHT; y < FIXTURE_HEIGHT; y += TILE_SIZE) {
    for (let x = 0; x < FIXTURE_WIDTH; x += TILE_SIZE) {
      place(frame, floorTile(), { x, y });
    }
  }
}

function lampAt(at: Point): Lamp {
  const light = floorLampLight();
  return { ...light, x: at.x + light.x, y: at.y + light.y };
}

export function fixtureRoomFrame(): MaterialFrame {
  const frame = createFrame(FIXTURE_WIDTH, FIXTURE_HEIGHT);
  drawFloor(frame);
  drawWalls(frame);
  place(frame, fern(), { x: 8, y: WALL_HEIGHT + 2 });
  place(frame, fern(), { x: FIXTURE_WIDTH - 24, y: WALL_HEIGHT + 2 });
  place(frame, pedestal(), { x: 152, y: 72 });
  place(frame, velvetRope(48), { x: 136, y: 98 });
  place(frame, bench(), { x: 64, y: 136 });
  for (const at of LAMP_POSITIONS) {
    place(frame, floorLamp(), at);
  }
  drawShapes(frame, avatarShapes({ facing: "down", walkPhase: null }), {
    x: AVATAR_STANDS_AT.x - AVATAR_FEET.x,
    y: AVATAR_STANDS_AT.y - AVATAR_FEET.y,
  });
  return frame;
}

export function fixtureRoomLighting(): Lighting {
  return { ambient: NIGHT_AMBIENT, lamps: LAMP_POSITIONS.map(lampAt) };
}
