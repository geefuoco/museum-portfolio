import { describe, expect, it } from "vitest";
import {
  STANCHION_HEIGHT,
  barrelPlant,
  castShadow,
  floorBench,
  pedestal,
  pedestalFootY,
  pedestalTop,
  receptionDesk,
  ropedEnclosure,
  sideBench,
  signStand,
  softShadow,
  stanchion,
} from "./furniture";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";
import type { Shape } from "./raster";
import { rect } from "./shapes";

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

function rowWidth(frame: MaterialFrame, y: number): number {
  let width = 0;
  for (let x = 0; x < frame.width; x += 1) {
    if (materialAt(frame, x, y) !== undefined) {
      width += 1;
    }
  }
  return width;
}

describe("pedestal", () => {
  const at = { x: 80, y: 60 };
  const frame = render(pedestal(at));

  it("is a 46 by 50 plinth whose top is 22 rows above the anchor and foot 27 below", () => {
    expect(materialAt(frame, 58, 38)).toEqual({ ramp: "hair", shade: 7 });
    expect(materialAt(frame, 58, 87)).toEqual({ ramp: "hair", shade: 4 });
    expect(materialAt(frame, 103, 38)?.ramp).toBe("hair");
    expect(materialAt(frame, 57, 50)).toBeUndefined();
    expect(materialAt(frame, 80, 37)).toBeUndefined();
    expect(materialAt(frame, 104, 80)).toBeUndefined();
    expect(materialAt(frame, 80, 88)).toBeUndefined();
    expect(pedestalFootY(at)).toBe(87);
  });

  it("gives curiosities a point in the shadow on its light top face to stand on", () => {
    const top = pedestalTop(at);
    expect(top).toEqual({ x: 80, y: 49 });
    expect(materialAt(frame, top.x, top.y)).toEqual({ ramp: "wood", shade: 6 });
    expect(materialAt(frame, 60, 40)).toEqual({ ramp: "wood", shade: 8 });
  });

  it("carries a brass plaque with darker lines of text, rimmed in cream, on its darker front face", () => {
    expect(materialAt(frame, 80, 69)).toEqual({ ramp: "brass", shade: 4 });
    expect(materialAt(frame, 80, 70)).toEqual({ ramp: "brass", shade: 2 });
    expect(materialAt(frame, 74, 70)).toEqual({ ramp: "bone", shade: 4 });
    expect(materialAt(frame, 73, 70)).toEqual({ ramp: "hair", shade: 7 });
    expect(materialAt(frame, 68, 70)).toEqual({ ramp: "wood", shade: 5 });
  });
});

describe("stanchion", () => {
  const foot = { x: 20, y: 60 };
  const frame = render(stanchion(foot));

  it("stands 31 rows tall with its last row on the foot point", () => {
    expect(STANCHION_HEIGHT).toBe(31);
    expect(materialAt(frame, 20, 60)).toEqual({ ramp: "hair", shade: 4 });
    expect(materialAt(frame, 20, 30)).toEqual({ ramp: "hair", shade: 4 });
    expect(materialAt(frame, 20, 61)).toBeUndefined();
    expect(materialAt(frame, 20, 29)).toBeUndefined();
  });

  it("is a 5 wide post between a 7 wide ball top and a 13 wide round foot", () => {
    expect(rowWidth(frame, 33)).toBe(7);
    expect(rowWidth(frame, 45)).toBe(5);
    expect(rowWidth(frame, 56)).toBe(13);
  });

  it("is brass shaded round, lighter on its left than its right", () => {
    expect(materialAt(frame, 20, 45)).toEqual({ ramp: "brass", shade: 4 });
    expect(materialAt(frame, 21, 45)).toEqual({ ramp: "brass", shade: 2 });
  });

  it("is outlined in dark brown all round, so it does not wash out in a spotlight", () => {
    expect(materialAt(frame, 18, 45)).toEqual({ ramp: "hair", shade: 4 });
    expect(materialAt(frame, 22, 45)).toEqual({ ramp: "hair", shade: 4 });
    expect(materialAt(frame, 17, 33)).toEqual({ ramp: "hair", shade: 4 });
    expect(materialAt(frame, 14, 56)).toEqual({ ramp: "hair", shade: 4 });
  });
});

