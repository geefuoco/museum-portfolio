import { describe, expect, it } from "vitest";
import {
  AVATAR_FEET,
  AVATAR_LIGHT,
  AVATAR_SIZE,
  avatarShapes,
  type AvatarPose,
  type Facing,
} from "./avatar";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";

const FACINGS: Facing[] = ["down", "up", "left", "right"];
const PHASES = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
const HEAD_BOTTOM_ROW = 25;

function render(pose: AvatarPose): MaterialFrame {
  const frame = createFrame(AVATAR_SIZE.width, AVATAR_SIZE.height);
  drawShapes(frame, avatarShapes(pose));
  return frame;
}

function picture(frame: MaterialFrame): string[] {
  const rows: string[] = [];
  for (let y = 0; y < frame.height; y += 1) {
    let row = "";
    for (let x = 0; x < frame.width; x += 1) {
      row += materialAt(frame, x, y)?.ramp.charAt(0) ?? ".";
    }
    rows.push(row);
  }
  return rows;
}

function mirrored(rows: string[]): string[] {
  return rows.map((row) => [...row].reverse().join(""));
}

function topRow(frame: MaterialFrame): number {
  return picture(frame).findIndex((row) => row.replaceAll(".", "") !== "");
}

function lowestShoeRow(frame: MaterialFrame, fromX: number, toX: number): number {
  let lowest = -1;
  for (let y = 0; y < frame.height; y += 1) {
    for (let x = fromX; x < toX; x += 1) {
      const material = materialAt(frame, x, y);
      if (material?.ramp === "ink" && material.shade === 4) {
        lowest = y;
      }
    }
  }
  return lowest;
}

function lowestSkinRow(frame: MaterialFrame, fromX: number, toX: number): number {
  let lowest = -1;
  for (let y = HEAD_BOTTOM_ROW + 1; y < frame.height; y += 1) {
    for (let x = fromX; x < toX; x += 1) {
      if (materialAt(frame, x, y)?.ramp === "skin") {
        lowest = y;
      }
    }
  }
  return lowest;
}

function eyeHighlights(pose: AvatarPose): number {
  const head = picture(render(pose)).slice(0, HEAD_BOTTOM_ROW + 1);
  return head.join("").split("m").length - 1;
}

function materialsIn(frame: MaterialFrame, fromY: number, toY: number): Set<string> {
  const found = new Set<string>();
  for (let y = fromY; y <= toY; y += 1) {
    for (let x = 0; x < frame.width; x += 1) {
      const material = materialAt(frame, x, y);
      if (material) {
        found.add(`${material.ramp}${material.shade}`);
      }
    }
  }
  return found;
}

function clothColumns(frame: MaterialFrame, y: number): number[] {
  const columns: number[] = [];
  for (let x = 0; x < frame.width; x += 1) {
    if (materialAt(frame, x, y)?.ramp === "cloth") {
      columns.push(x);
    }
  }
  return columns;
}

const walk = (facing: Facing, walkPhase: number): AvatarPose => ({ facing, walkPhase });
const idle = (facing: Facing): AvatarPose => ({ facing, walkPhase: null });

describe("avatar box", () => {
  it("is 32 by 52 detail pixels with the feet at the bottom centre", () => {
    expect(AVATAR_SIZE).toEqual({ width: 32, height: 52 });
    expect(AVATAR_FEET).toEqual({ x: 16, y: 48 });
  });

  it("keeps every pose inside the box", () => {
    const margin = 8;
    for (const facing of FACINGS) {
      for (const walkPhase of [null, ...PHASES]) {
        const frame = createFrame(AVATAR_SIZE.width + 2 * margin, AVATAR_SIZE.height + 2 * margin);
        drawShapes(frame, avatarShapes({ facing, walkPhase }), { x: margin, y: margin });
        const rows = picture(frame);
        rows.forEach((row, y) => {
          [...row].forEach((cell, x) => {
            if (cell !== ".") {
              expect(x - margin).toBeGreaterThanOrEqual(0);
              expect(x - margin).toBeLessThan(AVATAR_SIZE.width);
              expect(y - margin).toBeGreaterThanOrEqual(0);
              expect(y - margin).toBeLessThan(AVATAR_SIZE.height);
            }
          });
        });
      }
    }
  });

  it("carries a soft light centred on its chest so the Visitor can always see it", () => {
    expect(AVATAR_LIGHT).toEqual({ x: 16, y: 30, radius: 56, strength: 1.2 });
  });

  it("draws a soft parquet shadow first so the Avatar stands on it", () => {
    const [first] = avatarShapes(idle("down"));
    expect(first).toMatchObject({ kind: "ellipse", material: { ramp: "parquet", shade: 0 } });
  });
});

