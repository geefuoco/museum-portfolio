import { expect, it } from "vitest";
import { checkPainting, paintingFrame } from "./painting";

function png(...size: number[]) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const header = [0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52];
  return Uint8Array.from([...signature, ...header, ...size]);
}

it.each([
  [0, 0],
  [0.74, 0],
  [0.75, 1],
  [5.9, 7],
  [6, 0],
  [7.5, 2],
])("at %d seconds shows frame %d of the loop", (seconds, frame) => {
  expect(paintingFrame(seconds)).toBe(frame);
});

it("accepts a painting with eight frames and the light the piece casts", () => {
  expect(checkPainting("pixel-tracker", png(0, 0, 5, 232, 0, 0, 0, 160))).toEqual([]);
});

it.each([
  ["another size", png(0, 0, 0, 35, 0, 0, 0, 34), "is 35x34"],
  ["another format", new Uint8Array(1000), "is not a PNG"],
  ["a truncated header", png(0, 0, 5, 232), "is not a PNG"],
])("rejects a painting with %s", (_, file, problem) => {
  expect(checkPainting("pixel-tracker", file)).toEqual([
    `Exhibit "pixel-tracker" painting ${problem}, but must be a 1512x160 PNG: 8 frames of 168x160 in a row, then the light the piece casts`,
  ]);
});
