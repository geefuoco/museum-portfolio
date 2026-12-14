import { describe, expect, it } from "vitest";
import {
  PEDESTAL_SIZE,
  STANCHION_HEIGHT,
  barrelPlant,
  castShadow,
  pedestal,
  pedestalTop,
  receptionDesk,
  ropedEnclosure,
  signStand,
  softShadow,
  stanchion,
} from "./furniture";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";
import type { Shape } from "./raster";
import { rect } from "./shapes";

const OUTLINE = { ramp: "ink", shade: 5 };

function render(shapes: readonly Shape[]): MaterialFrame {
  const frame = createFrame(160, 160);
  drawShapes(frame, shapes);
  return frame;
}

function lowestVelvetRow(frame: MaterialFrame, x: number): number {
  let lowest = -1;
  for (let y = 0; y < frame.height; y += 1) {
    if (materialAt(frame, x, y)?.ramp === "velvet") {
      lowest = y;
    }
  }
  return lowest;
}

function brassWidth(frame: MaterialFrame, y: number): number {
  let width = 0;
  for (let x = 0; x < frame.width; x += 1) {
    if (materialAt(frame, x, y)?.ramp === "brass") {
      width += 1;
    }
  }
  return width;
}

describe("pedestal", () => {
  const at = { x: 80, y: 60 };
  const frame = render(pedestal(at));

  it("is a 43 by 52 plinth outlined in dark ink, its top 24 rows above the anchor", () => {
    expect(PEDESTAL_SIZE).toEqual({ width: 43, height: 52 });
    expect(materialAt(frame, 59, 36)).toEqual(OUTLINE);
    expect(materialAt(frame, 101, 87)).toEqual(OUTLINE);
    expect(materialAt(frame, 58, 36)).toBeUndefined();
    expect(materialAt(frame, 80, 35)).toBeUndefined();
    expect(materialAt(frame, 102, 87)).toBeUndefined();
    expect(materialAt(frame, 80, 88)).toBeUndefined();
  });

  it("gives curiosities a point on its light top face to stand on", () => {
    const top = pedestalTop(at);
    expect(top).toEqual({ x: 80, y: 49 });
    expect(materialAt(frame, top.x, top.y)).toEqual({ ramp: "wood", shade: 7 });
  });

  it("carries a cream plaque in a brass frame on its darker front face", () => {
    expect(materialAt(frame, 80, 70)?.ramp).toBe("bone");
    expect(materialAt(frame, 72, 70)?.ramp).toBe("brass");
    expect(materialAt(frame, 80, 64)?.ramp).toBe("wood");
    expect(materialAt(frame, 80, 64)?.shade).toBeLessThan(7);
  });
});

describe("stanchion", () => {
  const foot = { x: 20, y: 60 };
  const frame = render(stanchion(foot));

  it("stands 30 rows tall on its foot point, outlined top and bottom", () => {
    expect(STANCHION_HEIGHT).toBe(30);
    expect(materialAt(frame, 20, 60)).toEqual(OUTLINE);
    expect(materialAt(frame, 20, 31)).toEqual(OUTLINE);
    expect(materialAt(frame, 20, 61)).toBeUndefined();
    expect(materialAt(frame, 20, 30)).toBeUndefined();
    expect(materialAt(frame, 20, 32)?.ramp).toBe("brass");
    expect(materialAt(frame, 20, 59)?.ramp).toBe("brass");
  });

  it("is a 3 wide post between a 7 wide ball top and a 13 wide round foot", () => {
    expect(brassWidth(frame, 34)).toBe(7);
    expect(brassWidth(frame, 45)).toBe(3);
    expect(brassWidth(frame, 58)).toBe(13);
  });

  it("is shaded round, lighter on its left than its right", () => {
    const left = materialAt(frame, 19, 45)?.shade ?? 0;
    const right = materialAt(frame, 21, 45)?.shade ?? 0;
    expect(left).toBeGreaterThan(right);
  });
});

