import {
  IDLE_HOLDS,
  idleFrame,
  headings,
  type Heading,
  VISITOR_CELL,
  VISITOR_SCALE,
} from "../core/stride";

export function drawVisitor(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  facing: Heading,
  frame: number | null,
  scale = VISITOR_SCALE,
  idleSeconds = 0,
) {
  const row = headings.indexOf(facing);
  const { width, height, x, y } = VISITOR_CELL;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet,
    (frame === null ? idleFrame(idleSeconds) : IDLE_HOLDS.length + frame) * width,
    row * height,
    width,
    height,
    -x * scale,
    -y * scale,
    width * scale,
    height * scale,
  );
}
