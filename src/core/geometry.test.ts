import { describe, expect, it } from "vitest";
import { tileCenter } from "./geometry";

describe("tileCenter", () => {
  it("returns the pixel centre of a tile on a 16px grid", () => {
    expect(tileCenter({ column: 2, row: 3 }, 16)).toEqual({ x: 40, y: 56 });
  });
});
