import { expect, it } from "vitest";
import { floorPoint } from "./gallery";

it("keeps feet clear of both ropes and both foreground furniture groups", () => {
  for (const x of [85, 555]) {
    expect(floorPoint({ x, y: 180 })).toEqual({ x, y: 219 });
    expect(floorPoint({ x, y: 320 })).toEqual({ x, y: 244 });
  }
  expect(floorPoint({ x: 320, y: 320 })).toEqual({ x: 320, y: 320 });
});
