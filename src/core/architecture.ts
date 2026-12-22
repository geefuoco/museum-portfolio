import type { Material, Shade } from "./palette";
import type { Rect } from "./geometry";
import { offsetShape, type Shape } from "./raster";
import { pattern, pixel, rect } from "./shapes";
import { TRACED_ARCH_SIZE, tracedArch } from "./traced/arch";
import { TRACED_WAINSCOT_SIZE, tracedWainscot } from "./traced/wainscot";
import { tracedParquetAcross } from "./traced/parquet-across";
import { tracedParquetDown } from "./traced/parquet-down";
import { tracedWindow } from "./traced/window";

export interface GalleryLayout {
  width: number;
  height: number;
  room: { left: number; right: number; top: number; bottom: number; chamfer: number };
  backWall: { top: number; wainscotTop: number; floorTop: number };
  sideWallDepth: number;
  windows: { centres: readonly number[]; top: number; width: number; height: number };
  arch: { left: number; right: number };
  bottomDoor: { left: number; right: number };
}

export const PARQUET_BLOCK = { width: 32, height: 30 } as const;
const PARQUET_ORIGIN = { x: 0, y: 29 } as const;
const EDGE_SHADOW_REACH = 24;
const VOID_SHADE: Shade = 4;

const RIM_PROFILE: readonly Shade[] = [2, 4, 4, 4, 4, 4, 5, 6, 2, 3];
export const RIM_WIDTH = RIM_PROFILE.length;

const PLASTER: Shade = 4;
const CEILING_SHADOW: readonly Shade[] = [2, 3, 3];
const SIDE_PLASTER: Shade = 3;

const WAINSCOT_PHASE = 3;

const ARCH_BASE_PAST_FLOOR = 3;

function shade(value: number): Shade {
  return Math.max(0, Math.min(8, value)) as Shade;
}

function hash(a: number, b: number, c: number, salt: number): number {
  const mixed =
    Math.imul(a + 101, 73856093) ^
    Math.imul(b + 37, 19349663) ^
    Math.imul(c + 7 + salt * 13, 83492791);
  return Math.imul(mixed ^ (mixed >>> 13), 1274126177) >>> 8;
}

function darkened(
  legend: Readonly<Record<string, Material>>,
  by: number,
): Record<string, Material> {
  return Object.fromEntries(
    Object.entries(legend).map(([key, material]) => [
      key,
      { ...material, shade: material.shade <= 1 ? material.shade : shade(material.shade - by) },
    ]),
  );
}

function blockRows(across: boolean, flipX: boolean, flipY: boolean): readonly string[] {
  const block = across ? tracedParquetAcross() : tracedParquetDown();
  const rows = block.kind === "pattern" ? block.rows : [];
  const [seam = "", ...inside] = rows;
  const stacked = flipY ? [seam, ...inside.reverse()] : rows;
  return flipX ? stacked.map((row) => [...row].reverse().join("")) : stacked;
}

function blockLegend(across: boolean): Readonly<Record<string, Material>> {
  const block = across ? tracedParquetAcross() : tracedParquetDown();
  return block.kind === "pattern" ? block.legend : {};
}

export function parquet(area: Rect, darkenBlock: (block: Rect) => number = () => 0): Shape[] {
  const { width, height } = PARQUET_BLOCK;
  const shapes: Shape[] = [];
  const firstX = Math.floor((area.x - PARQUET_ORIGIN.x) / width);
  const lastX = Math.floor((area.x + area.width - 1 - PARQUET_ORIGIN.x) / width);
  const firstY = Math.floor((area.y - PARQUET_ORIGIN.y) / height);
  const lastY = Math.floor((area.y + area.height - 1 - PARQUET_ORIGIN.y) / height);
  for (let blockY = firstY; blockY <= lastY; blockY += 1) {
    for (let blockX = firstX; blockX <= lastX; blockX += 1) {
      const x = PARQUET_ORIGIN.x + blockX * width;
      const y = PARQUET_ORIGIN.y + blockY * height;
      const across = (blockX + blockY) % 2 === 0;
      const roll = hash(blockX, blockY, 0, 0);
      const rows = blockRows(across, roll % 2 === 0, (roll >>> 1) % 2 === 0);
      const left = Math.max(area.x, x);
      const top = Math.max(area.y, y);
      const right = Math.min(area.x + area.width, x + width);
      const bottom = Math.min(area.y + area.height, y + height);
      shapes.push(
        pattern(
          left,
          top,
          rows.slice(top - y, bottom - y).map((row) => row.slice(left - x, right - x)),
          darkened(blockLegend(across), darkenBlock({ x, y, width, height })),
        ),
      );
    }
  }
  return shapes;
}

