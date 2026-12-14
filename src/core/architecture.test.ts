import { describe, expect, it } from "vitest";
import { galleryArchitecture, parquet, type GalleryLayout } from "./architecture";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";

const GALLERY: GalleryLayout = {
  width: 640,
  height: 360,
  room: { left: 18, right: 622, top: 16, bottom: 340, chamfer: 38 },
  backWall: { top: 26, wainscotTop: 61, floorTop: 89 },
  sideWallDepth: 30,
  windows: { centres: [110, 214, 424, 528], top: 26, width: 40, height: 28 },
  arch: { left: 274, right: 366 },
  bottomDoor: { left: 288, right: 352 },
};

function gallery(): MaterialFrame {
  const frame = createFrame(GALLERY.width, GALLERY.height);
  drawShapes(frame, galleryArchitecture(GALLERY));
  return frame;
}

function rampAt(frame: MaterialFrame, x: number, y: number): string | undefined {
  return materialAt(frame, x, y)?.ramp;
}

describe("parquet", () => {
  function floor(): MaterialFrame {
    const frame = createFrame(64, 80);
    drawShapes(frame, parquet({ x: 0, y: 0, width: 64, height: 80 }));
    return frame;
  }

  it("lays four planks across in one block and down in the next, with the block seam darkest", () => {
    const frame = floor();
    for (const seamY of [13, 21, 29]) {
      expect(materialAt(frame, 3, seamY)).toEqual({ ramp: "parquet", shade: 3 });
    }
    for (const seamX of [39, 47, 55]) {
      expect(materialAt(frame, seamX, 20)).toEqual({ ramp: "parquet", shade: 3 });
    }
    expect(materialAt(frame, 31, 20)).toEqual({ ramp: "parquet", shade: 2 });
    expect(materialAt(frame, 3, 37)).toEqual({ ramp: "parquet", shade: 2 });
    expect(materialAt(frame, 40, 37)).toEqual({ ramp: "parquet", shade: 2 });
  });

  it("keeps plank faces lighter than the seams and close to each other in tone", () => {
    const frame = floor();
    const faces = new Set<number>();
    for (let y = 6; y < 37; y += 8) {
      for (let x = 0; x < 31; x += 1) {
        faces.add(materialAt(frame, x, y + 3)?.shade ?? -1);
      }
    }
    expect(Math.min(...faces)).toBeGreaterThanOrEqual(4);
    expect(Math.max(...faces)).toBeLessThanOrEqual(8);
    expect(faces.size).toBeGreaterThan(1);
  });

  it("draws only inside its area", () => {
    const frame = createFrame(40, 40);
    drawShapes(frame, parquet({ x: 10, y: 12, width: 5, height: 3 }));
    expect(materialAt(frame, 9, 12)).toBeUndefined();
    expect(materialAt(frame, 10, 12)?.ramp).toBe("parquet");
    expect(materialAt(frame, 14, 14)?.ramp).toBe("parquet");
    expect(materialAt(frame, 15, 14)).toBeUndefined();
    expect(materialAt(frame, 14, 15)).toBeUndefined();
  });
});

