import { describe, expect, it } from "vitest";
import { createFrame, drawShapes, materialAt } from "./raster";
import { rect } from "./shapes";
import { wallHanging } from "./wall-hangings";

function teal(width: number, height: number) {
  return [rect(0, 0, width, height, "teal", 2)];
}

describe("wall hanging", () => {
  const hanging = wallHanging(teal, { width: 20, height: 10 });
  const frame = createFrame(40, 30);
  drawShapes(frame, hanging.shapes);

  it("hangs the painting inside a gilt frame with a dark outline", () => {
    expect(hanging.interior).toEqual({ x: 3, y: 3, width: 20, height: 10 });
    expect(materialAt(frame, 3, 3)).toEqual({ ramp: "teal", shade: 2 });
    expect(materialAt(frame, 22, 12)).toEqual({ ramp: "teal", shade: 2 });
    expect(materialAt(frame, 0, 8)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 1, 8)?.ramp).toBe("brass");
    expect(materialAt(frame, 24, 8)?.ramp).toBe("brass");
  });

  it("puts a brass plaque centred under the frame", () => {
    expect(materialAt(frame, 13, 18)?.ramp).toBe("brass");
    expect(materialAt(frame, 2, 18)).toBeUndefined();
    expect(hanging.height).toBeGreaterThan(18);
  });
});