describe("avatar look", () => {
  it("is a chibi with a big brown-haired head over a blue hoodie, denim trousers and white shoes", () => {
    const rows = picture(render(idle("down")));
    expect(rows[10]).toContain("h");
    expect(rows[19]).toContain("s");
    expect(rows[32]).toContain("j");
    expect(rows[42]).toContain("c");
    expect(rows[46]).toContain("m");
    expect(rows[48]).toContain("i");
  });

  it("stands 42 rows tall like the reference boy, about 2.2 heads, the chin closing the head at row 25", () => {
    const rows = picture(render(idle("down")));
    expect(rows[HEAD_BOTTOM_ROW]).toBe("...........iiiiiiiiii...........");
    expect(rows[HEAD_BOTTOM_ROW + 1]).toContain("j");
    const headRows = HEAD_BOTTOM_ROW - 7 + 1;
    const figureRows = AVATAR_FEET.y - 7 + 1;
    expect(figureRows).toBe(42);
    expect(figureRows / headRows).toBeGreaterThan(2.1);
    expect(figureRows / headRows).toBeLessThan(2.4);
  });

  it("tops the hair with outlined tufts and blushes on both cheeks", () => {
    const frame = render(idle("down"));
    expect(picture(frame)[7]).toBe(".............ii.ii.ii...........");
    expect(picture(frame)[8]).toBe("..........iihhihhhhhhii.........");
    for (const x of [10, 11, 20, 21]) {
      expect(materialAt(frame, x, 20)).toEqual({ ramp: "rose", shade: 7 });
    }
  });

  it("puts a highlight in each visible eye: two from the front, one from the side, none from behind", () => {
    expect(eyeHighlights(idle("down"))).toBe(2);
    expect(eyeHighlights(idle("right"))).toBe(1);
    expect(eyeHighlights(idle("left"))).toBe(1);
    expect(eyeHighlights(idle("up"))).toBe(0);
    expect(materialAt(render(idle("down")), 12, 17)).toEqual({ ramp: "marble", shade: 8 });
  });

  it("shows the back of the head as hair with only the ears and nape in skin", () => {
    const back = materialsIn(render(idle("up")), 0, HEAD_BOTTOM_ROW);
    const ramps = new Set([...back].map((material) => material.replace(/\d/, "")));
    expect(ramps).toEqual(new Set(["hair", "skin", "ink"]));
  });

  it("models the hoodie with a lit, a mid and a shaded blue, and hangs two drawstrings", () => {
    const chest = materialsIn(render(idle("down")), 28, 28);
    expect(chest.has("jacket7")).toBe(true);
    expect(chest.has("jacket5")).toBe(true);
    expect(chest.has("jacket3")).toBe(true);
    const frame = render(idle("down"));
    for (const y of [29, 30]) {
      expect(materialAt(frame, 13, y)).toEqual({ ramp: "marble", shade: 8 });
      expect(materialAt(frame, 18, y)).toEqual({ ramp: "marble", shade: 8 });
    }
    expect(materialAt(frame, 13, 31)).toEqual({ ramp: "marble", shade: 7 });
  });

  it("faces left as the exact mirror of facing right", () => {
    for (const walkPhase of [null, ...PHASES]) {
      expect(picture(render({ facing: "left", walkPhase }))).toEqual(
        mirrored(picture(render({ facing: "right", walkPhase }))),
      );
    }
  });

  it("stands with its feet side by side when idle", () => {
    for (const facing of ["down", "up"] as const) {
      const legs = picture(render(idle(facing))).slice(37);
      expect(legs).toEqual(mirrored(legs));
    }
  });
});

