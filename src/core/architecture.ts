import type { RampName, Shade } from "./palette";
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

export const PARQUET_BLOCK = 32;
export const PARQUET_PLANK = 8;
const PARQUET_ORIGIN = { x: 0, y: 6 } as const;
const BLOCK_SEAM: Shade = 2;
const PLANK_SEAM: Shade = 3;
const PLANK_FACES: readonly Shade[] = [6, 6, 5, 6, 7, 6, 5, 6, 6, 5];
const GRAIN_CHANCE = 2;
const EDGE_SHADOW_REACH = 24;
const VOID_SHADE: Shade = 4;

const RIM_PROFILE: readonly Shade[] = [3, 4, 4, 4, 4, 4, 4, 6, 7, 0];
export const RIM_WIDTH = RIM_PROFILE.length;

const PLASTER: Shade = 4;
const CEILING_SHADOW: readonly Shade[] = [2, 3, 3];
const SIDE_PLASTER: Shade = 3;

const PANEL_PITCH = 16;
const PANEL = { left: 2, width: 12, top: 8, height: 13 } as const;
const WAINSCOT_FIELD: Shade = 4;
const PANEL_OUTLINE: Shade = 3;
const PANEL_FACE: Shade = 5;
const PANEL_LIT_EDGE: Shade = 6;
const WAINSCOT_ABOVE_PANELS: readonly Shade[] = [3, 7, 6, 5, 4, 2, 4, 4];
const WAINSCOT_BELOW_PANELS: readonly Shade[] = [4, 3, 7, 6, 5, 5, 1];

const KEYSTONE: readonly string[] = [
  "11111111111111",
  "18888888888871",
  "18777777777761",
  "18755555555761",
  "18757777778761",
  " 185777777861 ",
  " 185777777861 ",
  " 185888888861 ",
  " 187777777761 ",
  " 187777777661 ",
  "  1877777761  ",
  "  1877777661  ",
  "  1877776661  ",
  "  1666666661  ",
  "  1111111111  ",
];
const ARCH_BLOCK_ABOVE_ROOM = 8;
const ARCH_CAPITAL_BELOW_WALL_TOP = 19;
const ARCH_OPENING_RISE = 21;
const ARCH_RING: readonly Shade[] = [5, 8, 8, 5, 6, 8, 3];
const ARCH_INSET_FROM_RING = 3;
const RING_SAMPLES: readonly (readonly [number, number])[] = [
  [0.25, 0.25],
  [0.75, 0.25],
  [0.25, 0.75],
  [0.75, 0.75],
];
const ARCH_INSET_FROM_EDGE = 3;
const PILASTER_WIDTH = 14;
const PILASTER_BASE_PAST_FLOOR = 2;
const CAPITAL: readonly Shade[] = [1, 8, 7, 7, 6, 4, 1];
const BASE: readonly Shade[] = [1, 8, 7, 7, 7, 7, 7, 7, 6, 5, 1];
const ARCH_BODY: Shade = 7;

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

function clip(
  area: Rect,
  x: number,
  y: number,
  width: number,
  height: number,
  tone: Shade,
  ramp: RampName = "parquet",
): Shape[] {
  const left = Math.max(area.x, x);
  const top = Math.max(area.y, y);
  const right = Math.min(area.x + area.width, x + width);
  const bottom = Math.min(area.y + area.height, y + height);
  if (right <= left || bottom <= top) {
    return [];
  }
  return [rect(left, top, right - left, bottom - top, ramp, tone)];
}

function along(face: Rect, across: boolean, start: number, offset: number, length: number): Rect {
  return across
    ? { x: face.x + start, y: face.y + offset, width: length, height: 1 }
    : { x: face.x + offset, y: face.y + start, width: 1, height: length };
}

function plank(
  area: Rect,
  face: Rect,
  across: boolean,
  seed: readonly number[],
  darken: number,
): Shape[] {
  const [blockX = 0, blockY = 0, index = 0] = seed;
  const tone = shade(
    (PLANK_FACES[hash(blockX, blockY, index, 0) % PLANK_FACES.length] ?? 6) - darken,
  );
  const length = across ? face.width : face.height;
  const thickness = across ? face.height : face.width;
  const shapes = clip(area, face.x, face.y, face.width, face.height, tone);
  const roll = hash(blockX, blockY, index, 1);
  if (roll % GRAIN_CHANCE === 0) {
    const size = 4 + ((roll >>> 3) % 8);
    const start = (roll >>> 7) % (length - size);
    const offset = 2 + ((roll >>> 13) % (thickness - 4));
    shapes.push(...lay(area, along(face, across, start, offset, size), shade(tone - 1)));
  }
  return shapes;
}

function lay(area: Rect, strip: Rect, tone: Shade): Shape[] {
  return clip(area, strip.x, strip.y, strip.width, strip.height, tone);
}

