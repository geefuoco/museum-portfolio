import { describe, expect, it } from "vitest";
import type { Material } from "./palette";
import {
  createFrame,
  drawShapes,
  enlargeFrame,
  materialAt,
  overlayFiveShadeWorld,
  ninefoldShades,
  type MaterialFrame,
  type Shape,
} from "./raster";

const stone: Material = { ramp: "stone", shade: 2 };
const velvet: Material = { ramp: "velvet", shade: 3 };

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

function draw(width: number, height: number, shapes: Shape[]): string[] {
  const frame = createFrame(width, height);
  drawShapes(frame, shapes);
  return picture(frame);
}

describe("material frame", () => {
  it("starts empty", () => {
    expect(draw(3, 2, [])).toEqual(["...", "..."]);
  });

  it("keeps the ramp and shade of what was drawn", () => {
    const frame = createFrame(2, 2);
    drawShapes(frame, [{ kind: "pixel", x: 1, y: 0, material: velvet }]);
    expect(materialAt(frame, 1, 0)).toEqual(velvet);
    expect(materialAt(frame, 0, 0)).toBeUndefined();
  });

  it("has nothing outside its bounds", () => {
    const frame = createFrame(2, 2);
    expect(materialAt(frame, -1, 0)).toBeUndefined();
    expect(materialAt(frame, 2, 1)).toBeUndefined();
  });
});

describe("drawing shapes", () => {
  it("fills a rectangle from its top-left corner", () => {
    expect(
      draw(4, 4, [{ kind: "rect", x: 1, y: 1, width: 2, height: 2, material: stone }]),
    ).toEqual(["....", ".ss.", ".ss.", "...."]);
  });

  it("clips shapes at the frame edges", () => {
    expect(
      draw(3, 3, [{ kind: "rect", x: -1, y: 2, width: 3, height: 4, material: stone }]),
    ).toEqual(["...", "...", "ss."]);
  });

  it("fills the pixels whose centres lie inside an ellipse", () => {
    expect(
      draw(4, 4, [{ kind: "ellipse", x: 0, y: 0, width: 4, height: 4, material: stone }]),
    ).toEqual([".ss.", "ssss", "ssss", ".ss."]);
  });

  it("draws a line including both ends", () => {
    expect(draw(4, 2, [{ kind: "line", x0: 0, y0: 0, x1: 3, y1: 1, material: stone }])).toEqual([
      "ss..",
      "..ss",
    ]);
  });

  it("draws a line drawn backwards over the same pixels", () => {
    expect(draw(4, 2, [{ kind: "line", x0: 3, y0: 1, x1: 0, y1: 0, material: stone }])).toEqual([
      "ss..",
      "..ss",
    ]);
  });

  it("paints later shapes over earlier ones", () => {
    expect(
      draw(3, 1, [
        { kind: "rect", x: 0, y: 0, width: 3, height: 1, material: stone },
        { kind: "pixel", x: 1, y: 0, material: velvet },
      ]),
    ).toEqual(["svs"]);
  });

  it("draws shapes relative to an origin", () => {
    const frame = createFrame(4, 3);
    drawShapes(frame, [{ kind: "pixel", x: 0, y: 0, material: stone }], { x: 2, y: 1 });
    expect(picture(frame)).toEqual(["....", "..s.", "...."]);
  });

  it("stamps a pattern through its legend and leaves unknown characters undrawn", () => {
    expect(
      draw(5, 3, [
        {
          kind: "pattern",
          x: 1,
          y: 0,
          rows: ["sv.", " s", "vvv"],
          legend: { s: stone, v: velvet },
        },
      ]),
    ).toEqual([".sv..", "..s..", ".vvv."]);
  });

  it("stamps a pattern with each character's own shade", () => {
    const frame = createFrame(2, 1);
    drawShapes(frame, [
      { kind: "pattern", x: 0, y: 0, rows: ["ab"], legend: { a: stone, b: velvet } },
    ]);
    expect(materialAt(frame, 0, 0)).toEqual(stone);
    expect(materialAt(frame, 1, 0)).toEqual(velvet);
  });

  it("enlarges a world frame into a detail frame, each world pixel becoming a square block", () => {
    const world = createFrame(2, 1);
    drawShapes(world, [{ kind: "pixel", x: 1, y: 0, material: velvet }]);
    const detail = enlargeFrame(world, 2);
    expect(picture(detail)).toEqual(["..vv", "..vv"]);
    expect(materialAt(detail, 3, 1)).toEqual(velvet);
  });

  it("overlays a five-shade world layer onto a detail frame, doubling its shades and keeping what it leaves undrawn", () => {
    const detail = createFrame(4, 2);
    drawShapes(detail, [{ kind: "rect", x: 0, y: 0, width: 4, height: 2, material: stone }]);
    const world = createFrame(2, 1);
    drawShapes(world, [{ kind: "pixel", x: 1, y: 0, material: { ramp: "velvet", shade: 3 } }]);
    overlayFiveShadeWorld(detail, world);
    expect(materialAt(detail, 0, 0)).toEqual(stone);
    expect(materialAt(detail, 2, 0)).toEqual({ ramp: "velvet", shade: 6 });
    expect(materialAt(detail, 3, 1)).toEqual({ ramp: "velvet", shade: 6 });
  });

  it("moves five-shade shapes onto the nine-shade ramps, patterns included", () => {
    const frame = createFrame(3, 1);
    drawShapes(
      frame,
      ninefoldShades([
        { kind: "pixel", x: 0, y: 0, material: { ramp: "stone", shade: 4 } },
        { kind: "pattern", x: 1, y: 0, rows: ["ab"], legend: { a: velvet, b: stone } },
      ]),
    );
    expect(materialAt(frame, 0, 0)).toEqual({ ramp: "stone", shade: 8 });
    expect(materialAt(frame, 1, 0)).toEqual({ ramp: "velvet", shade: 6 });
    expect(materialAt(frame, 2, 0)).toEqual({ ramp: "stone", shade: 4 });
  });
});