describe("roped enclosure", () => {
  const at = { x: 80, y: 60 };

  it("stands stanchions 66 apart, back feet 6 and front feet 36 below the anchor", () => {
    const enclosure = ropedEnclosure(at);
    const frame = render([...enclosure.behind, ...enclosure.inFront]);
    for (const [x, y] of [
      [47, 66],
      [113, 66],
      [47, 96],
      [113, 96],
    ] as const) {
      expect(materialAt(frame, x, y)).toEqual(OUTLINE);
      expect(materialAt(frame, x, y - 1)?.ramp).toBe("brass");
    }
  });

  it("sags the front rope lowest midway between the posts", () => {
    const frame = render(ropedEnclosure(at).inFront);
    expect(lowestVelvetRow(frame, 80)).toBeGreaterThan(lowestVelvetRow(frame, 55));
  });

  it("draws the back rope above the front rope", () => {
    const behind = render(ropedEnclosure(at).behind);
    const inFront = render(ropedEnclosure(at).inFront);
    expect(lowestVelvetRow(behind, 80)).toBeLessThan(lowestVelvetRow(inFront, 80));
  });
});

describe("small furniture", () => {
  it("puts a cream card on a grey post for a sign stand", () => {
    const frame = render(signStand({ x: 40, y: 80 }));
    expect(materialAt(frame, 40, 55)?.ramp).toBe("marble");
    expect(materialAt(frame, 40, 70)?.ramp).toBe("stone");
    expect(materialAt(frame, 40, 80)).toEqual(OUTLINE);
  });

  it("grows a green fern out of a banded wooden barrel", () => {
    const frame = render(barrelPlant({ x: 60, y: 100 }));
    expect(materialAt(frame, 57, 91)?.ramp).toBe("wood");
    expect(materialAt(frame, 57, 86)?.ramp).toBe("stone");
    expect(materialAt(frame, 57, 95)?.ramp).toBe("stone");
    expect(materialAt(frame, 57, 81)?.ramp).toBe("hair");
    const foliageRows = new Set<number>();
    for (let y = 0; y < 84; y += 1) {
      for (let x = 20; x < 100; x += 1) {
        if (materialAt(frame, x, y)?.ramp === "foliage") {
          foliageRows.add(y);
        }
      }
    }
    expect(foliageRows.size).toBeGreaterThan(25);
  });

  it("sets paper and a register on the reception desk", () => {
    const frame = render(receptionDesk({ x: 20, y: 20 }));
    expect(materialAt(frame, 27, 29)?.ramp).toBe("marble");
    expect(materialAt(frame, 60, 37)?.ramp).toBe("stone");
    expect(materialAt(frame, 48, 60)?.ramp).toBe("wood");
  });

  it("shapes the reception desk as an L with cut corners and a dark hutch face in the inner corner", () => {
    const frame = render(receptionDesk({ x: 10, y: 10 }));
    expect(materialAt(frame, 10, 10)).toBeUndefined();
    expect(materialAt(frame, 50, 15)).toBeUndefined();
    expect(materialAt(frame, 13, 20)?.ramp).toBe("wood");
    expect(materialAt(frame, 32, 24)).toEqual({ ramp: "wood", shade: 3 });
    expect(materialAt(frame, 40, 35)).toEqual({ ramp: "wood", shade: 7 });
  });
});

describe("shadows", () => {
  it("darkens what is already drawn inside the ellipse, never below the darkest", () => {
    const frame = render([rect(0, 0, 20, 10, "parquet", 6), rect(0, 10, 20, 10, "parquet", 0)]);
    castShadow(frame, { x: 0, y: 0, width: 20, height: 20 }, 2);
    expect(materialAt(frame, 10, 5)).toEqual({ ramp: "parquet", shade: 4 });
    expect(materialAt(frame, 10, 15)).toEqual({ ramp: "parquet", shade: 0 });
    expect(materialAt(frame, 0, 0)).toEqual({ ramp: "parquet", shade: 6 });
  });

  it("is darker in the middle of a soft shadow than at its rim", () => {
    const frame = render([rect(0, 0, 40, 20, "parquet", 6)]);
    softShadow(frame, { x: 0, y: 0, width: 40, height: 20 });
    expect(materialAt(frame, 20, 10)).toEqual({ ramp: "parquet", shade: 4 });
    expect(materialAt(frame, 3, 10)).toEqual({ ramp: "parquet", shade: 5 });
    expect(materialAt(frame, 0, 0)).toEqual({ ramp: "parquet", shade: 6 });
  });
});
