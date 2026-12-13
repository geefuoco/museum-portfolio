import { describe, expect, it } from "vitest";
import { floorPool, lightAt, windowBeam, type Lighting } from "./lighting";

const opening = { left: 45, right: 65, sill: 26 };
const shaft = windowBeam(opening, { reach: 50, spread: 10, strength: 2 });

function lit(partial: Partial<Lighting>): Lighting {
  return { ambient: 0, lamps: [], beams: [], warmth: { strength: 0, ramps: [] }, ...partial };
}

describe("windowBeam", () => {
  it("starts at the window sill as wide as the window and widens by the spread on each side", () => {
    expect(shaft).toEqual({
      top: 26,
      bottom: 76,
      topLeft: 45,
      topRight: 65,
      bottomLeft: 35,
      bottomRight: 75,
      strength: 2,
    });
  });
});

describe("floorPool", () => {
  it("is a lamp on the floor whose vertical reach is squashed to the pool's height", () => {
    expect(
      floorPool({ x: 57, y: 84 }, { width: 44, height: 22, rim: 0.25 }, 1.5, ["parquet"]),
    ).toEqual({
      x: 57,
      y: 84,
      radius: 22,
      strength: 1.5,
      squash: 0.5,
      rim: 0.25,
      lights: ["parquet"],
    });
  });
});

describe("lightAt", () => {
  it("is the ambient where no light reaches", () => {
    expect(lightAt(lit({ ambient: -1, beams: [shaft] }), { x: 160, y: 50 }, "parquet")).toBe(-1);
  });

  it("is full strength in the middle of a shaft just below the sill", () => {
    expect(lightAt(lit({ beams: [shaft] }), { x: 55, y: 30 }, "parquet")).toBeCloseTo(2);
  });

  it("lights the widened foot of a shaft that the window itself does not overhang", () => {
    expect(lightAt(lit({ beams: [shaft] }), { x: 40, y: 60 }, "parquet")).toBeGreaterThan(0);
    expect(lightAt(lit({ beams: [shaft] }), { x: 40, y: 30 }, "parquet")).toBe(0);
  });

  it("fades a shaft out by its far end and stops beyond it", () => {
    const near = lightAt(lit({ beams: [shaft] }), { x: 55, y: 40 }, "parquet");
    const far = lightAt(lit({ beams: [shaft] }), { x: 55, y: 70 }, "parquet");
    expect(far).toBeLessThan(near);
    expect(lightAt(lit({ beams: [shaft] }), { x: 55, y: 77 }, "parquet")).toBe(0);
  });

  it("reaches twice as far sideways as up and down for a pool twice as wide as tall", () => {
    const pool = floorPool({ x: 100, y: 100 }, { width: 40, height: 20, rim: 1 }, 1, ["parquet"]);
    const sideways = lightAt(lit({ lamps: [pool] }), { x: 110, y: 100 }, "parquet");
    const downwards = lightAt(lit({ lamps: [pool] }), { x: 100, y: 105 }, "parquet");
    expect(sideways).toBeCloseTo(downwards);
    expect(lightAt(lit({ lamps: [pool] }), { x: 100, y: 111 }, "parquet")).toBe(0);
  });

  it("adds lights together on top of the ambient", () => {
    const lamp = { x: 10, y: 10, radius: 5, strength: 1 };
    expect(
      lightAt(lit({ ambient: 0.5, lamps: [lamp, lamp] }), { x: 10, y: 10 }, "parquet"),
    ).toBeCloseTo(2.5);
  });

  it("lights only the floor under a pool, not what stands on it", () => {
    const pool = floorPool({ x: 100, y: 100 }, { width: 40, height: 20, rim: 1 }, 1, ["parquet"]);
    expect(lightAt(lit({ lamps: [pool] }), { x: 100, y: 100 }, "parquet")).toBeCloseTo(1);
    expect(lightAt(lit({ lamps: [pool] }), { x: 100, y: 100 }, "wood")).toBe(0);
  });

  it("keeps a pool at full strength inside its rim and fades it only across the rim", () => {
    const pool = floorPool({ x: 100, y: 100 }, { width: 40, height: 20, rim: 0.25 }, 2, [
      "parquet",
    ]);
    expect(lightAt(lit({ lamps: [pool] }), { x: 114, y: 100 }, "parquet")).toBeCloseTo(2);
    expect(lightAt(lit({ lamps: [pool] }), { x: 117.5, y: 100 }, "parquet")).toBeCloseTo(1);
    expect(lightAt(lit({ lamps: [pool] }), { x: 120, y: 100 }, "parquet")).toBe(0);
  });

  it("lights only the named ramps with a beam limited to them", () => {
    const floorShaft = windowBeam(opening, {
      reach: 50,
      spread: 10,
      strength: 1,
      lights: ["parquet"],
    });
    const lighting = lit({ beams: [shaft, floorShaft] });
    expect(lightAt(lighting, { x: 55, y: 30 }, "parquet")).toBeCloseTo(3);
    expect(lightAt(lighting, { x: 55, y: 30 }, "wood")).toBeCloseTo(2);
  });
});