describe("gallery architecture", () => {
  it("surrounds the room with a dark void and a wooden rim with chamfered top corners", () => {
    const frame = gallery();
    expect(materialAt(frame, 4, 180)).toEqual({ ramp: "ink", shade: 4 });
    expect(materialAt(frame, 30, 20)).toEqual({ ramp: "ink", shade: 4 });
    expect(rampAt(frame, 609, 20)).toBe("ink");
    expect(rampAt(frame, 20, 200)).toBe("wood");
    expect(rampAt(frame, 619, 200)).toBe("wood");
    expect(rampAt(frame, 160, 336)).toBe("wood");
    expect(rampAt(frame, 160, 350)).toBe("ink");
  });

  it("gives the rim a darker outer edge, a light bevel and a dark inner line", () => {
    const frame = gallery();
    expect(materialAt(frame, 200, 16)).toEqual({ ramp: "wood", shade: 3 });
    expect(materialAt(frame, 200, 20)).toEqual({ ramp: "wood", shade: 4 });
    expect(materialAt(frame, 200, 24)).toEqual({ ramp: "wood", shade: 7 });
    expect(materialAt(frame, 200, 25)).toEqual({ ramp: "wood", shade: 0 });
    expect(materialAt(frame, 18, 200)).toEqual({ ramp: "wood", shade: 3 });
    expect(materialAt(frame, 27, 200)).toEqual({ ramp: "wood", shade: 0 });
  });

  it("stacks plaster with a shadow under the ceiling, a wainscot with a lit cap rail and the floor", () => {
    const frame = gallery();
    expect(materialAt(frame, 160, 26)).toEqual({ ramp: "plaster", shade: 2 });
    expect(materialAt(frame, 160, 50)).toEqual({ ramp: "plaster", shade: 4 });
    expect(materialAt(frame, 160, 60)).toEqual({ ramp: "plaster", shade: 4 });
    expect(materialAt(frame, 160, 61)).toEqual({ ramp: "wood", shade: 3 });
    expect(materialAt(frame, 160, 62)).toEqual({ ramp: "wood", shade: 7 });
    expect(materialAt(frame, 160, 88)).toEqual({ ramp: "wood", shade: 1 });
    expect(rampAt(frame, 160, 95)).toBe("parquet");
  });

  it("raises the wainscot panels a shade above the field with a soft outline", () => {
    const frame = gallery();
    expect(materialAt(frame, 147, 75)).toEqual({ ramp: "wood", shade: 4 });
    expect(materialAt(frame, 149, 75)).toEqual({ ramp: "wood", shade: 3 });
    expect(materialAt(frame, 153, 70)).toEqual({ ramp: "wood", shade: 6 });
    expect(materialAt(frame, 153, 75)).toEqual({ ramp: "wood", shade: 5 });
  });

  it("darkens the parquet blocks nearest the rim", () => {
    const frame = gallery();
    expect(materialAt(frame, 31, 200)).toEqual({ ramp: "parquet", shade: 1 });
    expect(materialAt(frame, 607, 200)).toEqual({ ramp: "parquet", shade: 1 });
    expect(materialAt(frame, 319, 325)).toEqual({ ramp: "parquet", shade: 1 });
    expect(materialAt(frame, 319, 197)).toEqual({ ramp: "parquet", shade: 2 });
  });

  it("runs the side walls diagonally down the left and right edges", () => {
    const frame = gallery();
    expect(rampAt(frame, 40, 60)).toBe("plaster");
    expect(rampAt(frame, 40, 100)).toBe("wood");
    expect(rampAt(frame, 40, 130)).toBe("parquet");
    expect(rampAt(frame, 599, 60)).toBe("plaster");
    expect(rampAt(frame, 599, 100)).toBe("wood");
  });

  it("glazes each window with four glowing panes split by a wooden mullion", () => {
    const frame = gallery();
    for (const centre of GALLERY.windows.centres) {
      expect(rampAt(frame, centre - 8, 33)).toBe("glow");
      expect(rampAt(frame, centre + 8, 33)).toBe("glow");
      expect(rampAt(frame, centre - 8, 43)).toBe("glow");
      expect(rampAt(frame, centre + 8, 43)).toBe("glow");
      expect(rampAt(frame, centre, 33)).toBe("wood");
      expect(rampAt(frame, centre - 8, 51)).toBe("wood");
    }
  });

  it("opens an archway onto a parquet corridor at the top and a corridor out at the bottom", () => {
    const frame = gallery();
    expect(rampAt(frame, 320, 60)).toBe("parquet");
    expect(rampAt(frame, 300, 30)).toBe("parquet");
    expect(rampAt(frame, 320, 4)).toBe("wood");
    expect(rampAt(frame, 280, 70)).toBe("wood");
    expect(rampAt(frame, 262, 4)).toBe("ink");
    expect(rampAt(frame, 320, 355)).toBe("parquet");
    expect(rampAt(frame, 284, 355)).toBe("wood");
    expect(rampAt(frame, 356, 355)).toBe("wood");
    expect(rampAt(frame, 370, 355)).toBe("ink");
  });
});
