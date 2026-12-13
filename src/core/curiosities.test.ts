import { describe, expect, it } from "vitest";
import {
  CURIOSITY_KINDS,
  curiosityShapes,
  isCuriosityKind,
  type CuriosityKind,
} from "./curiosities";
import type { RampName } from "./palette";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";

const BASE = { x: 20, y: 40 };

function render(kind: CuriosityKind): MaterialFrame {
  const frame = createFrame(40, 44);
  drawShapes(frame, curiosityShapes(kind), BASE);
  return frame;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function drawnBox(frame: MaterialFrame): Box {
  const box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (let y = 0; y < frame.height; y += 1) {
    for (let x = 0; x < frame.width; x += 1) {
      if (materialAt(frame, x, y)) {
        box.left = Math.min(box.left, x - BASE.x);
        box.right = Math.max(box.right, x - BASE.x);
        box.top = Math.min(box.top, y - BASE.y);
        box.bottom = Math.max(box.bottom, y - BASE.y);
      }
    }
  }
  return box;
}

function rampsIn(frame: MaterialFrame): Set<RampName> {
  const ramps = new Set<RampName>();
  for (let y = 0; y < frame.height; y += 1) {
    for (let x = 0; x < frame.width; x += 1) {
      const material = materialAt(frame, x, y);
      if (material) {
        ramps.add(material.ramp);
      }
    }
  }
  return ramps;
}

function lowestInColumn(frame: MaterialFrame, x: number): ReturnType<typeof materialAt> {
  for (let y = frame.height - 1; y >= 0; y -= 1) {
    const material = materialAt(frame, x, y);
    if (material) {
      return material;
    }
  }
  return undefined;
}

describe("curiosities", () => {
  it("names the five objects on the pedestals", () => {
    expect(CURIOSITY_KINDS).toEqual(["crown", "crystal", "skull", "armillary", "amphora"]);
    expect(isCuriosityKind("skull")).toBe(true);
    expect(isCuriosityKind("lamp")).toBe(false);
  });

  it("stands each object on its base point, centred, at about the reference's size", () => {
    expect(drawnBox(render("crown"))).toEqual({ left: -10, right: 10, top: -19, bottom: -1 });
    expect(drawnBox(render("crystal"))).toEqual({ left: -12, right: 10, top: -22, bottom: -1 });
    expect(drawnBox(render("skull"))).toEqual({ left: -12, right: 11, top: -25, bottom: -1 });
    expect(drawnBox(render("armillary"))).toEqual({ left: -11, right: 11, top: -27, bottom: -1 });
    expect(drawnBox(render("amphora"))).toEqual({ left: -8, right: 8, top: -23, bottom: -1 });
  });

  it("closes every object with a dark outline along its foot", () => {
    for (const kind of CURIOSITY_KINDS) {
      const foot = lowestInColumn(render(kind), BASE.x);
      expect(foot?.shade).toBe(0);
    }
  });

  it("draws each object in its own material", () => {
    expect([...rampsIn(render("crown"))]).toEqual(expect.arrayContaining(["brass", "velvet"]));
    expect([...rampsIn(render("crystal"))]).toEqual(expect.arrayContaining(["amethyst", "glow"]));
    expect([...rampsIn(render("skull"))]).toEqual(expect.arrayContaining(["bone", "ink"]));
    expect([...rampsIn(render("armillary"))]).toEqual(expect.arrayContaining(["brass"]));
    expect([...rampsIn(render("amphora"))]).toEqual(expect.arrayContaining(["terracotta"]));
  });

  it("gives the crown a red gem at its centre and the amphora a painted band", () => {
    expect(materialAt(render("crown"), BASE.x, BASE.y - 9)).toEqual({ ramp: "rose", shade: 4 });
    const amphora = render("amphora");
    expect(materialAt(amphora, BASE.x - 5, BASE.y - 13)).toEqual({ ramp: "terracotta", shade: 1 });
    expect(materialAt(amphora, BASE.x - 5, BASE.y - 12)).toEqual({ ramp: "terracotta", shade: 3 });
  });
});