describe("roped enclosure", () => {
  const at = { x: 80, y: 60 };

  it("stands stanchions 66 apart, back feet 6 and front feet 36 below the anchor", () => {
    const behind = render(ropedEnclosure(at).behind);
    const inFront = render(ropedEnclosure(at).inFront);
    for (const [frame, y] of [
      [behind, 66],
      [inFront, 96],
    ] as const) {
      for (const x of [47, 113]) {
        expect(materialAt(frame, x, y)).toEqual({ ramp: "hair", shade: 4 });
        expect(materialAt(frame, x, y + 1)).toBeUndefined();
      }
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
  it("puts a cream card on a grey post and round foot for a sign stand", () => {
    const frame = render(signStand({ x: 40, y: 80 }));
    expect(materialAt(frame, 40, 55)).toEqual({ ramp: "bone", shade: 3 });
    expect(materialAt(frame, 40, 70)).toEqual({ ramp: "stone", shade: 3 });
    expect(materialAt(frame, 40, 80)).toEqual({ ramp: "stone", shade: 1 });
    expect(materialAt(frame, 40, 81)).toBeUndefined();
  });

  it("stands a floor bench 61 wide on two legs whose last row is 12 below the anchor", () => {
    const frame = render(floorBench({ x: 80, y: 60 }));
    expect(rowWidth(frame, 47)).toBe(11);
    expect(materialAt(frame, 80, 55)).toEqual({ ramp: "wood", shade: 7 });
    expect(materialAt(frame, 51, 72)).toEqual({ ramp: "hair", shade: 3 });
    expect(materialAt(frame, 80, 72)).toBeUndefined();
    expect(materialAt(frame, 51, 73)).toBeUndefined();
  });

  it("stands a side bench lengthways on two legs whose last row is 35 below the anchor", () => {
    const frame = render(sideBench({ x: 80, y: 60 }));
    expect(materialAt(frame, 77, 70)).toEqual({ ramp: "wood", shade: 7 });
    expect(materialAt(frame, 71, 95)).toEqual({ ramp: "wood", shade: 2 });
    expect(materialAt(frame, 80, 95)).toBeUndefined();
    expect(materialAt(frame, 71, 96)).toBeUndefined();
  });

  it("grows a dark-rimmed green fern out of a dark-soiled barrel banded in grey, its last row on the foot", () => {
    const frame = render(barrelPlant({ x: 60, y: 100 }));
    expect(materialAt(frame, 60, 90)).toEqual({ ramp: "stone", shade: 5 });
    expect(materialAt(frame, 60, 92)).toEqual({ ramp: "wood", shade: 4 });
    expect(materialAt(frame, 52, 82)).toEqual({ ramp: "hair", shade: 2 });
    expect(materialAt(frame, 60, 100)).toEqual({ ramp: "hair", shade: 2 });
    expect(materialAt(frame, 60, 101)).toBeUndefined();
    const foliageRows = new Set<number>();
    for (let y = 0; y < 100; y += 1) {
      for (let x = 20; x < 100; x += 1) {
        if (materialAt(frame, x, y)?.ramp === "foliage") {
          foliageRows.add(y);
        }
      }
    }
    expect(Math.min(...foliageRows)).toBe(47);
    expect(foliageRows.size).toBe(40);
    const tips = [];
    for (let x = 20; x < 100; x += 1) {
      const material = materialAt(frame, x, 47);
      if (material) {
        tips.push(material);
      }
    }
    expect(tips.length).toBeGreaterThan(0);
    expect(new Set(tips.map((tip) => `${tip.ramp}:${tip.shade}`))).toEqual(new Set(["foliage:2"]));
  });
});

describe("reception desk", () => {
  const frame = render(receptionDesk({ x: 10, y: 10 }));

  it("is an L of wood whose cut top-left corner sits on the anchor", () => {
    expect(materialAt(frame, 10, 10)).toBeUndefined();
    expect(materialAt(frame, 16, 10)).toEqual({ ramp: "wood", shade: 3 });
    expect(materialAt(frame, 10, 20)).toEqual({ ramp: "wood", shade: 1 });
    expect(materialAt(frame, 48, 18)).toBeUndefined();
    expect(materialAt(frame, 63, 57)).toEqual({ ramp: "wood", shade: 2 });
    expect(materialAt(frame, 38, 58)).toBeUndefined();
  });

  it("holds a cream paper on the left and a grey register on the right of a light counter", () => {
    expect(materialAt(frame, 18, 22)).toEqual({ ramp: "bone", shade: 5 });
    expect(materialAt(frame, 48, 28)).toEqual({ ramp: "stone", shade: 4 });
    expect(materialAt(frame, 38, 38)).toEqual({ ramp: "wood", shade: 8 });
  });

  it("has a dark hutch face in the inner corner and a darker front panel", () => {
    expect(materialAt(frame, 30, 22)).toEqual({ ramp: "wood", shade: 1 });
    expect(materialAt(frame, 38, 48)).toEqual({ ramp: "wood", shade: 4 });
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
