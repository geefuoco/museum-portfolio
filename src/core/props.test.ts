import { describe, expect, it } from "vitest";
import type { Shape } from "./raster";
import {
  WALL_HEIGHT,
  bench,
  doorway,
  easel,
  floorLamp,
  floorLampLight,
  floorTile,
  palm,
  pictureLight,
  pictureLightLamp,
  plaque,
  runner,
  velvetRope,
  vitrine,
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
    ["wall segment", wallSegment(), 16, 56],
    ["wall frame", wallFrame(72, 34), 72, 34],
    ["picture light", pictureLight(40), 40, 4],
    ["plaque", plaque(), 14, 7],
    ["doorway", doorway(), 36, 50],
    ["runner", runner(40), 48, 40],
    ["bench", bench(), 44, 20],
    ["palm", palm(), 32, 48],
    ["floor lamp", floorLamp(), 14, 43],
    ["velvet rope", velvetRope(16), 16, 12],
    ["easel", easel([]), 34, 50],
    ["vitrine", vitrine([]), 40, 44],
  ];

  it.each(props)(
    "draws the %s inside its footprint, standing on its bottom row",
    (_name, prop, width, height) => {
      expect({ width: prop.width, height: prop.height }).toEqual({ width, height });
      const bounds = drawnBounds(prop);
      expect(bounds.left).toBeGreaterThanOrEqual(0);
      expect(bounds.top).toBeGreaterThanOrEqual(0);
      expect(bounds.right).toBeLessThanOrEqual(width);
      expect(bounds.bottom).toBe(height);
    },
  );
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
  it("is a wood crown over velvet wallpaper over a wood wainscot, in every column", () => {
    const frame = createFrame(32, WALL_HEIGHT);
    drawShapes(frame, wallSegment().shapes);
    drawShapes(frame, wallSegment().shapes, { x: 16, y: 0 });
    const column = [
      ...Array<string>(5).fill("w"),
      ...Array<string>(33).fill("v"),
      ...Array<string>(18).fill("w"),
    ];
    expect(ramps(frame)).toEqual(column.map((ramp) => ramp.repeat(32)));
  });

  it("repeats a damask motif in the wallpaper", () => {
    const frame = render(wallSegment());
    expect(
      shades(frame)
        .slice(7, 14)
        .map((row) => row.slice(0, 7)),
    ).toEqual(["1112111", "1122211", "1212121", "1222221", "1212121", "1122211", "1112111"]);
  });
});

describe("wall frame", () => {
  it("is a three pixel brass frame around an empty ink interior", () => {
    const frame = wallFrame(10, 9);
    const brassRow = "b".repeat(10);
    const interiorRow = "bbb" + "iiii" + "bbb";
    expect(ramps(render(frame))).toEqual([
      brassRow,
      brassRow,
      brassRow,
      interiorRow,
      interiorRow,
      interiorRow,
      brassRow,
      brassRow,
      brassRow,
    ]);
    expect(frame.interior).toEqual({ x: 3, y: 3, width: 4, height: 3 });
  });

  it("keeps its interior in the deepest ink so a painting can cover it", () => {
    const frame = render(wallFrame(72, 34));
    expect(materialAt(frame, 3, 3)).toEqual({ ramp: "ink", shade: 0 });
    expect(materialAt(frame, 68, 30)).toEqual({ ramp: "ink", shade: 0 });
  });

  it("lights its frame from the upper left", () => {
    const frame = render(wallFrame(72, 34));
    expect(materialAt(frame, 30, 1)?.shade).toBeGreaterThanOrEqual(3);
    expect(materialAt(frame, 1, 20)?.shade).toBeGreaterThanOrEqual(3);
    expect(materialAt(frame, 30, 32)?.shade).toBeLessThanOrEqual(3);
    expect(materialAt(frame, 0, 0)).toEqual({ ramp: "brass", shade: 0 });
  });
});

describe("picture light", () => {
  it("is a brass bar that glows along its underside", () => {
    expect(ramps(render(pictureLight(8)))).toEqual([
      "...bb...",
      "bbbbbbbb",
      "bbbbbbbb",
      ".gggggg.",
    ]);
  });

  it("lights the wall below its middle", () => {
    expect(pictureLightLamp(40)).toEqual({ x: 20, y: 14, radius: 34, strength: 2.4 });
  });
});

describe("doorway", () => {
  it("is a marble arch around a dark opening", () => {
    const frame = render(doorway());
    expect(materialAt(frame, 18, 2)?.ramp).toBe("marble");
    expect(materialAt(frame, 18, 20)).toEqual({ ramp: "ink", shade: 0 });
    expect(materialAt(frame, 2, 30)?.ramp).toBe("marble");
    expect(materialAt(frame, 33, 30)?.ramp).toBe("marble");
  });
});

describe("runner", () => {
  it("is velvet edged with brass on both sides", () => {
    const row = ramps(render(runner(4)))[0];
    expect(row).toBe("vvvbb" + "v".repeat(38) + "bbvvv");
  });
});

describe("bench", () => {
  it("is a tufted teal cushion on a wood apron with brass-capped legs", () => {
    const frame = render(bench());
    expect(ramps(frame).map((row) => row.charAt(3))).toEqual([
      ...Array<string>(14).fill("t"),
      ...Array<string>(5).fill("w"),
      "b",
    ]);
    expect(materialAt(frame, 6, 5)).toEqual({ ramp: "teal", shade: 0 });
  });
});

describe("palm", () => {
  it("grows a crown of foliage on a trunk out of a narrowing brass urn", () => {
    const frame = render(palm());
    const middle = ramps(frame).map((row) => row.charAt(16));
    expect(middle.slice(20, 23)).toEqual(["f", "f", "f"]);
    expect(middle.slice(29, 36)).toEqual(Array<string>(7).fill("w"));
    const urnWidth = (row: number) => (ramps(frame)[row]?.match(/b/g) ?? []).length;
    expect(urnWidth(36)).toBe(13);
    expect(urnWidth(43)).toBe(7);
  });
});

describe("floor lamp", () => {
  it("is a glowing shade on a brass pole and base", () => {
    const frame = render(floorLamp());
    const middle = ramps(frame).map((row) => row.charAt(6));
    expect(middle.slice(2, 11).every((ramp) => ramp === "g")).toBe(true);
    expect(middle.slice(11, 36).every((ramp) => ramp === "b")).toBe(true);
  });

  it("casts its light from inside its glowing shade", () => {
    const light = floorLampLight();
    expect(materialAt(render(floorLamp()), light.x, light.y)?.ramp).toBe("glow");
  });
});

const marker: Shape = { kind: "pixel", x: 0, y: 0, material: { ramp: "rose", shade: 4 } };

describe("easel", () => {
  it("shows the given canvas from the top left of its interior", () => {
    const stand = easel([marker]);
    const frame = render(stand);
    expect(materialAt(frame, stand.interior.x, stand.interior.y)).toEqual(marker.material);
    expect(materialAt(frame, stand.interior.x + 1, stand.interior.y)?.ramp).toBe("marble");
  });
});

describe("vitrine", () => {
  it("shows its contents under glass from the top left of its interior", () => {
    const tray = vitrine([marker]);
    const frame = render(tray);
    expect(materialAt(frame, tray.interior.x, tray.interior.y)).toEqual(marker.material);
    expect(materialAt(frame, tray.interior.x + 10, tray.interior.y + 10)?.ramp).toBe("ink");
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
