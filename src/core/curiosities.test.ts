import { describe, expect, it } from "vitest";
import {
  CURIOSITY_KINDS,
  curiosityShapes,
  isCuriosityKind,
  type CuriosityKind,
} from "./curiosities";
import type { RampName } from "./palette";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";

const BASE = { x: 40, y: 60 };

function render(kind: CuriosityKind): MaterialFrame {
  const frame = createFrame(80, 64);
  drawShapes(frame, curiosityShapes(kind), BASE);
  return frame;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function objectBox(frame: MaterialFrame): Box {
  const box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (let y = 0; y < frame.height; y += 1) {
    for (let x = 0; x < frame.width; x += 1) {
      const material = materialAt(frame, x, y);
      if (material && material.ramp !== "glow" && material.ramp !== "wood") {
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

const REFERENCE_SIZES: Readonly<Record<CuriosityKind, { width: number; height: number }>> = {
  crown: { width: 35, height: 31 },
  crystal: { width: 36, height: 45 },
  skull: { width: 44, height: 46 },
  armillary: { width: 35, height: 43 },
  amphora: { width: 30, height: 38 },
};

describe("curiosities", () => {
  it("names the five objects on the pedestals", () => {
    expect(CURIOSITY_KINDS).toEqual(["crown", "crystal", "skull", "armillary", "amphora"]);
    expect(isCuriosityKind("skull")).toBe(true);
    expect(isCuriosityKind("lamp")).toBe(false);
  });

  it("draws each object within about 15% of its size in the reference", () => {
    for (const kind of CURIOSITY_KINDS) {
      const box = objectBox(render(kind));
      const reference = REFERENCE_SIZES[kind];
      expect(Math.abs(box.right - box.left + 1 - reference.width)).toBeLessThanOrEqual(
        reference.width * 0.15,
      );
      expect(Math.abs(box.bottom - box.top + 1 - reference.height)).toBeLessThanOrEqual(
        reference.height * 0.15,
      );
    }
  });

  it("stands each object on its base point, roughly centred", () => {
    for (const kind of CURIOSITY_KINDS) {
      const box = objectBox(render(kind));
      expect(box.bottom).toBeGreaterThanOrEqual(-2);
      expect(box.bottom).toBeLessThanOrEqual(0);
      expect(Math.abs(box.left + box.right)).toBeLessThanOrEqual(3);
    }
  });

  it("draws each object in its own material with a dark ink outline", () => {
    const expected: Record<CuriosityKind, RampName[]> = {
      crown: ["brass", "velvet", "rose"],
      crystal: ["amethyst", "glow"],
      skull: ["bone", "stone"],
      armillary: ["brass"],
      amphora: ["terracotta"],
    };
    for (const kind of CURIOSITY_KINDS) {
      expect([...rampsIn(render(kind))]).toEqual(expect.arrayContaining(expected[kind]));
    }
    for (const kind of ["skull", "armillary", "amphora"] as const) {
      expect(rampsIn(render(kind)).has("ink")).toBe(true);
    }
  });

  it("traces the crown from the reference: a rose gem at the front of its band, sparkles above it", () => {
    const crown = render("crown");
    expect(materialAt(crown, BASE.x - 1, BASE.y - 16)?.ramp).toBe("rose");
    expect(rampsIn(crown).has("glow")).toBe(true);
  });

  it("raises the crown's tallest point at its centre and shows its dark inside between the points", () => {
    const crown = render("crown");
    expect(materialAt(crown, BASE.x - 1, BASE.y - 31)?.ramp).toBe("brass");
    expect(materialAt(crown, BASE.x - 1, BASE.y - 32)).toBeUndefined();
    expect(materialAt(crown, BASE.x - 5, BASE.y - 26)?.ramp).toBe("hair");
  });

  it("opens the skull's jaw on a dark mouth under a row of teeth, with a dark eye socket", () => {
    const skull = render("skull");
    expect(materialAt(skull, BASE.x + 5, BASE.y - 21)?.ramp).toBe("hair");
    expect(materialAt(skull, BASE.x - 2, BASE.y - 27)).toEqual({ ramp: "bone", shade: 8 });
    expect(materialAt(skull, BASE.x - 7, BASE.y - 38)?.ramp).toBe("hair");
  });

  it("keeps the armillary's rings apart so the background shows inside the sphere", () => {
    const armillary = render("armillary");
    expect(materialAt(armillary, BASE.x - 8, BASE.y - 38)).toBeUndefined();
    const horizon: number[] = [];
    for (let x = 0; x < 80; x += 1) {
      if (materialAt(armillary, x, BASE.y - 28)?.ramp === "brass") {
        horizon.push(x - BASE.x);
      }
    }
    expect(Math.min(...horizon)).toBe(-18);
    expect(Math.max(...horizon)).toBe(18);
  });

  it("paints a dark band around the amphora's belly", () => {
    const amphora = render("amphora");
    const band = materialAt(amphora, BASE.x, BASE.y - 24);
    const above = materialAt(amphora, BASE.x, BASE.y - 26);
    expect(band?.ramp).toBe("terracotta");
    expect(above?.ramp).toBe("terracotta");
    expect(band?.shade ?? 8).toBeLessThan(above?.shade ?? 0);
  });

  it("shades round objects lighter on the left than the right", () => {
    const amphora = render("amphora");
    const left = materialAt(amphora, BASE.x - 7, BASE.y - 15)?.shade ?? 0;
    const right = materialAt(amphora, BASE.x + 7, BASE.y - 15)?.shade ?? 8;
    expect(left).toBeGreaterThan(right);
  });
});
