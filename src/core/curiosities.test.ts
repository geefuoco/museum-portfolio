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

  it("stands each object on its base point, roughly centred apart from the skull", () => {
    for (const kind of CURIOSITY_KINDS) {
      const box = objectBox(render(kind));
      expect(box.bottom).toBeGreaterThanOrEqual(-2);
      expect(box.bottom).toBeLessThanOrEqual(0);
      if (kind !== "skull") {
        expect(Math.abs(box.left + box.right)).toBeLessThanOrEqual(3);
      }
    }
  });

  it("draws each object in its own material", () => {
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

  it("traces the skull from the reference: a dark eye socket, a dark open mouth, a pale brow", () => {
    const skull = render("skull");
    expect(materialAt(skull, BASE.x - 11, BASE.y - 40)).toEqual({ ramp: "ink", shade: 8 });
    expect(materialAt(skull, BASE.x + 4, BASE.y - 19)).toEqual({ ramp: "bone", shade: 0 });
    expect(materialAt(skull, BASE.x - 2, BASE.y - 44)).toEqual({ ramp: "bone", shade: 7 });
  });

  it("hangs the skull above its base point on a stone rod set left of centre", () => {
    const skull = render("skull");
    expect(materialAt(skull, BASE.x - 5, BASE.y - 6)?.ramp).toBe("stone");
    expect(materialAt(skull, BASE.x - 8, BASE.y - 48)?.ramp).toBe("bone");
    expect(materialAt(skull, BASE.x - 8, BASE.y - 49)).toBeUndefined();
    const box = objectBox(skull);
    expect(box.right).toBeGreaterThan(-box.left);
  });

  it("traces the armillary from the reference: a bright horizon ring above a brass foot", () => {
    const armillary = render("armillary");
    expect(materialAt(armillary, BASE.x - 9, BASE.y - 25)).toEqual({ ramp: "brass", shade: 7 });
    expect(materialAt(armillary, BASE.x - 2, BASE.y - 3)).toEqual({ ramp: "brass", shade: 7 });
    expect(materialAt(armillary, BASE.x - 1, BASE.y - 45)).toEqual({ ramp: "brass", shade: 4 });
    expect(materialAt(armillary, BASE.x - 1, BASE.y - 46)).toBeUndefined();
  });

  it("traces the amphora from the reference: a dark mouth, open handles and a highlight on the belly", () => {
    const amphora = render("amphora");
    expect(materialAt(amphora, BASE.x, BASE.y - 38)).toEqual({ ramp: "terracotta", shade: 0 });
    expect(materialAt(amphora, BASE.x - 3, BASE.y - 42)).toEqual({ ramp: "terracotta", shade: 7 });
    expect(materialAt(amphora, BASE.x - 3, BASE.y - 43)).toBeUndefined();
    expect(materialAt(amphora, BASE.x - 14, BASE.y - 30)?.ramp).toBe("terracotta");
    expect(materialAt(amphora, BASE.x - 10, BASE.y - 30)).toBeUndefined();
    expect(materialAt(amphora, BASE.x - 5, BASE.y - 24)).toEqual({ ramp: "terracotta", shade: 8 });
  });

  it("shades the amphora lighter on the left than the right", () => {
    const amphora = render("amphora");
    expect(materialAt(amphora, BASE.x - 10, BASE.y - 21)).toEqual({ ramp: "terracotta", shade: 5 });
    expect(materialAt(amphora, BASE.x + 11, BASE.y - 21)).toEqual({ ramp: "terracotta", shade: 1 });
  });

  it("traces the crystal from the reference: a pale central point, a separate left prism, a dark foot and sparkles", () => {
    const crystal = render("crystal");
    expect(materialAt(crystal, BASE.x - 1, BASE.y - 45)).toEqual({ ramp: "amethyst", shade: 8 });
    expect(materialAt(crystal, BASE.x - 1, BASE.y - 46)).toBeUndefined();
    expect(materialAt(crystal, BASE.x - 16, BASE.y - 27)).toEqual({ ramp: "amethyst", shade: 8 });
    expect(materialAt(crystal, BASE.x - 11, BASE.y - 31)).toBeUndefined();
    expect(materialAt(crystal, BASE.x - 5, BASE.y - 1)?.ramp).toBe("ink");
    expect(materialAt(crystal, BASE.x - 21, BASE.y - 35)).toEqual({ ramp: "glow", shade: 8 });
  });
});
