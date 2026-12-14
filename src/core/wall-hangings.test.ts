import { describe, expect, it } from "vitest";
import { createFrame, drawShapes, materialAt } from "./raster";
import { rect } from "./shapes";
import { wallHanging } from "./wall-hangings";

function teal(width: number, height: number) {
  return [rect(0, 0, width, height, "teal", 4)];
}

describe("wall hanging", () => {
  const hanging = wallHanging(teal, { width: 20, height: 10 });
  const frame = createFrame(40, 30);
  drawShapes(frame, hanging.shapes);

  it("hangs the painting inside a four-pixel gilt frame with a dark outline", () => {
    expect(hanging.width).toBe(28);
    expect(hanging.interior).toEqual({ x: 4, y: 4, width: 20, height: 10 });
    expect(materialAt(frame, 4, 4)).toEqual({ ramp: "teal", shade: 4 });
    expect(materialAt(frame, 23, 13)).toEqual({ ramp: "teal", shade: 4 });
    expect(materialAt(frame, 0, 8)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 27, 8)).toEqual({ ramp: "wood", shade: 0 });
  });

  it("bevels the gilt: the outer slope is lit top-left, the inner slope is lit bottom-right", () => {
    expect(materialAt(frame, 1, 8)).toEqual({ ramp: "brass", shade: 8 });
    expect(materialAt(frame, 26, 8)).toEqual({ ramp: "brass", shade: 3 });
    expect(materialAt(frame, 8, 16)).toEqual({ ramp: "brass", shade: 3 });
    expect(materialAt(frame, 2, 8)).toEqual({ ramp: "brass", shade: 6 });
    expect(materialAt(frame, 3, 8)).toEqual({ ramp: "brass", shade: 1 });
    expect(materialAt(frame, 24, 8)).toEqual({ ramp: "brass", shade: 5 });
    expect(materialAt(frame, 1, 1)).toEqual({ ramp: "brass", shade: 8 });
  });

  it("studs the middle gilt ring with beads every four pixels", () => {
    expect(materialAt(frame, 5, 2)).toEqual({ ramp: "brass", shade: 8 });
    expect(materialAt(frame, 9, 2)).toEqual({ ramp: "brass", shade: 8 });
    expect(materialAt(frame, 7, 2)).toEqual({ ramp: "brass", shade: 6 });
    expect(materialAt(frame, 6, 15)).toEqual({ ramp: "brass", shade: 6 });
    expect(materialAt(frame, 2, 5)).toEqual({ ramp: "brass", shade: 8 });
  });

  it("casts a thin shadow on the wall below the frame", () => {
    expect(materialAt(frame, 5, 18)).toEqual({ ramp: "plaster", shade: 2 });
    expect(materialAt(frame, 14, 19)).toBeUndefined();
  });

  it("puts a brass plaque with an engraved line centred under the frame", () => {
    expect(materialAt(frame, 7, 22)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 10, 21)).toEqual({ ramp: "brass", shade: 7 });
    expect(materialAt(frame, 14, 22)).toEqual({ ramp: "brass", shade: 2 });
    expect(materialAt(frame, 3, 22)).toBeUndefined();
    expect(hanging.height).toBe(25);
  });
});