export function parquet(area: Rect, darkenBlock: (block: Rect) => number = () => 0): Shape[] {
  const shapes: Shape[] = [];
  const firstX = Math.floor((area.x - PARQUET_ORIGIN.x) / PARQUET_BLOCK);
  const lastX = Math.floor((area.x + area.width - 1 - PARQUET_ORIGIN.x) / PARQUET_BLOCK);
  const firstY = Math.floor((area.y - PARQUET_ORIGIN.y) / PARQUET_BLOCK);
  const lastY = Math.floor((area.y + area.height - 1 - PARQUET_ORIGIN.y) / PARQUET_BLOCK);
  const inner = PARQUET_BLOCK - 1;
  for (let blockY = firstY; blockY <= lastY; blockY += 1) {
    for (let blockX = firstX; blockX <= lastX; blockX += 1) {
      const x = PARQUET_ORIGIN.x + blockX * PARQUET_BLOCK;
      const y = PARQUET_ORIGIN.y + blockY * PARQUET_BLOCK;
      const across = (blockX + blockY) % 2 === 0;
      const darken = darkenBlock({ x, y, width: PARQUET_BLOCK, height: PARQUET_BLOCK });
      shapes.push(...clip(area, x, y, PARQUET_BLOCK, PARQUET_BLOCK, shade(BLOCK_SEAM - darken)));
      for (let index = 0; index < PARQUET_BLOCK / PARQUET_PLANK; index += 1) {
        const offset = index * PARQUET_PLANK;
        const face: Rect = across
          ? { x, y: y + offset, width: inner, height: PARQUET_PLANK - 1 }
          : { x: x + offset, y, width: PARQUET_PLANK - 1, height: inner };
        shapes.push(...plank(area, face, across, [blockX, blockY, index], darken));
        if (offset + PARQUET_PLANK < inner) {
          const seam = across
            ? { x, y: y + offset + PARQUET_PLANK - 1, width: inner, height: 1 }
            : { x: x + offset + PARQUET_PLANK - 1, y, width: 1, height: inner };
          shapes.push(...lay(area, seam, shade(PLANK_SEAM - darken)));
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

function panelTone(row: number, phase: number): Shade {
  const x = phase - PANEL.left;
  const y = row - PANEL.top;
  const right = PANEL.width - 1;
  const bottom = PANEL.height - 1;
  if (x < 0 || x > right) {
    return WAINSCOT_FIELD;
  }
  if (x === 0 || x === right || y === 0 || y === bottom) {
    return PANEL_OUTLINE;
  }
  return y === 1 ? PANEL_LIT_EDGE : PANEL_FACE;
}

function wainscotTone(row: number, rows: number, phase: number): Shade {
  const fromBottom = rows - 1 - row;
  const below = WAINSCOT_BELOW_PANELS.length;
  if (fromBottom < below) {
    return WAINSCOT_BELOW_PANELS[below - 1 - fromBottom] ?? WAINSCOT_FIELD;
  }
  const above = WAINSCOT_ABOVE_PANELS[row];
  if (above !== undefined) {
    return above;
  }
  return panelTone(row, ((phase % PANEL_PITCH) + PANEL_PITCH) % PANEL_PITCH);
}

function wainscotColumn(x: number, top: number, rows: number, phase: number, darken: number) {
  const shapes: Shape[] = [];
  let runStart = 0;
  let runTone = wainscotTone(0, rows, phase);
  for (let row = 1; row <= rows; row += 1) {
    const tone = row < rows ? wainscotTone(row, rows, phase) : null;
    if (tone !== runTone) {
      const darkened = runTone <= 1 ? runTone : shade(runTone - darken);
      shapes.push(rect(x, top + runStart, 1, row - runStart, "wood", darkened));
      runStart = row;
      runTone = tone ?? runTone;
    }
  }
  return shapes;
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
  for (let x = left; x < right; x += 1) {
    shapes.push(...wainscotColumn(x, wall.wainscotTop, wainscotRows, x - left + 7, 0));
  }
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
  const wainscotRows = wall.floorTop - wall.wainscotTop;
  const shapes: Shape[] = [];
  for (let depth = 1; depth <= sideWallDepth; depth += 1) {
    const x = corner - depth;
    const plasterTop = Math.max(room.top + RIM_WIDTH, underChamfer(layout, x));
    const wainscotTop = wall.wainscotTop + depth;
    shapes.push(
      rect(x, plasterTop, 1, wainscotTop - plasterTop, "plaster", SIDE_PLASTER),
      pixel(x, plasterTop, "wood", 0),
      pixel(x, plasterTop + 1, "plaster", 2),
      ...wainscotColumn(x, wainscotTop, wainscotRows, depth + 1, 1),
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

function windowShapes(left: number, top: number, width: number, height: number): Shape[] {
  const right = left + width;
  const bottom = top + height;
  const glassLeft = left + 5;
  const glassRight = right - 5;
  const glassTop = top + 3;
  const glassBottom = bottom - 7;
  const glassWidth = glassRight - glassLeft;
  const glassHeight = glassBottom - glassTop;
  const mullion = left + width / 2 - 1;
  const transom = glassTop + Math.floor(glassHeight / 2) - 1;
  const shapes: Shape[] = [
    rect(left, top, width, height, "wood", 1),
    rect(left + 1, top + 1, width - 2, height - 2, "wood", 7),
    rect(left + 1, top + 1, width - 2, 1, "wood", 8),
    rect(left + 1, top + 1, 1, height - 2, "wood", 8),
    rect(right - 2, top + 2, 1, height - 3, "wood", 6),
    rect(glassLeft - 1, glassTop - 1, glassWidth + 2, glassHeight + 1, "wood", 4),
  ];
  const panes = [
    { x: glassLeft, y: glassTop, width: mullion - glassLeft, height: transom - glassTop },
    { x: mullion + 2, y: glassTop, width: glassRight - mullion - 2, height: transom - glassTop },
    { x: glassLeft, y: transom + 2, width: mullion - glassLeft, height: glassBottom - transom - 2 },
    {
      x: mullion + 2,
      y: transom + 2,
      width: glassRight - mullion - 2,
      height: glassBottom - transom - 2,
    },
  ];
  for (const pane of panes) {
    shapes.push(
      rect(pane.x, pane.y, pane.width, pane.height, "glow", 8),
      rect(pane.x, pane.y + pane.height - 2, pane.width, 2, "glow", 7),
      rect(pane.x, pane.y, 1, pane.height, "glow", 7),
      rect(pane.x, pane.y, pane.width, 1, "glow", 5),
    );
  }
  shapes.push(
    rect(mullion, glassTop, 1, glassHeight, "wood", 8),
    rect(mullion + 1, glassTop, 1, glassHeight, "wood", 6),
    rect(glassLeft, transom, glassWidth, 1, "wood", 8),
    rect(glassLeft, transom + 1, glassWidth, 1, "wood", 6),
    rect(left + 1, bottom - 6, width - 2, 1, "wood", 8),
    rect(left + 1, bottom - 5, width - 2, 1, "wood", 7),
    rect(left + 1, bottom - 4, width - 2, 1, "wood", 7),
    rect(left + 1, bottom - 3, width - 2, 1, "wood", 6),
    rect(left + 1, bottom - 2, width - 2, 1, "wood", 4),
  );
  return shapes;
}

function windows(layout: GalleryLayout): Shape[] {
  const { centres, top, width, height } = layout.windows;
  return centres.flatMap((centre) =>
    windowShapes(Math.round(centre - width / 2), top, width, height),
  );
}

function ringOffset(dx: number, dy: number, halfWidth: number, rise: number): number {
  let low = -rise + 1;
  let high = 60;
  for (let step = 0; step < 24; step += 1) {
    const mid = (low + high) / 2;
    const reach = (dx / (halfWidth + mid)) ** 2 + (dy / (rise + mid)) ** 2;
    if (reach > 1) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return (low + high) / 2;
}

function ringToneAt(t: number): number {
  if (t < 0) {
    return 1;
  }
  return ARCH_RING[Math.floor(t)] ?? ARCH_BODY;
}

function smoothRingTone(
  x: number,
  y: number,
  centre: number,
  spring: number,
  halfWidth: number,
): Shade {
  let total = 0;
  for (const [sx, sy] of RING_SAMPLES) {
    total += ringToneAt(
      ringOffset(x + sx - centre, spring - (y + sy), halfWidth, ARCH_OPENING_RISE),
    );
  }
  return shade(Math.round(total / RING_SAMPLES.length));
}

function pilaster(x: number, spring: number, floorEnd: number): Shape[] {
  const right = x + PILASTER_WIDTH;
  const shaftTop = spring + CAPITAL.length;
  const baseTop = floorEnd - BASE.length;
  const panelLeft = x + 3;
  const panelRight = right - 3;
  const panelTop = shaftTop + 2;
  const panelBottom = baseTop - 2;
  return [
    rect(x, shaftTop, PILASTER_WIDTH, baseTop - shaftTop, "wood", ARCH_BODY),
    rect(x, shaftTop, 1, baseTop - shaftTop, "wood", 1),
    rect(right - 1, shaftTop, 1, baseTop - shaftTop, "wood", 1),
    rect(x + 1, shaftTop, 1, baseTop - shaftTop, "wood", 8),
    rect(right - 2, shaftTop, 1, baseTop - shaftTop, "wood", 6),
    rect(panelLeft, panelTop, panelRight - panelLeft, panelBottom - panelTop, "wood", 7),
    rect(panelLeft, panelTop, panelRight - panelLeft, 1, "wood", 4),
    rect(panelLeft, panelTop, 1, panelBottom - panelTop, "wood", 4),
    rect(panelLeft + 1, panelBottom - 1, panelRight - panelLeft - 1, 1, "wood", 8),
    rect(panelRight - 1, panelTop + 1, 1, panelBottom - panelTop - 1, "wood", 8),
    rect(x, shaftTop, PILASTER_WIDTH, 1, "wood", 4),
    ...CAPITAL.map((tone, row) => rect(x - 1, spring + row, PILASTER_WIDTH + 2, 1, "wood", tone)),
    ...BASE.map((tone, row) => rect(x - 1, baseTop + row, PILASTER_WIDTH + 2, 1, "wood", tone)),
    rect(x - 1, spring, 1, CAPITAL.length, "wood", 1),
    rect(right, spring, 1, CAPITAL.length, "wood", 1),
    rect(x - 1, baseTop, 1, BASE.length, "wood", 1),
    rect(right, baseTop, 1, BASE.length, "wood", 1),
  ];
}

function archway(layout: GalleryLayout): Shape[] {
  const { arch, room, backWall: wall } = layout;
  const { left, right } = arch;
  const width = right - left;
  const centre = (left + right) / 2;
  const blockTop = room.top - ARCH_BLOCK_ABOVE_ROOM;
  const spring = wall.top + ARCH_CAPITAL_BELOW_WALL_TOP;
  const openingHalf = width / 2 - PILASTER_WIDTH;
  const floorEnd = wall.floorTop + PILASTER_BASE_PAST_FLOOR;
  const ringWidth = ARCH_RING.length;
  const insetTop = blockTop + 4 + ARCH_INSET_FROM_EDGE;
  const insetLeft = left + ARCH_INSET_FROM_EDGE;
  const insetRight = right - 1 - ARCH_INSET_FROM_EDGE;
  const shapes: Shape[] = [
    rect(left - 3, blockTop - 3, width + 6, 1, "wood", 6),
    rect(left - 2, blockTop - 2, width + 4, 1, "wood", 7),
    rect(left - 1, blockTop - 1, width + 2, 1, "wood", 0),
    rect(left, blockTop, width, spring - blockTop, "wood", ARCH_BODY),
    rect(left, blockTop, width, 1, "wood", 8),
    rect(left, blockTop + 1, width, 1, "wood", 7),
    rect(left, blockTop + 2, width, 1, "wood", 6),
    rect(left, blockTop + 3, width, 1, "wood", 3),
    rect(left - 1, blockTop, 1, spring - blockTop, "wood", 1),
    rect(right, blockTop, 1, spring - blockTop, "wood", 1),
  ];
  for (let y = blockTop + 4; y < spring; y += 1) {
    const dy = spring - (y + 0.5);
    let openLeft = Infinity;
    let openRight = -Infinity;
    for (let x = left; x < right; x += 1) {
      const t = ringOffset(x + 0.5 - centre, dy, openingHalf, ARCH_OPENING_RISE);
      if (t < -1) {
        openLeft = Math.min(openLeft, x);
        openRight = Math.max(openRight, x + 1);
      } else if (t < ringWidth + 1) {
        shapes.push(pixel(x, y, "wood", smoothRingTone(x, y, centre, spring, openingHalf)));
      } else if (y >= insetTop && x >= insetLeft && x <= insetRight) {
        const onArc =
          t < ringWidth + ARCH_INSET_FROM_RING + 1 && t >= ringWidth + ARCH_INSET_FROM_RING;
        const onEdge = y === insetTop || x === insetLeft || x === insetRight;
        const besideArc =
          t >= ringWidth + ARCH_INSET_FROM_RING + 1 && t < ringWidth + ARCH_INSET_FROM_RING + 2;
        const besideEdge = y === insetTop + 1 || x === insetLeft + 1 || x === insetRight - 1;
        if (onArc || onEdge) {
          shapes.push(pixel(x, y, "wood", 5));
        } else if (besideArc || besideEdge) {
          shapes.push(pixel(x, y, "wood", 8));
        }
      }
    }
    if (openRight > openLeft) {
      shapes.push(...parquet({ x: openLeft, y, width: openRight - openLeft, height: 1 }));
    }
  }
  const openingLeft = left + PILASTER_WIDTH;
  const openingRight = right - PILASTER_WIDTH;
  shapes.push(
    ...parquet({
      x: openingLeft,
      y: spring,
      width: openingRight - openingLeft,
      height: floorEnd - spring,
    }),
    pattern(Math.round(centre) - 7, blockTop + 4, KEYSTONE, tones("wood", "012345678")),
    ...pilaster(left, spring, floorEnd),
    ...pilaster(right - PILASTER_WIDTH, spring, floorEnd),
  );
  return shapes;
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