function mirrored(shape: Shape, layout: GalleryLayout): Shape {
  const axis = layout.room.left + layout.room.right - 1;
  switch (shape.kind) {
    case "rect":
    case "ellipse":
      return { ...shape, x: axis - shape.x - shape.width + 1 };
    case "pixel":
      return { ...shape, x: axis - shape.x };
    case "line":
      return { ...shape, x0: axis - shape.x0, x1: axis - shape.x1 };
    case "pattern": {
      const width = Math.max(...shape.rows.map((row) => row.length));
      return {
        ...shape,
        x: axis - shape.x - width + 1,
        rows: shape.rows.map((row) => [...row.padEnd(width, " ")].reverse().join("")),
      };
    }
  }
}

function bothSides(shapes: readonly Shape[], layout: GalleryLayout): Shape[] {
  return [...shapes, ...shapes.map((shape) => mirrored(shape, layout))];
}

function wainscotColumn(x: number, top: number, phase: number, darken: number): Shape {
  const module = tracedWainscot();
  if (module.kind !== "pattern") {
    return module;
  }
  const width = TRACED_WAINSCOT_SIZE.width;
  const column = ((phase % width) + width) % width;
  return pattern(
    x,
    top,
    module.rows.map((row) => row[column] ?? " "),
    darkened(module.legend, darken),
  );
}

function backWallSpan(layout: GalleryLayout): { left: number; right: number } {
  const { room, sideWallDepth } = layout;
  return {
    left: room.left + RIM_WIDTH + sideWallDepth,
    right: room.right - RIM_WIDTH - sideWallDepth,
  };
}

function backWall(layout: GalleryLayout): Shape[] {
  const { backWall: wall } = layout;
  const { left, right } = backWallSpan(layout);
  const width = right - left;
  const wainscotRows = wall.floorTop - wall.wainscotTop;
  const shapes: Shape[] = [
    rect(left, wall.top, width, wall.wainscotTop - wall.top, "plaster", PLASTER),
    ...CEILING_SHADOW.map((tone, row) => rect(left, wall.top + row, width, 1, "plaster", tone)),
  ];
  const columns: Shape[] = [];
  for (let x = left; x < Math.ceil((layout.room.left + layout.room.right) / 2); x += 1) {
    columns.push(wainscotColumn(x, wall.wainscotTop, x - left - WAINSCOT_PHASE, 0));
  }
  shapes.push(...bothSides(columns, layout));
  shapes.push(
    ...bothSides(
      [
        rect(left, wall.top, 1, wall.wainscotTop - wall.top, "plaster", 2),
        rect(left, wall.wainscotTop, 1, wainscotRows, "wood", 1),
      ],
      layout,
    ),
  );
  return shapes;
}

function underChamfer(layout: GalleryLayout, x: number): number {
  const { room } = layout;
  return room.top + (room.left + room.chamfer + RIM_WIDTH - x) + 1;
}

function sideWall(layout: GalleryLayout): Shape[] {
  const { backWall: wall, sideWallDepth, room } = layout;
  const corner = backWallSpan(layout).left;
  const shapes: Shape[] = [];
  for (let depth = 1; depth <= sideWallDepth; depth += 1) {
    const x = corner - depth;
    const plasterTop = Math.max(room.top + RIM_WIDTH, underChamfer(layout, x));
    const wainscotTop = wall.wainscotTop + depth;
    shapes.push(
      rect(x, plasterTop, 1, wainscotTop - plasterTop, "plaster", SIDE_PLASTER),
      pixel(x, plasterTop, "wood", 0),
      pixel(x, plasterTop + 1, "plaster", 2),
      wainscotColumn(x, wainscotTop, depth + 1, 1),
    );
  }
  return bothSides(shapes, layout);
}

