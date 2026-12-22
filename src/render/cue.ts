import type { Rect } from "../core/geometry";

const glyphs = {
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
};
const word = ["R", "E", "A", "D"] as const;

const WIDTH = 49;
const HEIGHT = 21;
const GAP = 5;

function drawGlyph(
  ctx: CanvasRenderingContext2D,
  letter: keyof typeof glyphs,
  left: number,
  top: number,
) {
  for (const [row, line] of glyphs[letter].entries())
    for (const [column, dot] of [...line].entries())
      if (dot === "#") ctx.fillRect(left + column, top + row, 1, 1);
}

export function drawCue(ctx: CanvasRenderingContext2D, display: Rect) {
  ctx.save();
  ctx.scale(2, 2);
  ctx.translate(
    Math.round(display.x + display.width / 2 - WIDTH / 2),
    Math.round(display.y - HEIGHT - GAP),
  );
  const middle = Math.floor(WIDTH / 2);
  ctx.fillStyle = "#a8782a";
  ctx.fillRect(1, 0, WIDTH - 2, HEIGHT);
  ctx.fillRect(0, 1, WIDTH, HEIGHT - 2);
  for (let row = 0; row < 4; row++) ctx.fillRect(middle - 3 + row, HEIGHT + row, 7 - 2 * row, 1);
  ctx.fillStyle = "#07070e";
  ctx.fillRect(1, 1, WIDTH - 2, HEIGHT - 2);
  for (let row = 0; row < 3; row++)
    ctx.fillRect(middle - 2 + row, HEIGHT - 1 + row, 5 - 2 * row, 1);
  ctx.fillStyle = "#e68a39";
  ctx.fillRect(4, 3, 13, 15);
  ctx.fillStyle = "#57291d";
  ctx.fillRect(5, 4, 11, 11);
  ctx.fillStyle = "#fff0aa";
  drawGlyph(ctx, "E", 8, 6);
  ctx.fillStyle = "#ffe9b8";
  for (const [index, letter] of word.entries()) drawGlyph(ctx, letter, 21 + 6 * index, 7);
  ctx.restore();
}
