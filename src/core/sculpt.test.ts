import { describe, expect, it } from "vitest";
import { createFrame, drawShapes, materialAt } from "./raster";
import { cells, lathe, outlined, paint, polygonCells } from "./sculpt";

describe("sculpt", () => {
  it("rings a drawn part with a one pixel ink outline", () => {
    const part = cells();
    paint(part, 2, 2, { ramp: "brass", shade: 4 });
    paint(part, 3, 2, { ramp: "brass", shade: 4 });
    const frame = createFrame(6, 5);
    drawShapes(frame, outlined(part));
    const ink = { ramp: "ink", shade: 5 };
    expect(materialAt(frame, 2, 2)).toEqual({ ramp: "brass", shade: 4 });
    for (const [x, y] of [
      [1, 2],
      [4, 2],
      [2, 1],
      [3, 3],
    ] as const) {
      expect(materialAt(frame, x, y)).toEqual(ink);
    }
    expect(materialAt(frame, 1, 1)).toBeUndefined();
  });

  it("turns a lathe profile into rows of the given widths, lit from the left", () => {
    const part = lathe(10.5, 0, [{ half: 1.5 }, { half: 3.5 }], "terracotta", 0, 8);
    const row = (y: number): number[] =>
      [...part.values()].filter((cell) => cell.y === y).map((cell) => cell.x);
    expect(row(0).sort((a, b) => a - b)).toEqual([9, 10, 11]);
    expect(row(1).sort((a, b) => a - b)).toEqual([7, 8, 9, 10, 11, 12, 13]);
    const shadeAt = (x: number): number => part.get(`${x},1`)?.material.shade ?? -1;
    expect(shadeAt(8)).toBeGreaterThan(shadeAt(12));
  });

  it("fills the pixels whose centres lie inside a polygon", () => {
    const square = polygonCells(
      [
        { x: 0, y: 0 },
        { x: 3, y: 0 },
        { x: 3, y: 2 },
        { x: 0, y: 2 },
      ],
      () => ({ ramp: "stone", shade: 3 }),
    );
    expect(square.size).toBe(6);
  });
});
