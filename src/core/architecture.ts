import type { Shade } from "./palette";
import type { Rect } from "./geometry";
import type { Shape } from "./raster";
import { pattern, pixel, rect, tones } from "./shapes";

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

export const RIM_WIDTH = 5;
export const PARQUET_BLOCK = 16;
export const PARQUET_PLANK = 4;
const PARQUET_ORIGIN = { x: 0, y: 8 } as const;
const PANEL_PITCH = 8;
const VOID_SHADE: Shade = 2;

const RIM_PROFILE: readonly Shade[] = [1, 2, 3, 3, 4, 2];
const CHAMFER_STEP = 2;

const WAINSCOT_RAIL: readonly Shade[] = [3, 3, 2, 2];
const WAINSCOT_PANELS: readonly string[] = [
  "13311111",
  "13313333",
  "13313333",
  "13313333",
  "13313333",
  "13313333",
  "13312222",
];
const WAINSCOT_SKIRTING: readonly Shade[] = [2, 3, 2, 1];
const SIDE_PANELS: readonly string[] = [
  "22222222",
  "23333332",
  "23111132",
  "23122132",
  "23122132",
  "23122132",
  "23333332",
];

function shade(value: number): Shade {
  return Math.max(0, Math.min(4, value)) as Shade;
}

function plankHash(blockX: number, blockY: number, plank: number, salt: number): number {
  const hash =
    Math.imul(blockX + 101, 73856093) ^
    Math.imul(blockY + 37, 19349663) ^
    Math.imul(plank + 7 + salt * 13, 83492791);
  return Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 8;
}

function plankTone(blockX: number, blockY: number, plank: number, across: boolean): Shade {
  const lightOutOfTen = across ? 6 : 3;
  return plankHash(blockX, blockY, plank, 0) % 10 < lightOutOfTen ? 3 : 2;
}

function grain(
  area: Rect,
  blockX: number,
  blockY: number,
  plank: number,
  face: Rect,
  across: boolean,
  tone: Shade,
): Shape[] {
  const roll = plankHash(blockX, blockY, plank, 1);
  if (roll % 3 !== 0) {
    return [];
  }
  const length = across ? face.width : face.height;
  const along = 2 + ((roll >>> 3) % (length - 6));
  const side = (roll >>> 9) % (across ? face.height : face.width);
  const knot = (roll >>> 12) % 4 === 0;
  const fleck: Shade = knot && tone === 2 ? 3 : 1;
  const streak = knot ? 1 : 3;
  return across
    ? clip(area, face.x + along, face.y + side, streak, 1, fleck)
    : clip(area, face.x + side, face.y + along, 1, streak, fleck);
}

function clip(
  area: Rect,
  x: number,
  y: number,
  width: number,
  height: number,
  tone: Shade,
): Shape[] {
  const left = Math.max(area.x, x);
  const top = Math.max(area.y, y);
  const right = Math.min(area.x + area.width, x + width);
  const bottom = Math.min(area.y + area.height, y + height);
  if (right <= left || bottom <= top) {
    return [];
  }
  return [rect(left, top, right - left, bottom - top, "parquet", tone)];
}

