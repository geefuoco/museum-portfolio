import { describe, expect, it } from "vitest";
import {
  AVATAR_FEET,
  AVATAR_LIGHT,
  AVATAR_SIZE,
  avatarShapes,
  type AvatarPose,
  type Facing,
} from "./avatar";
import type { Material } from "./palette";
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

function isBody(material: Material | undefined): material is Material {
  return material !== undefined && material.ramp !== "parquet";
}

function lowestBodyRow(frame: MaterialFrame, fromX: number, toX: number): number {
  let lowest = -1;
  for (let y = 0; y < frame.height; y += 1) {
    for (let x = fromX; x <= toX; x += 1) {
      if (isBody(materialAt(frame, x, y))) {
        lowest = y;
      }
    }
  }
  return lowest;
}

function lowestSkinRow(frame: MaterialFrame, fromX: number, toX: number): number {
  let lowest = -1;
  for (let y = HEAD_BOTTOM_ROW + 1; y < frame.height; y += 1) {
    for (let x = fromX; x <= toX; x += 1) {
      if (materialAt(frame, x, y)?.ramp === "skin") {
        lowest = y;
      }
    }
  }
  return lowest;
}

function columnsWhere(frame: MaterialFrame, y: number, test: (material: Material) => boolean) {
  const columns: number[] = [];
  for (let x = 0; x < frame.width; x += 1) {
    const material = materialAt(frame, x, y);
    if (isBody(material) && test(material)) {
      columns.push(x);
    }
  }
  return columns;
}

function count(frame: MaterialFrame, rows: [number, number], wanted: Material): number {
  let found = 0;
  for (let y = rows[0]; y <= rows[1]; y += 1) {
    for (let x = 0; x < frame.width; x += 1) {
      const material = materialAt(frame, x, y);
      if (material?.ramp === wanted.ramp && material.shade === wanted.shade) {
        found += 1;
      }
    }
  }
  return found;
}

function rampsIn(frame: MaterialFrame, fromY: number, toY: number): Set<string> {
  const found = new Set<string>();
  for (let y = fromY; y <= toY; y += 1) {
    for (let x = 0; x < frame.width; x += 1) {
      const material = materialAt(frame, x, y);
      if (isBody(material)) {
        found.add(material.ramp);
      }
    }
  }
  return found;
}

const walk = (facing: Facing, walkPhase: number): AvatarPose => ({ facing, walkPhase });
const idle = (facing: Facing): AvatarPose => ({ facing, walkPhase: null });

const EYE: Material = { ramp: "ink", shade: 1 };
const DRAWSTRING: Material = { ramp: "jacket", shade: 8 };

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

describe("avatar look, traced from the reference's blue-hoodie boy", () => {
  it("stands 41 rows tall like the trace, hair at row 8 and soles on the feet row", () => {
    const frame = render(idle("down"));
    expect(topRow(frame)).toBe(8);
    expect(lowestBodyRow(frame, 0, AVATAR_SIZE.width - 1)).toBe(AVATAR_FEET.y);
    expect(AVATAR_FEET.y - 8 + 1).toBe(41);
  });

  it("tops the head with the trace's 12 hair pixels and closes the face at row 25", () => {
    const rows = picture(render(idle("down")));
    expect(rows[8]).toBe("..........hhhhhhhhhhhh..........");
    expect(rows[HEAD_BOTTOM_ROW]).toContain("s");
    expect(rows[HEAD_BOTTOM_ROW + 1]).toContain("c");
  });

  it("has two dark eyes two rows tall and an open red mouth", () => {
    const frame = render(idle("down"));
    for (const [x, y] of [
      [15, 19],
      [15, 20],
      [21, 19],
      [21, 20],
    ] as const) {
      expect(materialAt(frame, x, y)).toEqual(EYE);
    }
    for (const x of [17, 18, 19]) {
      expect(materialAt(frame, x, 23)).toEqual({ ramp: "velvet", shade: 1 });
      expect(materialAt(frame, x, 24)).toEqual({ ramp: "velvet", shade: 4 });
    }
  });

  it("wears a grey-blue cloth hoodie with two light drawstrings, cloth jeans and pale shoes", () => {
    const frame = render(idle("down"));
    for (const y of [31, 32, 33]) {
      expect(materialAt(frame, 15, y)).toEqual(DRAWSTRING);
      expect(materialAt(frame, 19, y)).toEqual(DRAWSTRING);
    }
    expect(count(frame, [26, 40], DRAWSTRING)).toBe(6);
    expect(picture(frame)[41]).toBe("..........iccccccccccci.........");
    expect(rampsIn(frame, 44, 48)).toContain("marble");
  });

  it("hangs a mirror image of the traced arm on the side where the boy was pointing", () => {
    const frame = render(idle("down"));
    for (let y = 30; y <= 40; y += 1) {
      for (let offset = 0; offset < 5; offset += 1) {
        expect(materialAt(frame, 28 - offset, y)).toEqual(materialAt(frame, 5 + offset, y));
      }
    }
    expect(lowestSkinRow(frame, 0, 15)).toBe(40);
    expect(lowestSkinRow(frame, 16, 31)).toBe(40);
  });

  it("shows only hair where the face was when seen from behind, and no drawstrings", () => {
    const back = render(idle("up"));
    expect(rampsIn(back, 8, 23)).toEqual(new Set(["hair", "ink"]));
    expect(count(back, [8, 23], EYE)).toBe(0);
    expect(count(back, [26, 40], DRAWSTRING)).toBe(0);
    expect(picture(back)[8]).toBe(picture(render(idle("down")))[8]);
  });

  it("turns the face to the side with a single eye", () => {
    expect(count(render(idle("down")), [8, HEAD_BOTTOM_ROW], EYE)).toBe(4);
    expect(count(render(idle("right")), [8, HEAD_BOTTOM_ROW], EYE)).toBe(2);
    expect(count(render(idle("left")), [8, HEAD_BOTTOM_ROW], EYE)).toBe(2);
  });

  it("faces left as the exact mirror of facing right", () => {
    for (const walkPhase of [null, ...PHASES]) {
      expect(picture(render({ facing: "left", walkPhase }))).toEqual(
        mirrored(picture(render({ facing: "right", walkPhase }))),
      );
    }
  });

  it("rests both shoes on the feet row when idle", () => {
    for (const facing of ["down", "up"] as const) {
      const frame = render(idle(facing));
      expect(lowestBodyRow(frame, 0, 16)).toBe(AVATAR_FEET.y);
      expect(lowestBodyRow(frame, 17, 31)).toBe(AVATAR_FEET.y);
    }
  });
});