describe("avatar walk", () => {
  it("rises up to two pixels at the passing poses and sits back at contact", () => {
    for (const facing of FACINGS) {
      expect(topRow(render(idle(facing)))).toBe(7);
      expect(topRow(render(walk(facing, 0)))).toBe(7);
      expect(topRow(render(walk(facing, 0.125)))).toBe(6);
      expect(topRow(render(walk(facing, 0.25)))).toBe(5);
      expect(topRow(render(walk(facing, 0.5)))).toBe(7);
      expect(topRow(render(walk(facing, 0.75)))).toBe(5);
    }
  });

  it("loops after a full cycle", () => {
    expect(picture(render(walk("down", 1)))).toEqual(picture(render(walk("down", 0))));
    expect(picture(render(walk("right", 1.25)))).toEqual(picture(render(walk("right", 0.25))));
  });

  it("puts the left leg forward first, which is the viewer's right when facing down", () => {
    const contact = render(walk("down", 0));
    expect(lowestShoeRow(contact, 16, 32)).toBe(50);
    expect(lowestShoeRow(contact, 0, 16)).toBe(46);

    const otherContact = render(walk("down", 0.5));
    expect(lowestShoeRow(otherContact, 0, 16)).toBe(50);
    expect(lowestShoeRow(otherContact, 16, 32)).toBe(46);

    const passing = render(walk("down", 0.25));
    expect(lowestShoeRow(passing, 0, 16)).toBe(48);
    expect(lowestShoeRow(passing, 16, 32)).toBe(48);
  });

  it("puts the left leg forward on the viewer's left when facing up", () => {
    const contact = render(walk("up", 0));
    expect(lowestShoeRow(contact, 0, 16)).toBe(50);
    expect(lowestShoeRow(contact, 16, 32)).toBe(46);
  });

  it("swings each arm opposite to the leg on its side", () => {
    const contact = render(walk("down", 0));
    expect(lowestSkinRow(contact, 0, 16)).toBe(39);
    expect(lowestSkinRow(contact, 16, 32)).toBe(35);

    const still = render(idle("down"));
    expect(lowestSkinRow(still, 0, 16)).toBe(37);
    expect(lowestSkinRow(still, 16, 32)).toBe(37);
  });

  it("spreads the legs apart at contact and brings them together when passing, seen from the side", () => {
    expect(clothColumns(render(walk("right", 0)), 42)).toEqual([10, 11, 12, 13, 18, 19, 20, 21]);
    expect(clothColumns(render(walk("right", 0.5)), 42)).toEqual([10, 11, 12, 13, 18, 19, 20, 21]);
    expect(clothColumns(render(walk("right", 0.25)), 42)).toEqual([14, 15, 16, 17]);
    expect(clothColumns(render(idle("right")), 42)).toEqual([14, 15, 16, 17]);
  });

  it("swings the near arm forward and back from the side", () => {
    const handColumns = (pose: AvatarPose): number[] => {
      const frame = render(pose);
      const columns: number[] = [];
      for (let x = 0; x < frame.width; x += 1) {
        if (materialAt(frame, x, 36)?.ramp === "skin") {
          columns.push(x);
        }
      }
      return columns;
    };
    expect(handColumns(idle("right"))).toEqual([14, 15, 16]);
    expect(handColumns(walk("right", 0))).toEqual([16, 17, 18]);
    expect(handColumns(walk("right", 0.5))).toEqual([12, 13, 14]);
  });
});
