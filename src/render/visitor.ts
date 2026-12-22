import { idleFrame, type Heading, VISITOR_SCALE } from "../core/stride";
import { museumArt } from "./art";

export function drawVisitor(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  facing: Heading,
  frame: number | null,
  scale = VISITOR_SCALE,
  idleSeconds = 0,
) {
  const { rows, idleFrames, anchor } = museumArt.avatar;
  const { width, height } = museumArt.avatar.frame;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet,
    (frame === null ? idleFrame(idleSeconds) : idleFrames + frame) * width,
    rows.indexOf(facing) * height,
    width,
    height,
    -anchor.x * scale,
    -anchor.y * scale,
    width * scale,
    height * scale,
  );
}
