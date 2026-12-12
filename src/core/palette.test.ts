import { describe, expect, it } from "vitest";
import { LAMPLIGHT_RAMPS, RAMP_NAMES, SHADES_PER_RAMP, colourOf, rampIndex } from "./palette";

describe("Lamplight palette", () => {
  it("gives every ramp five shades", () => {
    for (const name of RAMP_NAMES) {
      expect(LAMPLIGHT_RAMPS[name]).toHaveLength(SHADES_PER_RAMP);
    }
  });

  it("looks up the colour of a material", () => {
    expect(colourOf({ ramp: "stone", shade: 2 })).toEqual({ r: 0x43, g: 0x50, b: 0x70 });
    expect(colourOf({ ramp: "glow", shade: 4 })).toEqual({ r: 0xff, g: 0xfb, b: 0xe0 });
  });

  it("numbers ramps from one so that zero can mean nothing drawn", () => {
    expect(rampIndex("ink")).toBe(1);
    expect(rampIndex("glow")).toBe(14);
    expect(rampIndex("rose")).toBe(16);
  });
});
