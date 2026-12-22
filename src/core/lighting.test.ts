import { describe, expect, it } from "vitest";
import {
  hazeAt,
  lightAt,
  sunShaft,
  sunlitFloorPatch,
  sunlitWindow,
  type Lighting,
} from "./lighting";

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

describe("sunlitFloorPatch with the sun straight behind the wall", () => {
  const overhead = { sideways: 0, forwards: 1, spread: 0.25 };

  it("lands straight below the window, widened by a quarter of the drop on each side", () => {
    expect(sunlitFloorPatch(window, overhead)).toMatchObject({
      top: 64,
      bottom: 78,
      topLeft: 40.25,
      topRight: 69.75,
      bottomLeft: 36.75,
      bottomRight: 73.25,
    });
  });

  it("blurs its edges more the farther the light has dropped", () => {
    expect(sunlitFloorPatch(window, overhead)).toMatchObject({
      edgeSoftness: 5.25,
      endSoftness: 8.75,
    });
  });

  it("blurs its edges by the sun's own blur when given, keeping the spread for its width", () => {
    expect(sunlitFloorPatch(window, { ...overhead, blur: 0.125 })).toMatchObject({
      topLeft: 40.25,
      bottomRight: 73.25,
      edgeSoftness: 2.875,
      endSoftness: 4.625,
    });
    expect(sunShaft(window, { ...overhead, blur: 0.125 })).toMatchObject({
      edgeSoftness: 0.5,
      endSoftness: 2.875,
    });
  });
});

describe("sunShaft", () => {
  it("widens from the window width at the sill to the widened patch and blurs its edges on the way", () => {
    expect(sunShaft(window, { sideways: 0, forwards: 1, spread: 0.25 })).toMatchObject({
      top: 26,
      bottom: 64,
      topLeft: 45,
      topRight: 65,
      bottomLeft: 40.25,
      bottomRight: 69.75,
      edgeSoftness: 0.5,
      endSoftness: 5.25,
    });
  });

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
  it("dims a shaft as it spreads, so its light is spread over a wider area", () => {
    const spreading = lit({
      beams: sunlitWindow(window, { ...sunlight, sun: { sideways: 0, forwards: 1, spread: 0.25 } }),
    });
    expect(lightAt(spreading, { x: 55, y: 26.5 }, "plaster")).toBeCloseTo(0.99);
    expect(lightAt(spreading, { x: 55, y: 63.5 }, "parquet")).toBeCloseTo(20 / 29.375, 2);
  });

  it("lights the middle of a floor pane at the full floor strength", () => {
    expect(lightAt(sunlitRoom, { x: 61.25, y: 67.5 }, "parquet")).toBeCloseTo(2);
  });

  it("leaves the mullion shadow lines across the patch dark", () => {
    expect(lightAt(sunlitRoom, { x: 66.25, y: 67.5 }, "parquet")).toBe(0);
    expect(lightAt(sunlitRoom, { x: 61.25, y: 71 }, "parquet")).toBe(0);
  });

  it("blurs a mullion shadow by the penumbra, so a 2px mullion under an 8px penumbra leaves a quarter shadow", () => {
    const blurred = lit({
      beams: [
        {
          top: 0,
          bottom: 10,
          topLeft: 0,
          topRight: 40,
          bottomLeft: 0,
          bottomRight: 40,
          strength: 1,
          fadeStart: 1,
          edgeSoftness: 4,
          endSoftness: 4,
          panes: { columns: 2, rows: 1, mullion: 2 },
        },
      ],
    });
    expect(lightAt(blurred, { x: 20, y: 5 }, "parquet")).toBeCloseTo(0.75);
    expect(lightAt(blurred, { x: 22.5, y: 5 }, "parquet")).toBeCloseTo(0.75);
    expect(lightAt(blurred, { x: 24, y: 5 }, "parquet")).toBeCloseTo(0.875);
    expect(lightAt(blurred, { x: 25, y: 5 }, "parquet")).toBeCloseTo(1);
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

  it("fades the floor patch toward its far end from the floor fade on", () => {
    const fading = lit({ beams: sunlitWindow(window, { ...sunlight, floorFade: 0.5 }) });
    expect(lightAt(fading, { x: 61.25, y: 67.5 }, "parquet")).toBeCloseTo(2);
    expect(lightAt(fading, { x: 66.25, y: 74.5 }, "parquet")).toBeCloseTo(1);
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

  it("adds a brighter ring just inside a lamp's rim before it fades out", () => {
    const lamp = { x: 100, y: 100, radius: 20, strength: 2, rim: 0.25, ring: 1 };
    expect(lightAt(lit({ lamps: [lamp] }), { x: 110, y: 100 }, "parquet")).toBeCloseTo(2);
    expect(lightAt(lit({ lamps: [lamp] }), { x: 112.5, y: 100 }, "parquet")).toBeCloseTo(2.5);
    expect(lightAt(lit({ lamps: [lamp] }), { x: 115, y: 100 }, "parquet")).toBeCloseTo(3);
    expect(lightAt(lit({ lamps: [lamp] }), { x: 117.5, y: 100 }, "parquet")).toBeCloseTo(1.5);
    expect(lightAt(lit({ lamps: [lamp] }), { x: 120, y: 100 }, "parquet")).toBe(0);
  });
});

describe("hazeAt", () => {
  it("is the shaft's haze inside a sunlit shaft", () => {
    const hazy = lit({ beams: sunlitWindow(window, { ...sunlight, airHaze: 0.4 }) });
    expect(hazeAt(hazy, { x: 55, y: 30 }, "plaster")).toBeCloseTo(0.4);
    expect(hazeAt(hazy, { x: 20, y: 30 }, "plaster")).toBe(0);
  });

  it("fades a shaft's haze from the window down to the floor when asked to", () => {
    const fading = lit({
      beams: sunlitWindow(window, {
        ...sunlight,
        sun: { sideways: 0, forwards: 1 },
        airHaze: 0.4,
        airFade: 0,
      }),
    });
    expect(hazeAt(fading, { x: 55, y: 27 }, "plaster")).toBeGreaterThan(0.39);
    expect(hazeAt(fading, { x: 55, y: 62 }, "plaster")).toBeLessThan(0.01);
  });

  it("falls only on the ramps the shaft is limited to, so objects in it keep their colour", () => {
    const hazy = lit({
      beams: sunlitWindow(window, { ...sunlight, airHaze: 0.4, airRamps: ["plaster"] }),
    });
    expect(hazeAt(hazy, { x: 55, y: 30 }, "plaster")).toBeCloseTo(0.4);
    expect(hazeAt(hazy, { x: 55, y: 30 }, "brass")).toBe(0);
  });

  it("follows a lamp's pool out to its rim but not its brighter ring", () => {
    const lamp = { x: 100, y: 100, radius: 20, strength: 2, rim: 0.25, ring: 1, haze: 0.2 };
    expect(hazeAt(lit({ lamps: [lamp] }), { x: 115, y: 100 }, "parquet")).toBeCloseTo(0.2);
    expect(hazeAt(lit({ lamps: [lamp] }), { x: 117.5, y: 100 }, "parquet")).toBeCloseTo(0.1);
  });

  it("never mixes more than all the way to the light colour", () => {
    const lamp = { x: 0, y: 0, radius: 10, strength: 0, haze: 0.75 };
    expect(hazeAt(lit({ lamps: [lamp, lamp] }), { x: 0, y: 0 }, "parquet")).toBe(1);
  });

  it("is none in a room without hazy lights", () => {
    expect(hazeAt(sunlitRoom, { x: 55, y: 30 }, "plaster")).toBe(0);
  });
});
