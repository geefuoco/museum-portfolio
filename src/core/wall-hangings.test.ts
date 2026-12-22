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

  it("hangs the painting inside a three-pixel gilt frame with a dark outline", () => {
    expect(hanging.width).toBe(26);
    expect(hanging.interior).toEqual({ x: 3, y: 3, width: 20, height: 10 });
    expect(materialAt(frame, 3, 3)).toEqual({ ramp: "teal", shade: 4 });
    expect(materialAt(frame, 22, 12)).toEqual({ ramp: "teal", shade: 4 });
    expect(materialAt(frame, 0, 8)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 25, 8)).toEqual({ ramp: "wood", shade: 0 });
  });

  it("bevels the gilt: the outer slope is lit top-left, the inner slope is lit bottom-right", () => {
    expect(materialAt(frame, 1, 8)).toEqual({ ramp: "brass", shade: 8 });
    expect(materialAt(frame, 8, 1)).toEqual({ ramp: "brass", shade: 8 });
    expect(materialAt(frame, 24, 8)).toEqual({ ramp: "brass", shade: 4 });
    expect(materialAt(frame, 8, 14)).toEqual({ ramp: "brass", shade: 4 });
    expect(materialAt(frame, 2, 8)).toEqual({ ramp: "brass", shade: 2 });
    expect(materialAt(frame, 23, 8)).toEqual({ ramp: "brass", shade: 6 });
    expect(materialAt(frame, 8, 13)).toEqual({ ramp: "brass", shade: 6 });
  });

  it("casts a thin shadow on the wall below the frame", () => {
    expect(materialAt(frame, 5, 16)).toEqual({ ramp: "plaster", shade: 2 });
    expect(materialAt(frame, 14, 17)).toBeUndefined();
  });

  it("puts a brass plaque with an engraved line centred under the frame", () => {
    expect(materialAt(frame, 6, 21)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 10, 20)).toEqual({ ramp: "brass", shade: 7 });
    expect(materialAt(frame, 12, 21)).toEqual({ ramp: "brass", shade: 2 });
    expect(materialAt(frame, 3, 21)).toBeUndefined();
    expect(hanging.height).toBe(24);
  });
});
