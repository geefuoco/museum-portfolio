import { describe, expect, it } from "vitest";
import {
  PEDESTAL_SIZE,
  barrelPlant,
  castShadow,
  pedestal,
  pedestalTop,
  receptionDesk,
  ropedEnclosure,
  signStand,
  stanchion,
} from "./furniture";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";
import type { Shape } from "./raster";
import { rect } from "./shapes";

function render(shapes: readonly Shape[]): MaterialFrame {
  const frame = createFrame(80, 80);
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

describe("pedestal", () => {
  const at = { x: 40, y: 30 };
  const frame = render(pedestal(at));

  it("is a 21 by 26 plinth outlined in dark wood whose top face sits above the anchor", () => {
    expect(PEDESTAL_SIZE).toEqual({ width: 21, height: 26 });
    expect(materialAt(frame, 30, 19)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 50, 44)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 29, 19)).toBeUndefined();
    expect(materialAt(frame, 51, 44)).toBeUndefined();
    expect(materialAt(frame, 40, 19 + PEDESTAL_SIZE.height)).toBeUndefined();
  });

  it("gives curiosities a point on its light top face to stand on", () => {
    const top = pedestalTop(at);
    expect(top).toEqual({ x: 40, y: 25 });
    expect(materialAt(frame, top.x, top.y)).toEqual({ ramp: "wood", shade: 3 });
  });

  it("carries a cream plaque in a brass frame on its darker front face", () => {
    expect(materialAt(frame, 40, 36)?.ramp).toBe("bone");
    expect(materialAt(frame, 37, 36)?.ramp).toBe("brass");
    expect(materialAt(frame, 36, 36)).toEqual({ ramp: "wood", shade: 2 });
  });
});

describe("roped enclosure", () => {
  const at = { x: 40, y: 30 };

  it("stands brass stanchions at the four corners", () => {
    const frame = render([...ropedEnclosure(at).behind, ...ropedEnclosure(at).inFront]);
    for (const [x, y] of [
      [23, 35],
      [56, 35],
      [23, 51],
      [56, 51],
    ] as const) {
      expect(materialAt(frame, x, y - 1)?.ramp).toBe("brass");
    }
  });

  it("sags the front rope lowest midway between the posts", () => {
    const frame = render(ropedEnclosure(at).inFront);
    expect(lowestVelvetRow(frame, 40)).toBeGreaterThan(lowestVelvetRow(frame, 27));
  });

  it("draws the back rope above the front rope", () => {
    const behind = render(ropedEnclosure(at).behind);
    const inFront = render(ropedEnclosure(at).inFront);
    expect(lowestVelvetRow(behind, 40)).toBeLessThan(lowestVelvetRow(inFront, 40));
  });
});

describe("stanchion", () => {
  it("is a brass post with a ball top standing on its foot point", () => {
    const frame = render(stanchion({ x: 10, y: 30 }));
    expect(materialAt(frame, 10, 17)?.ramp).toBe("brass");
    expect(materialAt(frame, 10, 24)?.ramp).toBe("brass");
    expect(materialAt(frame, 10, 16)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 10, 30)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 10, 31)).toBeUndefined();
    expect(materialAt(frame, 10, 15)).toBeUndefined();
  });
});

describe("small furniture", () => {
  it("puts a cream card on a grey post for a sign stand", () => {
    const frame = render(signStand({ x: 20, y: 40 }));
    expect(materialAt(frame, 20, 28)?.ramp).toBe("marble");
    expect(materialAt(frame, 20, 34)?.ramp).toBe("stone");
  });

  it("grows a green fern out of a wooden barrel", () => {
    const frame = render(barrelPlant({ x: 30, y: 60 }));
    expect(materialAt(frame, 27, 56)?.ramp).toBe("wood");
    expect(materialAt(frame, 30, 45)?.ramp).toBe("foliage");
  });

  it("sets paper and a register on the reception desk", () => {
    const frame = render(receptionDesk({ x: 10, y: 10 }));
    expect(materialAt(frame, 14, 16)?.ramp).toBe("marble");
    expect(materialAt(frame, 29, 18)?.ramp).toBe("stone");
    expect(materialAt(frame, 25, 30)?.ramp).toBe("wood");
  });
});

describe("cast shadow", () => {
  it("darkens what is already drawn inside the ellipse by one shade, never below the darkest", () => {
    const frame = render([rect(0, 0, 20, 10, "parquet", 3), rect(0, 10, 20, 10, "parquet", 0)]);
    castShadow(frame, { x: 0, y: 0, width: 20, height: 20 });
    expect(materialAt(frame, 10, 5)).toEqual({ ramp: "parquet", shade: 2 });
    expect(materialAt(frame, 10, 15)).toEqual({ ramp: "parquet", shade: 0 });
    expect(materialAt(frame, 0, 0)).toEqual({ ramp: "parquet", shade: 3 });
    expect(materialAt(frame, 10, 25)).toBeUndefined();
  });
});
