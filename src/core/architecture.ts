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

export const PARQUET_BLOCK = 16;
export const PARQUET_PLANK = 4;
const PARQUET_ORIGIN = { x: 0, y: 8 } as const;
const PARQUET_SEAM: Shade = 1;
const PARQUET_FACE: Shade = 3;
const PARQUET_DARK_FACE: Shade = 2;
const DARK_PLANKS_OUT_OF_TEN = 3;
const PANEL_PITCH = 8;
const VOID_SHADE: Shade = 2;

const RIM_PROFILE: readonly Shade[] = [0, 2, 2, 4, 0];
export const RIM_WIDTH = RIM_PROFILE.length;

const WAINSCOT: readonly string[] = [
  "00000000",
  "33333333",
  "22222222",
  "11111111",
  "22222222",
  "21111112",
  "21222232",
  "21222232",
  "21222232",
  "21222232",
  "21333332",
  "22222222",
  "33333333",
  "22222222",
  "00000000",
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

function plankTone(blockX: number, blockY: number, plank: number): Shade {
  return plankHash(blockX, blockY, plank, 0) % 10 < DARK_PLANKS_OUT_OF_TEN
    ? PARQUET_DARK_FACE
    : PARQUET_FACE;
}

function grain(
  area: Rect,
  blockX: number,
  blockY: number,
  plank: number,
  face: Rect,
  across: boolean,
): Shape[] {
  const roll = plankHash(blockX, blockY, plank, 1);
  const length = across ? face.width : face.height;
  const streak = 3 + ((roll >>> 4) % 4);
  const along = (roll >>> 8) % (length - streak);
  const side = 1;
  return across
    ? clip(area, face.x + along, face.y + side, streak, 1, PARQUET_DARK_FACE)
    : clip(area, face.x + side, face.y + along, 1, streak, PARQUET_DARK_FACE);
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
      shapes.push(...clip(area, x, y, PARQUET_BLOCK, PARQUET_BLOCK, PARQUET_SEAM));
      for (let plank = 0; plank < PARQUET_BLOCK / PARQUET_PLANK; plank += 1) {
        const tone = plankTone(blockX, blockY, plank);
        const offset = plank * PARQUET_PLANK;
        const face: Rect = across
          ? { x, y: y + offset, width: PARQUET_BLOCK - 1, height: PARQUET_PLANK - 1 }
          : { x: x + offset, y, width: PARQUET_PLANK - 1, height: PARQUET_BLOCK - 1 };
        shapes.push(...clip(area, face.x, face.y, face.width, face.height, tone));
        if (tone === PARQUET_FACE) {
          shapes.push(...grain(area, blockX, blockY, plank, face, across));
        }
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
  rows: number,
  phase: number,
  darken: number,
): Shape[] {
  const shapes: Shape[] = [];
  for (let row = 0; row < rows; row += 1) {
    const line = WAINSCOT[Math.min(row, WAINSCOT.length - 1)] ?? "";
    const tone = Number(line[phase % PANEL_PITCH]);
    shapes.push(pixel(x, top + row, "wood", shade(row === 0 ? tone : tone - darken)));
  }
  return shapes;
}

function backWall(layout: GalleryLayout): Shape[] {
  const { backWall: wall, room, sideWallDepth } = layout;
  const left = room.left + RIM_WIDTH + sideWallDepth;
  const right = room.right - RIM_WIDTH - sideWallDepth;
  const wainscotRows = wall.floorTop - wall.wainscotTop;
  const shapes: Shape[] = [
    rect(left, wall.top, right - left, wall.wainscotTop - wall.top, "plaster", 2),
    rect(left, wall.top, right - left, 1, "plaster", 1),
    rect(left, wall.floorTop, right - left, 1, "parquet", 0),
  ];
  for (let x = left; x < right; x += 1) {
    shapes.push(...wainscotColumn(x, wall.wainscotTop, wainscotRows, x - left + 4, 0));
  }
  shapes.push(...bothSides([rect(left, wall.top, 1, wall.floorTop - wall.top, "wood", 0)], layout));
  return shapes;
}

function sideWall(layout: GalleryLayout): Shape[] {
  const { backWall: wall, room, sideWallDepth } = layout;
  const corner = room.left + RIM_WIDTH + sideWallDepth;
  const wainscotRows = wall.floorTop - wall.wainscotTop;
  const shapes: Shape[] = [];
  for (let depth = 1; depth <= sideWallDepth; depth += 1) {
    const x = corner - depth;
    const plasterTop = wall.top + depth;
    const wainscotTop = wall.wainscotTop + depth;
    const floorTop = wall.floorTop + depth;
    shapes.push(
      rect(x, plasterTop, 1, wainscotTop - plasterTop, "plaster", 1),
      ...wainscotColumn(x, wainscotTop, wainscotRows, depth + 3, 1),
      pixel(x, floorTop, "parquet", 0),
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

function rimTone(step: number): Shade {
  return RIM_PROFILE[Math.max(0, Math.min(RIM_WIDTH - 1, step))] ?? 0;
}

function voidAndRim(layout: GalleryLayout): Shape[] {
  const { room, height, bottomDoor } = layout;
  const half = Math.ceil((room.left + room.right) / 2);
  const stubLeft = bottomDoor.left - RIM_WIDTH;
  const halfShapes: Shape[] = [
    rect(0, 0, half, room.top, "ink", VOID_SHADE),
    rect(0, 0, room.left, height, "ink", VOID_SHADE),
    rect(0, room.bottom, stubLeft, height - room.bottom, "ink", VOID_SHADE),
  ];
  for (let row = 0; row < room.chamfer; row += 1) {
    const edge = room.left + room.chamfer - row;
    halfShapes.push(rect(room.left, room.top + row, edge - room.left, 1, "ink", VOID_SHADE));
    for (let step = 0; step < RIM_WIDTH + 1; step += 1) {
      halfShapes.push(
        pixel(edge + step, room.top + row, "wood", rimTone(step === 0 ? 0 : step - 1)),
      );
    }
  }
  const cornerX = room.left + room.chamfer;
  const bottomInner = room.bottom - RIM_WIDTH;
  halfShapes.push(
    ...rimBand(cornerX + 1, room.top, "x", half - cornerX - 1, 1),
    ...rimBand(room.left, room.top + room.chamfer, "y", room.bottom - room.top - room.chamfer, 1),
    ...rimBand(room.left, room.bottom - 1, "x", stubLeft - room.left, -1),
    ...rimBand(stubLeft, room.bottom, "y", height - room.bottom, 1),
  );
  for (let dy = 0; dy < RIM_WIDTH; dy += 1) {
    for (let dx = 0; dx < RIM_WIDTH; dx += 1) {
      halfShapes.push(
        pixel(stubLeft + dx, bottomInner + dy, "wood", rimTone(Math.max(RIM_WIDTH - 1 - dy, dx))),
      );
    }
  }
  for (let dy = 0; dy < RIM_WIDTH; dy += 1) {
    for (let dx = 0; dx < RIM_WIDTH; dx += 1) {
      halfShapes.push(
        pixel(room.left + dx, room.bottom - 1 - dy, "wood", rimTone(Math.min(dx, dy))),
      );
    }
  }
  return bothSides(halfShapes, layout);
}

function windowShapes(left: number, top: number, width: number, height: number): Shape[] {
  const right = left + width;
  const sill = top + height;
  const glassLeft = left + 3;
  const glassRight = right - 2;
  const glassTop = top + 2;
  const glassBottom = sill - 3;
  const mullionX = left + Math.floor(width / 2);
  const mullionY = glassTop + Math.floor((glassBottom - glassTop) / 2);
  const glassWidth = glassRight - glassLeft;
  return [
    rect(left, top, width + 1, height + 1, "wood", 0),
    rect(left + 1, top, width - 1, height, "wood", 3),
    rect(left + 1, top, width - 1, 1, "wood", 4),
    rect(glassLeft - 1, glassTop - 1, glassWidth + 2, glassBottom - glassTop + 2, "wood", 1),
    rect(glassLeft, glassTop, glassWidth, glassBottom - glassTop, "glow", 4),
    rect(glassLeft, mullionY + 1, glassWidth, glassBottom - mullionY - 1, "glow", 3),
    rect(glassLeft, glassTop, 1, glassBottom - glassTop, "glow", 3),
    rect(mullionX, glassTop, 1, glassBottom - glassTop, "wood", 3),
    rect(glassLeft, mullionY, glassWidth, 1, "wood", 3),
    rect(left, sill - 2, width + 1, 1, "wood", 4),
    rect(left + 1, sill - 1, width - 1, 1, "wood", 2),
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
  const capital = wall.top + 10;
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
