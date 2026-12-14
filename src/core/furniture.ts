import type { Point } from "./geometry";
import type { Shade } from "./palette";
import { materialAt, offsetShape, type MaterialFrame, type Shape } from "./raster";
import { cells, outlined, paint, shadeOf } from "./sculpt";
import { tracedBench } from "./traced/bench";
import { tracedDesk } from "./traced/desk";
import { tracedFern } from "./traced/fern";
import { tracedFernBarrel } from "./traced/fern-barrel";
import { tracedSideBench } from "./traced/side-bench";
import { tracedPedestal } from "./traced/pedestal";
import { tracedSign } from "./traced/sign";
import { tracedStanchion } from "./traced/stanchion";

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Enclosure {
  behind: Shape[];
  inFront: Shape[];
}

export const STANCHION_HEIGHT = 31;

const PEDESTAL_ANCHOR_IN_TRACE: Point = { x: 27, y: 27 };
const PEDESTAL_FOOT_BELOW_ANCHOR = 27;
const TOP_FACE_ABOVE_ANCHOR = 11;
const POST_SPREAD = 33;
const BACK_FEET_BELOW = 6;
const FRONT_FEET_BELOW = 36;
const ROPE_BELOW_TOP = 10;

export function pedestalTop(at: Point): Point {
  return { x: at.x, y: at.y - TOP_FACE_ABOVE_ANCHOR };
}

export function pedestal(at: Point): Shape[] {
  return [
    offsetShape(tracedPedestal(), {
      x: at.x - PEDESTAL_ANCHOR_IN_TRACE.x,
      y: at.y - PEDESTAL_ANCHOR_IN_TRACE.y,
    }),
  ];
}

const STANCHION_FOOT_IN_TRACE: Point = { x: 11, y: 35 };

export function stanchion(foot: Point): Shape[] {
  return [
    offsetShape(tracedStanchion(), {
      x: foot.x - STANCHION_FOOT_IN_TRACE.x,
      y: foot.y - STANCHION_FOOT_IN_TRACE.y,
    }),
  ];
}

const ROPE_ROWS: readonly Shade[] = [6, 4, 2];

export function rope(fromX: number, toX: number, y: number, sag: number): Shape[] {
  const part = cells();
  const span = toX - fromX;
  for (let x = fromX; x <= toX; x += 1) {
    const t = span === 0 ? 0 : (x - fromX) / span;
    const drop = Math.round(sag * 4 * t * (1 - t));
    const twist = (x - fromX) % 4 === 0 ? 1 : 0;
    ROPE_ROWS.forEach((shade, row) => {
      paint(part, x, y + drop + row, {
        ramp: "velvet",
        shade: shadeOf(shade + (row === 1 ? twist : 0)),
      });
    });
  }
  return outlined(part);
}

export function ropedEnclosure(at: Point): Enclosure {
  const leftPost = at.x - POST_SPREAD;
  const rightPost = at.x + POST_SPREAD;
  const row = (footY: number, sag: number): Shape[] => [
    ...rope(leftPost, rightPost, footY - STANCHION_HEIGHT + ROPE_BELOW_TOP, sag),
    ...stanchion({ x: leftPost, y: footY }),
    ...stanchion({ x: rightPost, y: footY }),
  ];
  return {
    behind: row(at.y + BACK_FEET_BELOW, 5),
    inFront: row(at.y + FRONT_FEET_BELOW, 8),
  };
}

export function enclosureFootY(at: Point): number {
  return at.y + FRONT_FEET_BELOW;
}

export function pedestalFootY(at: Point): number {
  return at.y + PEDESTAL_FOOT_BELOW_ANCHOR;
}

const BENCH_ANCHOR_IN_TRACE: Point = { x: 35, y: 17 };

export function floorBench(at: Point): Shape[] {
  return [
    offsetShape(tracedBench(), {
      x: at.x - BENCH_ANCHOR_IN_TRACE.x,
      y: at.y - BENCH_ANCHOR_IN_TRACE.y,
    }),
  ];
}

export function floorBenchFootY(at: Point): number {
  return at.y + 12;
}

const SIDE_BENCH_ANCHOR_IN_TRACE: Point = { x: 16, y: 24 };

export function sideBench(at: Point): Shape[] {
  return [
    offsetShape(tracedSideBench(), {
      x: at.x - SIDE_BENCH_ANCHOR_IN_TRACE.x,
      y: at.y - SIDE_BENCH_ANCHOR_IN_TRACE.y,
    }),
  ];
}

export function sideBenchFootY(at: Point): number {
  return at.y + 35;
}

const SIGN_FOOT_IN_TRACE: Point = { x: 14, y: 34 };

export function signStand(foot: Point): Shape[] {
  return [
    offsetShape(tracedSign(), {
      x: foot.x - SIGN_FOOT_IN_TRACE.x,
      y: foot.y - SIGN_FOOT_IN_TRACE.y,
    }),
  ];
}

const BARREL_FOOT_IN_TRACE: Point = { x: 28, y: 58 };

export function barrelPlant(foot: Point): Shape[] {
  const by = { x: foot.x - BARREL_FOOT_IN_TRACE.x, y: foot.y - BARREL_FOOT_IN_TRACE.y };
  return [offsetShape(tracedFernBarrel(), by), offsetShape(tracedFern(), by)];
}

const DESK_CORNER_IN_TRACE: Point = { x: 2, y: 2 };

export function receptionDesk(topLeft: Point): Shape[] {
  return [
    offsetShape(tracedDesk(), {
      x: topLeft.x - DESK_CORNER_IN_TRACE.x,
      y: topLeft.y - DESK_CORNER_IN_TRACE.y,
    }),
  ];
}

export function receptionDeskFootY(topLeft: Point): number {
  return topLeft.y + 48;
}

export function castShadow(frame: MaterialFrame, area: Area, depth = 1): void {
  const radiusX = area.width / 2;
  const radiusY = area.height / 2;
  for (let y = area.y; y < area.y + area.height; y += 1) {
    for (let x = area.x; x < area.x + area.width; x += 1) {
      const nx = (x + 0.5 - area.x - radiusX) / radiusX;
      const ny = (y + 0.5 - area.y - radiusY) / radiusY;
      const material = materialAt(frame, x, y);
      if (nx * nx + ny * ny > 1 || material === undefined) {
        continue;
      }
      const index = y * frame.width + x;
      frame.shades[index] = Math.max(0, material.shade - depth);
    }
  }
}

export function softShadow(frame: MaterialFrame, area: Area): void {
  castShadow(frame, area, 1);
  const inset = { x: Math.round(area.width / 6), y: Math.round(area.height / 5) };
  castShadow(
    frame,
    {
      x: area.x + inset.x,
      y: area.y + inset.y,
      width: area.width - inset.x * 2,
      height: area.height - inset.y * 2,
    },
    1,
  );
}
