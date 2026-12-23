import type { ArtImage, ArtManifest, PedestalArt, StatueArt } from "../core/art";
import type { AvatarPose, Drawing } from "../core/draw-list";
import { isOccupied, type OccupiedDisplay } from "../core/interaction";
import { PAINTING_FRAMES, PAINTING_HEIGHT, PAINTING_TOP, PAINTING_WIDTH } from "../core/painting";
import type { ResolvedDisplay } from "../core/placement";
import { sunlight, SUN } from "../core/sunlight";
import { VISITOR_SCALE, visitorPosition } from "../core/stride";
import { museumArt } from "./art";
import { drawCue } from "./cue";
import { drawVisitor } from "./visitor";

const layouts: ArtManifest["layouts"] = museumArt.layouts;

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function loadArt({ file }: ArtImage) {
  return loadImage(file.href);
}

export function layer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

function lightPool(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, color);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function air(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [cx, cy] of [
    [253, 42],
    [387, 42],
    [585, 265],
    [320, 110],
  ]) {
    ctx.globalAlpha = 0.13 + 0.03 * Math.sin(time * 2 + cx) + 0.025 * Math.sin(time * 3.4 + cy);
    lightPool(ctx, cx, cy, 28, "#ffab4b");
  }
  for (let i = 0; i < 54; i++) {
    const t = time * (0.023 + (i % 7) * 0.002) + i * 0.618;
    const f = t - Math.floor(t);
    const cx = i % 2 === 0 ? 160 : 495;
    const v = Math.floor(212 - 150 * f);
    const u = Math.round(
      cx + Math.sin(i * 523.47) * 39 + Math.cos(t * 7 + i) * 6 + (v - 70) * 0.17,
    );
    ctx.globalAlpha = Math.sin(Math.PI * f) ** 2 * (0.5 + 0.45 * Math.sin(t * 16 + i));
    ctx.fillStyle = "#ffdf98";
    ctx.fillRect(u, v, 1, 1);
    if (i % 4 === 0) lightPool(ctx, u, v, 3, "#e4b44b70");
  }
  ctx.restore();
}

function glints(ctx: CanvasRenderingContext2D, time: number, points: PedestalArt["glints"]) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [x, y, delay] of points) {
    ctx.globalAlpha = Math.max(0, Math.sin(time * 1.5 + delay)) ** 14;
    lightPool(ctx, x, y, 9, "#ffe2a896");
    ctx.fillStyle = "#fff7e0";
    ctx.fillRect(x - 3, y, 7, 1);
    ctx.fillRect(x, y - 4, 1, 9);
  }
  ctx.restore();
}

function contactShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mask: HTMLCanvasElement,
) {
  ctx.save();
  ctx.translate(x, y);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 19);
  shade.addColorStop(0, "#090717e0");
  shade.addColorStop(1, "#09071700");
  ctx.save();
  ctx.scale(1, 0.31);
  ctx.fillStyle = shade;
  ctx.fillRect(-19, -19, 38, 38);
  ctx.restore();
  ctx.globalAlpha = 0.24;
  ctx.transform(1, 0, -0.17, -0.24, 0, 0);
  ctx.drawImage(mask, -28, -76, 56, 84);
  ctx.restore();
}

function directLight(x: number, y: number) {
  let total = 0;
  for (let v = -5; v <= 5; v += 2)
    for (let u = -12; u <= 12; u += 3) {
      if (sunlight(2 * x + u, 2 * y + v)) total++;
    }
  return total / 54;
}

async function loadStatue({ image, shade }: StatueArt) {
  const [statue, cast] = await Promise.all([loadArt(image), loadArt(shade)]);
  return { image: statue, shade: cast };
}

async function loadDisplay(
  { name, exhibit }: OccupiedDisplay,
  pedestals: Record<string, PedestalArt>,
  siteRoot: string,
) {
  const pedestalArt = pedestals[name];
  if (!pedestalArt) throw Error(`Display "${name}" has no pedestal art`);
  const [pedestal, shade, painting] = await Promise.all([
    loadArt(pedestalArt.image),
    loadArt(pedestalArt.shade),
    loadImage(`${siteRoot}${exhibit.painting}`),
  ]);
  const { centre, glints } = pedestalArt;
  return { centre, glints, pedestal, shade, painting };
}

function drawPainting(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  centre: number,
  frame: number,
) {
  const cell = (index: number) =>
    ctx.drawImage(
      sheet,
      index * PAINTING_WIDTH,
      0,
      PAINTING_WIDTH,
      PAINTING_HEIGHT,
      centre - PAINTING_WIDTH / 2,
      PAINTING_TOP,
      PAINTING_WIDTH,
      PAINTING_HEIGHT,
    );
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  cell(PAINTING_FRAMES);
  ctx.restore();
  cell(frame);
}

async function loadBarrier(door: string, barriers: Record<string, ArtImage>) {
  if (!Object.hasOwn(barriers, door)) throw Error(`Door "${door}" has no barrier art`);
  return [door, await loadArt(barriers[door])] as const;
}