export function parquet(area: Rect): Shape[] {
  const shapes: Shape[] = [];
  const firstX = Math.floor((area.x - PARQUET_ORIGIN.x) / PARQUET_BLOCK);
  const lastX = Math.floor((area.x + area.width - 1 - PARQUET_ORIGIN.x) / PARQUET_BLOCK);
  const firstY = Math.floor((area.y - PARQUET_ORIGIN.y) / PARQUET_BLOCK);
  const lastY = Math.floor((area.y + area.height - 1 - PARQUET_ORIGIN.y) / PARQUET_BLOCK);
  for (let blockY = firstY; blockY <= lastY; blockY += 1) {
    for (let blockX = firstX; blockX <= lastX; blockX += 1) {
      const x = PARQUET_ORIGIN.x + blockX * PARQUET_BLOCK;
      const y = PARQUET_ORIGIN.y + blockY * PARQUET_BLOCK;
      const across = (blockX + blockY) % 2 === 0;
      shapes.push(...clip(area, x, y, PARQUET_BLOCK, PARQUET_BLOCK, 1));
      for (let plank = 0; plank < PARQUET_BLOCK / PARQUET_PLANK; plank += 1) {
        const tone = plankTone(blockX, blockY, plank, across);
        const offset = plank * PARQUET_PLANK;
        const face: Rect = across
          ? { x, y: y + offset, width: PARQUET_BLOCK - 1, height: PARQUET_PLANK - 1 }
          : { x: x + offset, y, width: PARQUET_PLANK - 1, height: PARQUET_BLOCK - 1 };
        shapes.push(
          ...clip(area, face.x, face.y, face.width, face.height, tone),
          ...grain(area, blockX, blockY, plank, face, across, tone),
        );
      }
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

function wainscotColumn(
  x: number,
  top: number,
  phase: number,
  darken: number,
  panels: readonly string[],
): Shape[] {
  const shapes: Shape[] = [];
  const add = (row: number, tone: number): void => {
    shapes.push(pixel(x, top + row, "wood", shade(tone - darken)));
  };
  WAINSCOT_RAIL.forEach((tone, row) => add(row, tone));
  panels.forEach((pattern, row) => {
    shapes.push(
      pixel(
        x,
        top + WAINSCOT_RAIL.length + row,
        "wood",
        shade(Number(pattern[phase % PANEL_PITCH])),
      ),
    );
  });
  WAINSCOT_SKIRTING.forEach((tone, row) => {
    add(WAINSCOT_RAIL.length + WAINSCOT_PANELS.length + row, tone);
  });
  return shapes;
}

function backWall(layout: GalleryLayout): Shape[] {
  const { backWall: wall, room, sideWallDepth } = layout;
  const left = room.left + RIM_WIDTH + sideWallDepth;
  const right = room.right - RIM_WIDTH - sideWallDepth;
  const shapes: Shape[] = [
    rect(left, wall.top, right - left, wall.wainscotTop - wall.top, "plaster", 2),
    rect(left, wall.top, right - left, 2, "plaster", 1),
    rect(left, wall.floorTop, right - left, 1, "parquet", 0),
    rect(left, wall.floorTop + 1, right - left, 1, "parquet", 1),
  ];
  for (let x = left; x < right; x += 1) {
    shapes.push(...wainscotColumn(x, wall.wainscotTop, x - left, 0, WAINSCOT_PANELS));
  }
  shapes.push(
    ...bothSides(
      [rect(left, wall.top + 2, 1, wall.wainscotTop - wall.top - 2, "plaster", 1)],
      layout,
    ),
  );
  return shapes;
}

function sideWall(layout: GalleryLayout): Shape[] {
  const { backWall: wall, room, sideWallDepth } = layout;
  const corner = room.left + RIM_WIDTH + sideWallDepth;
  const shapes: Shape[] = [];
  for (let depth = 1; depth <= sideWallDepth; depth += 1) {
    const x = corner - depth;
    const plasterTop = wall.top - 1 + depth;
    const wainscotTop = wall.wainscotTop + depth;
    const floorTop = wall.floorTop + depth;
    shapes.push(
      rect(x, plasterTop, 1, wainscotTop - plasterTop, "plaster", 1),
      pixel(x, plasterTop, "plaster", 0),
      ...wainscotColumn(x, wainscotTop, depth - 1, 1, SIDE_PANELS),
      pixel(x, floorTop, "parquet", 0),
      pixel(x, floorTop + 1, "parquet", 1),
    );
  }
  return bothSides(shapes, layout);
}

function rimBand(x: number, y: number, along: "x" | "y", length: number, inward: 1 | -1): Shape[] {
  return RIM_PROFILE.map((tone, step) =>
    along === "x"
      ? rect(x, y + step * inward, length, 1, "wood", tone)
      : rect(x + step * inward, y, 1, length, "wood", tone),
  );
}

function voidAndRim(layout: GalleryLayout): Shape[] {
  const { room, height, bottomDoor } = layout;
  const half = Math.ceil((room.left + room.right) / 2);
  const stubLeft = bottomDoor.left - RIM_PROFILE.length;
  const halfShapes: Shape[] = [
    rect(0, 0, half, room.top, "ink", VOID_SHADE),
    rect(0, 0, room.left, height, "ink", VOID_SHADE),
    rect(0, room.bottom, stubLeft, height - room.bottom, "ink", VOID_SHADE),
  ];
  for (let row = 0; row < room.chamfer; row += 1) {
    const edge = room.left + room.chamfer - row + (row % CHAMFER_STEP);
    halfShapes.push(rect(room.left, room.top + row, edge - room.left, 1, "ink", VOID_SHADE));
    RIM_PROFILE.forEach((tone, step) => {
      halfShapes.push(pixel(edge + step, room.top + row, "wood", tone));
    });
  }
  const cornerX = room.left + room.chamfer;
  halfShapes.push(
    ...rimBand(cornerX, room.top, "x", half - cornerX, 1),
    ...rimBand(room.left, room.top + room.chamfer, "y", room.bottom - room.top - room.chamfer, 1),
    ...rimBand(room.left, room.bottom - 1, "x", bottomDoor.left - room.left, -1),
    ...rimBand(
      stubLeft,
      room.bottom - RIM_PROFILE.length,
      "y",
      height - room.bottom + RIM_PROFILE.length,
      1,
    ),
  );
  return bothSides(halfShapes, layout);
}

function windowShapes(left: number, top: number, width: number, height: number): Shape[] {
  const right = left + width;
  const paneRows = Math.floor((height - 5) / 2);
  const mullionX = left + Math.floor(width / 2);
  const mullionY = top + 1 + paneRows;
  const sill = top + height;
  return [
    rect(left, top, width + 1, height + 1, "wood", 3),
    rect(left, top, 1, height + 1, "wood", 1),
    rect(right, top, 1, height + 1, "wood", 1),
    rect(left + 2, top + 1, width - 3, height - 3, "glow", 3),
    rect(left + 2, top + 1, width - 3, 1, "glow", 4),
    rect(left + 2, top + 1, 1, height - 3, "glow", 4),
    rect(left + 2, mullionY + 1, width - 3, 1, "glow", 4),
    rect(mullionX + 1, top + 1, 1, height - 3, "glow", 4),
    rect(left + 2, mullionY - 1, width - 3, 1, "glow", 2),
    rect(left + 2, sill - 3, width - 3, 1, "glow", 1),
    rect(mullionX, top + 1, 1, height - 3, "wood", 4),
    rect(left + 2, mullionY, width - 3, 1, "wood", 4),
    rect(left + 1, top + 1, 1, height - 2, "wood", 2),
    rect(right - 1, top + 1, 1, height - 2, "wood", 2),
    rect(left, sill - 2, width + 1, 1, "wood", 4),
    rect(left, sill - 1, width + 1, 1, "wood", 3),
    rect(left, sill, width + 1, 1, "wood", 1),
  ];
}

function windows(layout: GalleryLayout): Shape[] {
  const { centres, top, width, height } = layout.windows;
  return centres.flatMap((centre) => windowShapes(centre - width / 2, top, width, height));
}

function archOpeningSpan(
  centre: number,
  halfWidth: number,
  spring: number,
  rise: number,
  y: number,
): { left: number; right: number } | null {
  if (y >= spring) {
    return { left: Math.round(centre - halfWidth), right: Math.round(centre + halfWidth) };
  }
  const t = (spring - y) / rise;
  if (t > 1) {
    return null;
  }
  const half = halfWidth * Math.sqrt(1 - t * t);
  return { left: Math.round(centre - half), right: Math.round(centre + half) };
}

const COLUMN_SHAFT: readonly Shade[] = [1, 3, 4, 3, 2];
const KEYSTONE: readonly string[] = [
  "1111111111",
  "1444444431",
  " 14444431 ",
  " 14444331 ",
  " 14443331 ",
  "  133331  ",
  "  111111  ",
];

function archColumn(x: number, capital: number, floorEnd: number, mirror: boolean): Shape[] {
  const width = 7;
  const shaft = mirror ? [...COLUMN_SHAFT].reverse() : COLUMN_SHAFT;
  const shaftTop = capital + 4;
  const baseTop = floorEnd - 3;
  return [
    rect(x, capital - 1, width, 1, "wood", 1),
    rect(x, capital, width, 1, "wood", 4),
    rect(x, capital + 1, width, 1, "wood", 3),
    rect(x, capital + 2, width, 1, "wood", 2),
    rect(x + 1, capital + 3, width - 2, 1, "wood", 1),
    ...shaft.map((tone, step) => rect(x + 1 + step, shaftTop, 1, baseTop - shaftTop, "wood", tone)),
    rect(x, baseTop, width, 1, "wood", 4),
    rect(x, baseTop + 1, width, 1, "wood", 3),
    rect(x, floorEnd - 1, width, 1, "wood", 1),
    rect(x - 1, capital - 1, 1, 4, "wood", 1),
    rect(x + width, capital - 1, 1, 4, "wood", 1),
    rect(x - 1, baseTop, 1, 3, "wood", 1),
    rect(x + width, baseTop, 1, 3, "wood", 1),
  ];
}

function archway(layout: GalleryLayout): Shape[] {
  const { arch, room, backWall: wall } = layout;
  const left = arch.left;
  const right = arch.right;
  const width = right - left;
  const centre = (left + right) / 2;
  const notchLeft = left - 4;
  const notchRight = right + 4;
  const columnWidth = 7;
  const openingHalf = (width - columnWidth * 2) / 2;
  const capital = wall.wainscotTop - 7;
  const spring = capital;
  const rise = 11;
  const ringHalf = openingHalf + 4;
  const ringRise = rise + 4;
  const floorEnd = wall.floorTop + 1;
  const panelTop = 7;
  const shapes: Shape[] = [
    rect(notchLeft, 0, notchRight - notchLeft, room.top + RIM_WIDTH, "wood", 2),
    rect(notchLeft, 0, 1, room.top + 1, "wood", 1),
    rect(notchRight - 1, 0, 1, room.top + 1, "wood", 1),
    rect(left, 0, width, floorEnd, "wood", 3),
    rect(left - 1, 0, 1, floorEnd, "wood", 1),
    rect(right, 0, 1, floorEnd, "wood", 1),
    rect(left - 1, 3, width + 2, 1, "wood", 4),
    rect(left - 1, 4, width + 2, 1, "wood", 2),
    rect(left - 1, 5, width + 2, 1, "wood", 1),
    rect(left + 1, panelTop, width - 2, 1, "wood", 2),
    rect(left + 1, panelTop, 1, capital - panelTop, "wood", 2),
    rect(right - 2, panelTop, 1, capital - panelTop, "wood", 2),
    rect(left + 2, panelTop + 1, width - 4, 1, "wood", 4),
  ];
  for (let y = panelTop; y < spring; y += 1) {
    const ring = archOpeningSpan(centre, ringHalf, spring, ringRise, y);
    if (ring === null) {
      continue;
    }
    shapes.push(rect(ring.left, y, ring.right - ring.left, 1, "wood", 4));
    const outer = archOpeningSpan(centre, ringHalf, spring, ringRise, y - 1);
    shapes.push(
      ...(outer === null
        ? [rect(ring.left, y, ring.right - ring.left, 1, "wood", 1)]
        : edgeSteps(outer, ring, y, 1)),
      pixel(ring.left, y, "wood", 1),
      pixel(ring.right - 1, y, "wood", 1),
    );
  }
  for (let y = panelTop; y < spring; y += 1) {
    const line = archOpeningSpan(centre, ringHalf - 2, spring, ringRise - 2, y);
    if (line === null) {
      continue;
    }
    const above = archOpeningSpan(centre, ringHalf - 2, spring, ringRise - 2, y - 1);
    shapes.push(
      pixel(line.left, y, "wood", 2),
      pixel(line.right - 1, y, "wood", 2),
      ...(above === null
        ? [rect(line.left, y, line.right - line.left, 1, "wood", 2)]
        : edgeSteps(above, line, y, 2)),
    );
  }
  const carving = (x: number, y: number, tone: Shade): Shape[] => [
    pixel(x, y, "wood", tone),
    pixel(left + right - 1 - x, y, "wood", tone),
  ];
  for (let step = 0; step < 5; step += 1) {
    shapes.push(
      ...carving(left + 3 + step, panelTop + 7 - step, 2),
      ...carving(left + 3 + step, panelTop + 8 - step, 4),
    );
  }
  shapes.push(
    ...carving(left + 3, panelTop + 3, 2),
    ...carving(left + 4, panelTop + 3, 2),
    ...carving(left + 3, panelTop + 4, 4),
  );
  for (let y = panelTop; y < floorEnd; y += 1) {
    const span = archOpeningSpan(centre, openingHalf, spring, rise, y);
    if (span === null) {
      continue;
    }
    shapes.push(...parquet({ x: span.left, y, width: span.right - span.left, height: 1 }));
    shapes.push(pixel(span.left - 1, y, "wood", 1), pixel(span.right, y, "wood", 1));
    const above = archOpeningSpan(centre, openingHalf, spring, rise, y - 1);
    shapes.push(
      ...(above === null
        ? [rect(span.left, y - 1, span.right - span.left, 1, "wood", 1)]
        : edgeSteps(above, span, y - 1, 1)),
    );
  }
  shapes.push(
    rect(Math.round(centre) - 16, floorEnd - 1, 32, 1, "parquet", 0),
    pattern(Math.round(centre) - 5, panelTop - 1, KEYSTONE, tones("wood", "01234")),
    ...archColumn(left, capital, floorEnd, false),
    ...archColumn(right - columnWidth, capital, floorEnd, true),
  );
  return shapes;
}

function edgeSteps(
  above: { left: number; right: number },
  span: { left: number; right: number },
  y: number,
  tone: Shade,
): Shape[] {
  const shapes: Shape[] = [];
  for (let x = span.left; x < above.left; x += 1) {
    shapes.push(pixel(x, y, "wood", tone));
  }
  for (let x = above.right; x < span.right; x += 1) {
    shapes.push(pixel(x, y, "wood", tone));
  }
  return shapes;
}

export function galleryArchitecture(layout: GalleryLayout): Shape[] {
  return [
    ...parquet({ x: 0, y: 0, width: layout.width, height: layout.height }),
    ...backWall(layout),
    ...sideWall(layout),
    ...windows(layout),
    ...voidAndRim(layout),
    ...archway(layout),
  ];
}