function rimTone(step: number): Shade {
  return RIM_PROFILE[Math.max(0, Math.min(RIM_WIDTH - 1, step))] ?? 0;
}

function voidAndRim(layout: GalleryLayout): Shape[] {
  const { room, height, bottomDoor, arch } = layout;
  const half = Math.ceil((room.left + room.right) / 2);
  const stubLeft = bottomDoor.left - RIM_WIDTH;
  const notchLeft = arch.left - RIM_WIDTH;
  const cornerX = room.left + room.chamfer;
  const shapes: Shape[] = [
    rect(0, 0, notchLeft, room.top, "ink", VOID_SHADE),
    rect(0, 0, room.left, height, "ink", VOID_SHADE),
    rect(0, room.bottom, stubLeft, height - room.bottom, "ink", VOID_SHADE),
    rect(notchLeft, 0, half - notchLeft, room.top + RIM_WIDTH, "wood", rimTone(1)),
  ];
  for (let row = 0; row < room.chamfer; row += 1) {
    const edge = cornerX - row;
    shapes.push(rect(room.left, room.top + row, edge - room.left, 1, "ink", VOID_SHADE));
    for (let step = 0; step < RIM_WIDTH + 1; step += 1) {
      shapes.push(pixel(edge + step, room.top + row, "wood", rimTone(step === 0 ? 0 : step - 1)));
    }
  }
  RIM_PROFILE.forEach((tone, step) => {
    const y = room.top + step;
    const x = notchLeft + step;
    shapes.push(
      rect(cornerX + 1, y, x - cornerX - 1, 1, "wood", tone),
      rect(x, 0, 1, y + 1, "wood", tone),
      rect(
        room.left + step,
        room.top + room.chamfer,
        1,
        room.bottom - room.top - room.chamfer,
        "wood",
        tone,
      ),
      rect(room.left, room.bottom - 1 - step, stubLeft - room.left, 1, "wood", tone),
      rect(stubLeft + step, room.bottom, 1, height - room.bottom, "wood", tone),
    );
  });
  const bottomInner = room.bottom - RIM_WIDTH;
  for (let dy = 0; dy < RIM_WIDTH; dy += 1) {
    for (let dx = 0; dx < RIM_WIDTH; dx += 1) {
      shapes.push(
        pixel(stubLeft + dx, bottomInner + dy, "wood", rimTone(Math.max(RIM_WIDTH - 1 - dy, dx))),
        pixel(room.left + dx, room.bottom - 1 - dy, "wood", rimTone(Math.min(dx, dy))),
      );
    }
  }
  return bothSides(shapes, layout);
}

function windows(layout: GalleryLayout): Shape[] {
  const { centres, top, width } = layout.windows;
  return centres.map((centre) =>
    offsetShape(tracedWindow(), { x: Math.round(centre - width / 2), y: top }),
  );
}

function archway(layout: GalleryLayout): Shape[] {
  const { arch, backWall: wall } = layout;
  const top = wall.floorTop + ARCH_BASE_PAST_FLOOR - TRACED_ARCH_SIZE.height;
  return [
    ...parquet({
      x: arch.left,
      y: top,
      width: arch.right - arch.left,
      height: TRACED_ARCH_SIZE.height,
    }),
    offsetShape(tracedArch(), { x: arch.left, y: top }),
  ];
}

function edgeShadow(layout: GalleryLayout): (block: Rect) => number {
  const { room } = layout;
  const left = room.left + RIM_WIDTH + EDGE_SHADOW_REACH;
  const right = room.right - RIM_WIDTH - EDGE_SHADOW_REACH;
  const bottom = room.bottom - RIM_WIDTH - EDGE_SHADOW_REACH;
  return (block) =>
    block.x < left || block.x + block.width > right || block.y + block.height > bottom ? 1 : 0;
}

export function galleryArchitecture(layout: GalleryLayout): Shape[] {
  return [
    ...parquet({ x: 0, y: 0, width: layout.width, height: layout.height }, edgeShadow(layout)),
    ...backWall(layout),
    ...sideWall(layout),
    ...windows(layout),
    ...voidAndRim(layout),
    ...archway(layout),
  ];
}
