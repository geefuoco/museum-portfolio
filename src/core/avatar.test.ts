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
const HEAD_BOTTOM_ROW = 12;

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
      if (material?.ramp === "ink" && material.shade > 0) {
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

function eyesInHead(pose: AvatarPose): number {
  const columns = new Set<number>();
  for (const row of picture(render(pose)).slice(0, HEAD_BOTTOM_ROW + 1)) {
    [...row].forEach((ramp, x) => {
      if (ramp === "i" && row[x - 1] === "s" && row[x + 1] === "s") {
        columns.add(x);
      }
    });
  }
  return columns.size;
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
  it("is 16 by 24 pixels with the feet at the bottom centre", () => {
    expect(AVATAR_SIZE).toEqual({ width: 16, height: 24 });
    expect(AVATAR_FEET).toEqual({ x: 8, y: 22 });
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
    expect(AVATAR_LIGHT).toEqual({ x: 8, y: 15, radius: 28, strength: 1.2 });
  });

  it("draws the ground shadow first so the Avatar stands on it", () => {
    const [first] = avatarShapes(idle("down"));
    expect(first).toMatchObject({ kind: "ellipse", material: { ramp: "ink", shade: 0 } });
  });
});

describe("avatar look", () => {
  it("is a chibi with a big brown-haired head over a blue hoodie, dark trousers and dark shoes", () => {
    const rows = picture(render(idle("down")));
    expect(rows[4]).toContain("h");
    expect(rows[9]).toContain("s");
    expect(rows[15]).toContain("j");
    expect(rows[19]).toContain("c");
    expect(rows[22]).toContain("i");
  });

  it("outlines a spiky crop of hair in dark ink and blushes on both cheeks", () => {
    const rows = picture(render(idle("down")));
    expect(rows[3]).toBe(".....i.iii.i....");
    expect(rows[8]?.charAt(2)).toBe("i");
    expect(rows[8]?.charAt(13)).toBe("i");
    const face = render(idle("down"));
    expect(materialAt(face, 4, 11)).toEqual({ ramp: "rose", shade: 4 });
    expect(materialAt(face, 11, 11)).toEqual({ ramp: "rose", shade: 4 });
  });

  it("shows two eyes from the front, one from the side and none from behind", () => {
    expect(eyesInHead(idle("down"))).toBe(2);
    expect(eyesInHead(idle("right"))).toBe(1);
    expect(eyesInHead(idle("left"))).toBe(1);
    expect(eyesInHead(idle("up"))).toBe(0);
  });

  it("shows the back of the head as hair", () => {
    const head = picture(render(idle("up"))).slice(0, HEAD_BOTTOM_ROW + 1);
    expect(head.join("").replaceAll(/[.hi]/g, "")).toBe("");
  });

  it("models form with a highlight and a shadow on the jacket", () => {
    const frame = render(idle("down"));
    const shades = new Set<number>();
    for (let x = 0; x < frame.width; x += 1) {
      const material = materialAt(frame, x, 13);
      if (material?.ramp === "jacket") {
        shades.add(material.shade);
      }
    }
    expect(shades.has(0)).toBe(true);
    expect(shades.has(2)).toBe(true);
    expect(shades.has(3)).toBe(true);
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
      const legs = picture(render(idle(facing))).slice(18);
      expect(legs).toEqual(mirrored(legs));
    }
  });
});

describe("avatar walk", () => {
  it("rises one pixel at the passing poses and sits back at contact", () => {
    for (const facing of FACINGS) {
      expect(topRow(render(idle(facing)))).toBe(3);
      expect(topRow(render(walk(facing, 0)))).toBe(3);
      expect(topRow(render(walk(facing, 0.25)))).toBe(2);
      expect(topRow(render(walk(facing, 0.5)))).toBe(3);
      expect(topRow(render(walk(facing, 0.75)))).toBe(2);
    }
  });

  it("loops after a full cycle", () => {
    expect(picture(render(walk("down", 1)))).toEqual(picture(render(walk("down", 0))));
    expect(picture(render(walk("right", 1.25)))).toEqual(picture(render(walk("right", 0.25))));
  });

  it("puts the left leg forward first, which is the viewer's right when facing down", () => {
    const contact = render(walk("down", 0));
    expect(lowestShoeRow(contact, 8, 16)).toBe(23);
    expect(lowestShoeRow(contact, 0, 8)).toBe(21);

    const otherContact = render(walk("down", 0.5));
    expect(lowestShoeRow(otherContact, 0, 8)).toBe(23);
    expect(lowestShoeRow(otherContact, 8, 16)).toBe(21);

    const passing = render(walk("down", 0.25));
    expect(lowestShoeRow(passing, 0, 8)).toBe(22);
    expect(lowestShoeRow(passing, 8, 16)).toBe(22);
  });

  it("puts the left leg forward on the viewer's left when facing up", () => {
    const contact = render(walk("up", 0));
    expect(lowestShoeRow(contact, 0, 8)).toBe(23);
    expect(lowestShoeRow(contact, 8, 16)).toBe(21);
  });

  it("swings each arm opposite to the leg on its side", () => {
    const contact = render(walk("down", 0));
    expect(lowestSkinRow(contact, 0, 8)).toBe(18);
    expect(lowestSkinRow(contact, 8, 16)).toBe(16);

    const still = render(idle("down"));
    expect(lowestSkinRow(still, 0, 8)).toBe(17);
    expect(lowestSkinRow(still, 8, 16)).toBe(17);
  });

  it("spreads the legs apart at contact and brings them together when passing, seen from the side", () => {
    expect(clothColumns(render(walk("right", 0)), 19)).toEqual([5, 6, 9, 10]);
    expect(clothColumns(render(walk("right", 0.5)), 19)).toEqual([5, 6, 9, 10]);
    expect(clothColumns(render(walk("right", 0.25)), 19)).toEqual([7, 8]);
    expect(clothColumns(render(idle("right")), 19)).toEqual([7, 8]);
  });

  it("swings the near arm forward and back from the side", () => {
    const handColumns = (pose: AvatarPose): number[] => {
      const frame = render(pose);
      const columns: number[] = [];
      for (let x = 0; x < frame.width; x += 1) {
        if (materialAt(frame, x, 17)?.ramp === "skin") {
          columns.push(x);
        }
      }
      return columns;
    };
    expect(handColumns(idle("right"))).toEqual([7, 8]);
    expect(handColumns(walk("right", 0))).toEqual([8, 9]);
    expect(handColumns(walk("right", 0.5))).toEqual([6, 7]);
  });
});
