import { sunlight, SUN } from "../core/sunlight";
import { type Heading, VISITOR_SCALE, visitorPosition } from "../core/stride";
import type { Point, Rect } from "../core/geometry";
import { drawCue } from "./cue";
import { drawVisitor } from "./visitor";

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function layer(width: number, height: number) {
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
  for (const [i, x, y] of [
    [0, 95, 95],
    [1, 543, 116],
    [2, 77, 78],
  ]) {
    ctx.globalAlpha = Math.max(0, Math.sin(time * 1.5 + i * 2.1)) ** 14;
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

export async function stationRenderer(canvas: HTMLCanvasElement) {
  const [room, sheet, near, shade] = await Promise.all([
    loadImage(new URL("./station-gallery.png", import.meta.url).href),
    loadImage(new URL("./walk.png", import.meta.url).href),
    loadImage(new URL("./balcony.png", import.meta.url).href),
    loadImage(new URL("./station-shade.png", import.meta.url).href),
  ]);
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.imageSmoothingEnabled = false;
  const stage = layer(640, 360);
  const sprite = layer(112, 168);
  const balcony = layer(672, 372);
  balcony.drawImage(near, 0, 0, 672, 372);
  const mask = layer(112, 168);
  const cast = layer(640, 80);
  return (
    feet: Point,
    facing: Heading,
    frame: number | null,
    time: number,
    still: boolean,
    idleSeconds = 0,
    cue: Rect | null = null,
  ) => {
    const x = Math.round(feet.x),
      y = Math.round(feet.y);
    sprite.clearRect(0, 0, 112, 168);
    sprite.save();
    sprite.translate(56, 152);
    drawVisitor(sprite, sheet, facing, frame, VISITOR_SCALE, idleSeconds);
    sprite.restore();
    mask.clearRect(0, 0, 112, 168);
    mask.drawImage(sprite.canvas, 0, 0);
    mask.globalCompositeOperation = "source-in";
    mask.fillStyle = "#0d0716";
    mask.fillRect(0, 0, 112, 168);
    mask.globalCompositeOperation = "source-over";
    const sunlightStrength = directLight(x, y);
    sprite.save();
    sprite.globalCompositeOperation = "source-atop";
    sprite.fillStyle = sunlightStrength
      ? `rgba(255,199,108,${sunlightStrength * 0.23})`
      : "#ffbe5806";
    sprite.fillRect(0, 0, 112, 168);
    sprite.restore();
    stage.drawImage(room, 0, 0);
    if (y < 245) {
      cast.clearRect(0, 0, 640, 80);
      cast.save();
      cast.setTransform(1, 0, -SUN.across, -SUN.depth, x, y - 160);
      cast.drawImage(mask.canvas, -28, -76, 56, 84);
      cast.restore();
      cast.globalCompositeOperation = "source-in";
      cast.drawImage(shade, 0, 0);
      cast.globalCompositeOperation = "source-over";
      stage.drawImage(cast.canvas, 0, 160);
    }
    air(stage, time);
    contactShadow(stage, x, y, mask.canvas);
    ctx.drawImage(stage.canvas, 0, 0, 1280, 720);
    const position = visitorPosition(feet);
    ctx.drawImage(sprite.canvas, position.x - 56, position.y - 152);
    const dx = still ? 0 : Math.round((320 - x) * 0.0435) * 2;
    const dy = still ? 0 : Math.round((318 - y) * 0.0175) * 2;
    ctx.drawImage(balcony.canvas, -32 + dx, -16 + dy, 1344, 744);
    if (cue) drawCue(ctx, cue);
  };
}
