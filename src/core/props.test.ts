import { describe, expect, it } from "vitest";
import {
  bench,
  fern,
  floorLamp,
  floorLampLight,
  floorTile,
  pedestal,
  velvetRope,
  wallFrame,
  wallSegment,
  type Prop,
} from "./props";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";

function render(prop: Prop): MaterialFrame {
  const frame = createFrame(prop.width, prop.height);
  drawShapes(frame, prop.shapes);
  return frame;
}

function ramps(frame: MaterialFrame): string[] {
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

function shades(frame: MaterialFrame): string[] {
  const rows: string[] = [];
  for (let y = 0; y < frame.height; y += 1) {
    let row = "";
    for (let x = 0; x < frame.width; x += 1) {
      row += materialAt(frame, x, y)?.shade.toString() ?? ".";
    }
    rows.push(row);
  }
  return rows;
}

function drawnBounds(prop: Prop): { left: number; top: number; right: number; bottom: number } {
  const margin = 4;
  const frame = createFrame(prop.width + margin * 2, prop.height + margin * 2);
  drawShapes(frame, prop.shapes, { x: margin, y: margin });
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (let y = 0; y < frame.height; y += 1) {
    for (let x = 0; x < frame.width; x += 1) {
      if (materialAt(frame, x, y)) {
        left = Math.min(left, x - margin);
        top = Math.min(top, y - margin);
        right = Math.max(right, x - margin + 1);
        bottom = Math.max(bottom, y - margin + 1);
      }
    }
  }
  return { left, top, right, bottom };
}

describe("every prop", () => {
  const props: [string, Prop, number, number][] = [
    ["floor tile", floorTile(), 16, 16],
    ["wall segment", wallSegment(), 16, 32],
    ["small wall frame", wallFrame("small"), 20, 24],
    ["large wall frame", wallFrame("large"), 40, 32],
    ["pedestal", pedestal(), 16, 24],
    ["bench", bench(), 32, 12],
    ["fern", fern(), 16, 24],
    ["floor lamp", floorLamp(), 8, 32],
    ["velvet rope", velvetRope(16), 16, 12],
    ["long velvet rope", velvetRope(40), 40, 12],
  ];

  it.each(props)("draws the %s exactly across its footprint", (_name, prop, width, height) => {
    expect({ width: prop.width, height: prop.height }).toEqual({ width, height });
    expect(drawnBounds(prop)).toEqual({ left: 0, top: 0, right: width, bottom: height });
  });
});

describe("floor tile", () => {
  it("lays side by side into a flagstone strip lit from the upper left", () => {
    const tile = floorTile();
    const frame = createFrame(32, 16);
    drawShapes(frame, tile.shapes);
    drawShapes(frame, tile.shapes, { x: 16, y: 0 });
    expect(ramps(frame).every((row) => row === "s".repeat(32))).toBe(true);
    expect(shades(frame)).toEqual([
      "33333333333333313333333333333331",
      "32222222222222213222222222222221",
      "32222222222222213222222222222221",
      "32222222222222213222222222222221",
      "32222122222222213222212222222221",
      "32222222222222213222222222222221",
      "32222222222222213222222222222221",
      "32222222222222213222222222222221",
      "32222222222222213222222222222221",
      "32222222222322213222222222232221",
      "32222222222222213222222222222221",
      "32222222222222213222222222222221",
      "32222222212222213222222221222221",
      "32222222222222213222222222222221",
      "32222222222222213222222222222221",
      "11111111111111111111111111111111",
    ]);
  });
});

describe("wall segment", () => {
  it("has a wood cap, a plaster face and a wood baseboard in every column", () => {
    const frame = createFrame(32, 32);
    drawShapes(frame, wallSegment().shapes);
    drawShapes(frame, wallSegment().shapes, { x: 16, y: 0 });
    const column = ["w", "w", "w", ...Array<string>(23).fill("p"), ...Array<string>(6).fill("w")];
    expect(ramps(frame)).toEqual(column.map((ramp) => ramp.repeat(32)));
  });

  it("darkens the top cap below its lit edge", () => {
    const frame = render(wallSegment());
    expect(shades(frame).map((row) => row.charAt(5))).toEqual([
      "3",
      "1",
      "1",
      "1",
      ...Array<string>(22).fill("2"),
      "3",
      "2",
      "2",
      "2",
      "2",
      "0",
    ]);
  });
});

describe("wall frame", () => {
  it("is a two pixel brass frame around an empty ink interior", () => {
    const small = wallFrame("small");
    const brassRow = "b".repeat(20);
    const interiorRow = "bb" + "i".repeat(16) + "bb";
    expect(ramps(render(small))).toEqual([
      brassRow,
      brassRow,
      ...Array<string>(20).fill(interiorRow),
      brassRow,
      brassRow,
    ]);
    expect(small.interior).toEqual({ x: 2, y: 2, width: 16, height: 20 });
  });

  it("keeps its interior in the deepest ink so a painting can cover it", () => {
    const frame = render(wallFrame("large"));
    expect(wallFrame("large").interior).toEqual({ x: 2, y: 2, width: 36, height: 28 });
    expect(materialAt(frame, 2, 2)).toEqual({ ramp: "ink", shade: 0 });
    expect(materialAt(frame, 37, 29)).toEqual({ ramp: "ink", shade: 0 });
    expect(materialAt(frame, 1, 1)?.ramp).toBe("brass");
    expect(materialAt(frame, 38, 30)?.ramp).toBe("brass");
  });

  it("lights its frame from the upper left", () => {
    const frame = render(wallFrame("small"));
    expect(materialAt(frame, 10, 1)).toEqual({ ramp: "brass", shade: 4 });
    expect(materialAt(frame, 1, 10)).toEqual({ ramp: "brass", shade: 4 });
    expect(materialAt(frame, 10, 22)).toEqual({ ramp: "brass", shade: 2 });
    expect(materialAt(frame, 18, 10)).toEqual({ ramp: "brass", shade: 2 });
    expect(materialAt(frame, 0, 0)).toEqual({ ramp: "brass", shade: 0 });
  });
});

describe("pedestal", () => {
  it("is marble with a top face lighter than its front", () => {
    const frame = render(pedestal());
    expect(ramps(frame).every((row) => /^[m.]+$/.test(row))).toBe(true);
    expect(materialAt(frame, 7, 3)).toEqual({ ramp: "marble", shade: 4 });
    expect(materialAt(frame, 7, 12)).toEqual({ ramp: "marble", shade: 2 });
  });
});

describe("bench", () => {
  it("has two lit wood slats over a darker gap, a front rail and two legs", () => {
    const frame = render(bench());
    expect(shades(frame).map((row) => row.charAt(10))).toEqual([
      "0",
      "3",
      "3",
      "1",
      "3",
      "3",
      "0",
      "2",
      "2",
      "0",
      ".",
      ".",
    ]);
    expect(ramps(frame).slice(10)).toEqual([
      "..ww........................ww..",
      "..ww........................ww..",
    ]);
  });
});

describe("fern", () => {
  it("grows foliage out of a wood pot", () => {
    const frame = render(fern());
    expect(ramps(frame).map((row) => row.charAt(8))).toEqual([
      ...Array<string>(13).fill("f"),
      ...Array<string>(11).fill("w"),
    ]);
  });
});

describe("floor lamp", () => {
  it("is a glowing shade on a brass pole and base", () => {
    expect(ramps(render(floorLamp()))).toEqual([
      ".gggggg.",
      "gggggggg",
      "gggggggg",
      "gggggggg",
      "gggggggg",
      "gggggggg",
      ...Array<string>(23).fill("...bb..."),
      ".bbbbbb.",
      ".bbbbbb.",
      "bbbbbbbb",
    ]);
  });

  it("casts its light from inside its glowing shade", () => {
    const light = floorLampLight();
    expect(light).toEqual({ x: 4, y: 3, radius: 48, strength: 2.5 });
    expect(materialAt(render(floorLamp()), light.x, light.y)?.ramp).toBe("glow");
  });
});

describe("velvet rope", () => {
  it("sags a velvet rope between two brass posts", () => {
    expect(ramps(render(velvetRope(16)))).toEqual([
      "bbb..........bbb",
      "bbb..........bbb",
      ".b............b.",
      ".bv..........vb.",
      ".bvvv......vvvb.",
      ".b.vvvvvvvvvv.b.",
      ".b...vvvvvv...b.",
      ".b............b.",
      ".b............b.",
      ".b............b.",
      "bbb..........bbb",
      "bbb..........bbb",
    ]);
  });

  it("refuses a rope too short to hang between its posts", () => {
    expect(() => velvetRope(7)).toThrow();
  });
});
