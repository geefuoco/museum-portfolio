import { describe, expect, it } from "vitest";
import { LAMPLIGHT_RAMPS, RAMP_NAMES, SHADES_PER_RAMP, colourOf, rampIndex } from "./palette";

describe("Lamplight palette", () => {
  it("gives every ramp nine shades", () => {
    for (const name of RAMP_NAMES) {
      expect(LAMPLIGHT_RAMPS[name]).toHaveLength(SHADES_PER_RAMP);
    }
  });

  it("looks up the colour of a material", () => {
    expect(colourOf({ ramp: "stone", shade: 4 })).toEqual({ r: 0x6a, g: 0x64, b: 0x60 });
    expect(colourOf({ ramp: "glow", shade: 8 })).toEqual({ r: 0xff, g: 0xf8, b: 0xe0 });
  });

  it("puts an in-between shade halfway between its two key colours", () => {
    expect(colourOf({ ramp: "stone", shade: 1 })).toEqual({ r: 0x3c, g: 0x38, b: 0x35 });
  });

  it("numbers ramps from one so that zero can mean nothing drawn", () => {
    expect(rampIndex("ink")).toBe(1);
    expect(rampIndex("glow")).toBe(14);
    expect(rampIndex("rose")).toBe(16);
  });
});