describe("avatar walk", () => {
  it("rises up to two pixels at the passing poses and sits back at contact", () => {
    for (const facing of FACINGS) {
      expect(topRow(render(idle(facing)))).toBe(8);
      expect(topRow(render(walk(facing, 0)))).toBe(8);
      expect(topRow(render(walk(facing, 0.125)))).toBe(7);
      expect(topRow(render(walk(facing, 0.25)))).toBe(6);
      expect(topRow(render(walk(facing, 0.5)))).toBe(8);
      expect(topRow(render(walk(facing, 0.75)))).toBe(6);
    }
  });

  it("loops after a full cycle", () => {
    expect(picture(render(walk("down", 1)))).toEqual(picture(render(walk("down", 0))));
    expect(picture(render(walk("right", 1.25)))).toEqual(picture(render(walk("right", 0.25))));
  });

  it("puts the left leg forward first, which is the viewer's right when facing down", () => {
    const contact = render(walk("down", 0));
    expect(lowestBodyRow(contact, 17, 31)).toBe(50);
    expect(lowestBodyRow(contact, 0, 16)).toBe(46);

    const otherContact = render(walk("down", 0.5));
    expect(lowestBodyRow(otherContact, 0, 16)).toBe(50);
    expect(lowestBodyRow(otherContact, 17, 31)).toBe(46);

    const passing = render(walk("down", 0.25));
    expect(lowestBodyRow(passing, 0, 16)).toBe(48);
    expect(lowestBodyRow(passing, 17, 31)).toBe(48);
  });

  it("puts the left leg forward on the viewer's left when facing up", () => {
    const contact = render(walk("up", 0));
    expect(lowestBodyRow(contact, 0, 16)).toBe(50);
    expect(lowestBodyRow(contact, 17, 31)).toBe(46);
  });

  it("swings each arm opposite to the leg on its side", () => {
    const contact = render(walk("down", 0));
    expect(lowestSkinRow(contact, 0, 15)).toBe(42);
    expect(lowestSkinRow(contact, 16, 31)).toBe(38);
  });

  it("spreads the legs apart at contact and brings them together when passing, seen from the side", () => {
    const legColumns = (pose: AvatarPose) => columnsWhere(render(pose), 46, () => true);
    expect(legColumns(idle("right"))).toEqual([14, 15, 16, 17, 18, 19]);
    expect(legColumns(walk("right", 0.25))).toEqual([14, 15, 16, 17, 18, 19]);
    expect(legColumns(walk("right", 0))).toEqual([10, 11, 12, 13, 14, 18, 19, 20, 21, 22, 23]);
    expect(legColumns(walk("right", 0.5))).toEqual([10, 11, 12, 13, 14, 15, 18, 19, 20, 21, 22]);
  });

  it("swings the near hand forward and back from the side", () => {
    const handColumns = (pose: AvatarPose) =>
      columnsWhere(render(pose), 40, (material) => material.ramp === "skin");
    expect(handColumns(idle("right"))).toEqual([14, 15]);
    expect(handColumns(walk("right", 0))).toEqual([16, 17]);
    expect(handColumns(walk("right", 0.5))).toEqual([12, 13]);
  });
});
