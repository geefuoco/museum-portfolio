import { describe, expect, it } from "vitest";
import { lightAt, sunShaft, sunlitFloorPatch, sunlitWindow, type Lighting } from "./lighting";

const window = {
  left: 45,
  right: 65,
  top: 12,
  sill: 26,
  floorLine: 45,
  panes: { columns: 2, rows: 2, mullion: 1 },
};
const sun = { sideways: 0.5, forwards: 1 };
const sunlight = {
  sun,
  floorStrength: 2,
  airStrength: 1,
  floorRamps: ["parquet"] as const,
  airRamps: ["plaster", "parquet"] as const,
};

function lit(partial: Partial<Lighting>): Lighting {
  return { ambient: 0, lamps: [], beams: [], warmth: { strength: 0, ramps: [] }, ...partial };
}

const sunlitRoom = lit({ beams: sunlitWindow(window, sunlight) });

describe("sunlitFloorPatch", () => {
  it("lands the sill 19 above the floor 19 forwards and 9.5 sideways, and the top 33 forwards and 16.5 sideways", () => {
    expect(sunlitFloorPatch(window, sun)).toMatchObject({
      top: 64,
      bottom: 78,
      topLeft: 54.5,
      topRight: 74.5,
      bottomLeft: 61.5,
      bottomRight: 81.5,
      panes: window.panes,
    });
  });
});

describe("sunShaft", () => {
  it("runs through the air from the window sill to the near edge of its floor patch", () => {
    expect(sunShaft(window, sun)).toMatchObject({
      top: 26,
      bottom: 64,
      topLeft: 45,
      topRight: 65,
      bottomLeft: 54.5,
      bottomRight: 74.5,
    });
  });
});

describe("lightAt", () => {
  it("lights the middle of a floor pane at the full floor strength", () => {
    expect(lightAt(sunlitRoom, { x: 61.25, y: 67.5 }, "parquet")).toBeCloseTo(2);
  });

  it("leaves the mullion shadow lines across the patch dark", () => {
    expect(lightAt(sunlitRoom, { x: 66.25, y: 67.5 }, "parquet")).toBe(0);
    expect(lightAt(sunlitRoom, { x: 61.25, y: 71 }, "parquet")).toBe(0);
  });

  it("keeps the far end of the patch at full strength and stops beyond it", () => {
    expect(lightAt(sunlitRoom, { x: 66.25, y: 77.5 }, "parquet")).toBeCloseTo(2);
    expect(lightAt(sunlitRoom, { x: 66.25, y: 79 }, "parquet")).toBe(0);
  });

  it("does not light the floor straight below the window, only where the slanted sun lands", () => {
    expect(lightAt(sunlitRoom, { x: 50, y: 70 }, "parquet")).toBe(0);
  });

  it("lights only the floor in the patch, not what stands on it", () => {
    expect(lightAt(sunlitRoom, { x: 61.25, y: 67.5 }, "wood")).toBe(0);
  });

  it("lights the shaft as one solid band on the named ramps all the way to the patch", () => {
    expect(lightAt(sunlitRoom, { x: 55, y: 30 }, "plaster")).toBeCloseTo(1);
    expect(lightAt(sunlitRoom, { x: 64.5, y: 63.5 }, "parquet")).toBeCloseTo(1);
    expect(lightAt(sunlitRoom, { x: 55, y: 30 }, "wood")).toBe(0);
  });

  it("warms the shaft by its own air warmth and the floor patch by the sunlight's warmth", () => {
    const [shaft, patch] = sunlitWindow(window, { ...sunlight, warmth: 2, airWarmth: 1 });
    expect(shaft?.warmth).toBe(1);
    expect(patch?.warmth).toBe(2);
  });

  it("is the ambient where no light reaches", () => {
    expect(lightAt({ ...sunlitRoom, ambient: -1 }, { x: 160, y: 50 }, "parquet")).toBe(-1);
  });

  it("reaches twice as far sideways as up and down for a lamp squashed to half height", () => {
    const lamp = { x: 100, y: 100, radius: 20, strength: 1, squash: 0.5 };
    const sideways = lightAt(lit({ lamps: [lamp] }), { x: 110, y: 100 }, "parquet");
    const downwards = lightAt(lit({ lamps: [lamp] }), { x: 100, y: 105 }, "parquet");
    expect(sideways).toBeCloseTo(downwards);
    expect(lightAt(lit({ lamps: [lamp] }), { x: 100, y: 111 }, "parquet")).toBe(0);
  });

  it("keeps a lamp at full strength inside its rim and fades it only across the rim", () => {
    const lamp = { x: 100, y: 100, radius: 20, strength: 2, rim: 0.25 };
    expect(lightAt(lit({ lamps: [lamp] }), { x: 114, y: 100 }, "parquet")).toBeCloseTo(2);
    expect(lightAt(lit({ lamps: [lamp] }), { x: 117.5, y: 100 }, "parquet")).toBeCloseTo(1);
    expect(lightAt(lit({ lamps: [lamp] }), { x: 120, y: 100 }, "parquet")).toBe(0);
  });

  it("adds lights together on top of the ambient", () => {
    const lamp = { x: 10, y: 10, radius: 5, strength: 1 };
    expect(
      lightAt(lit({ ambient: 0.5, lamps: [lamp, lamp] }), { x: 10, y: 10 }, "parquet"),
    ).toBeCloseTo(2.5);
  });
});