export async function roomPainter(
  layout: string,
  displays: ResolvedDisplay[],
  ropedOff: string[],
  siteRoot: string,
) {
  const art = layouts[layout];
  const occupied = displays.filter(isOccupied);
  const [room, sheet, near, unlitFloor, statue, loaded, barred, standing] = await Promise.all([
    loadArt(art.image),
    loadArt(museumArt.avatar),
    loadArt(art.balcony),
    loadArt(art.floorShade),
    art.founderStatue && loadStatue(art.founderStatue),
    Promise.all(occupied.map((display) => loadDisplay(display, art.pedestals, siteRoot))),
    Promise.all(ropedOff.map((door) => loadBarrier(door, art.barriers))),
    Promise.all(
      Object.entries(art.pieces).map(
        async ([name, image]) => [name, await loadArt(image)] as const,
      ),
    ),
  ]);
  const barriers = new Map(barred);
  const pieces = new Map(standing);
  const front = layer(640, 360);
  const shown = new Map(loaded.map((display, i) => [occupied[i].name, display]));
  const stage = layer(640, 360);
  const sprite = layer(112, 168);
  const balcony = layer(672, 372);
  balcony.drawImage(near, 0, 0, 672, 372);
  const mask = layer(112, 168);
  const cast = layer(640, 80);
  const shade = layer(640, 80);
  shade.drawImage(unlitFloor, 0, 0);
  for (const display of loaded) shade.drawImage(display.shade, 0, 0);
  if (statue) shade.drawImage(statue.shade, 0, 0);

  function posed({ position, heading, walkFrame, idleSeconds }: AvatarPose) {
    sprite.clearRect(0, 0, 112, 168);
    sprite.save();
    sprite.translate(56, 152);
    drawVisitor(sprite, sheet, heading, walkFrame, VISITOR_SCALE, idleSeconds);
    sprite.restore();
    mask.clearRect(0, 0, 112, 168);
    mask.drawImage(sprite.canvas, 0, 0);
    mask.globalCompositeOperation = "source-in";
    mask.fillStyle = "#0d0716";
    mask.fillRect(0, 0, 112, 168);
    mask.globalCompositeOperation = "source-over";
    return { x: Math.round(position.x), y: Math.round(position.y) };
  }

  function drawDisplay({ name, frame, seconds }: Extract<Drawing, { kind: "display" }>) {
    const art = shown.get(name);
    if (!art) throw Error(`Display "${name}" was not loaded`);
    stage.drawImage(art.pedestal, 0, 0);
    drawPainting(stage, art.painting, art.centre, frame);
    glints(stage, seconds, art.glints);
  }

  function drawStatue() {
    if (!statue) throw Error(`Room Layout "${layout}" has no art for its Founder Statue`);
    stage.drawImage(statue.image, 0, 0);
  }

  function drawBarrier(door: string) {
    const barrier = barriers.get(door);
    if (!barrier) throw Error(`The barrier of door "${door}" was not loaded`);
    stage.drawImage(barrier, 0, 0);
  }

  function drawShadow(pose: AvatarPose) {
    const { x, y } = posed(pose);
    if (y >= 245) return;
    cast.clearRect(0, 0, 640, 80);
    cast.save();
    cast.setTransform(1, 0, -SUN.across, -SUN.depth, x, y - 160);
    cast.drawImage(mask.canvas, -28, -76, 56, 84);
    cast.restore();
    cast.globalCompositeOperation = "source-in";
    cast.drawImage(shade.canvas, 0, 0);
    cast.globalCompositeOperation = "source-over";
    stage.drawImage(cast.canvas, 0, 160);
  }

  function drawAvatar(pose: AvatarPose, ctx: CanvasRenderingContext2D) {
    const { x, y } = posed(pose);
    const sunlightStrength = directLight(x, y);
    sprite.save();
    sprite.globalCompositeOperation = "source-atop";
    sprite.fillStyle = sunlightStrength
      ? `rgba(255,199,108,${sunlightStrength * 0.23})`
      : "#ffbe5806";
    sprite.fillRect(0, 0, 112, 168);
    sprite.restore();
    contactShadow(stage, x, y, mask.canvas);
    ctx.drawImage(stage.canvas, 0, 0, 1280, 720);
    const position = visitorPosition(pose.position);
    ctx.drawImage(sprite.canvas, position.x - 56, position.y - 152);
  }

  function drawPiece(name: string, seconds: number, ctx: CanvasRenderingContext2D) {
    const piece = pieces.get(name);
    if (!piece) throw Error(`Piece "${name}" was not loaded`);
    front.clearRect(0, 0, 640, 360);
    front.drawImage(piece, 0, 0);
    air(front, seconds);
    front.globalCompositeOperation = "destination-in";
    front.drawImage(piece, 0, 0);
    front.globalCompositeOperation = "source-over";
    ctx.drawImage(front.canvas, 0, 0, 1280, 720);
  }

  function draw(drawing: Drawing, ctx: CanvasRenderingContext2D) {
    switch (drawing.kind) {
      case "room":
        return stage.drawImage(room, 0, 0);
      case "display":
        return drawDisplay(drawing);
      case "statue":
        return drawStatue();
      case "barrier":
        return drawBarrier(drawing.door);
      case "shadow":
        return drawShadow(drawing.pose);
      case "air":
        return air(stage, drawing.seconds);
      case "avatar":
        return drawAvatar(drawing.pose, ctx);
      case "piece":
        return drawPiece(drawing.name, drawing.seconds, ctx);
      case "balcony":
        return ctx.drawImage(balcony.canvas, drawing.shift.x - 32, drawing.shift.y - 16, 1344, 744);
      case "cue":
        return drawCue(ctx, drawing.area);
    }
  }

  return (ctx: CanvasRenderingContext2D, drawings: Drawing[]) => {
    for (const drawing of drawings) draw(drawing, ctx);
  };
}
