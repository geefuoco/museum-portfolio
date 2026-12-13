import { describe, expect, it } from "vitest";
import { galleryArchitecture, parquet, type GalleryLayout } from "./architecture";
import { createFrame, drawShapes, materialAt, type MaterialFrame } from "./raster";

const GALLERY: GalleryLayout = {
  width: 320,
  height: 180,
  room: { left: 9, right: 311, top: 8, bottom: 170, chamfer: 19 },
  backWall: { top: 13, wainscotTop: 30, floorTop: 45 },
  sideWallDepth: 15,
  windows: { centres: [55, 107, 212, 264], top: 12, width: 20, height: 14 },
  arch: { left: 137, right: 183 },
  bottomDoor: { left: 144, right: 176 },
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
    const frame = createFrame(32, 40);
    drawShapes(frame, parquet({ x: 0, y: 0, width: 32, height: 40 }));
    return frame;
  }

  it("lays planks across in one block and down in the next, with darker seams between", () => {
    const frame = floor();
    expect(materialAt(frame, 5, 11)).toEqual({ ramp: "parquet", shade: 1 });
    expect(materialAt(frame, 5, 10)?.shade).toBeGreaterThanOrEqual(2);
    expect(materialAt(frame, 19, 10)).toEqual({ ramp: "parquet", shade: 1 });
    expect(materialAt(frame, 19, 11)).toEqual({ ramp: "parquet", shade: 1 });
    expect(materialAt(frame, 18, 11)?.shade).toBeGreaterThanOrEqual(2);
  });

  it("varies the tone from plank to plank", () => {
    const frame = floor();
    const faces = new Set<number>();
    for (let y = 8; y < 40; y += 4) {
      faces.add(materialAt(frame, 2, y)?.shade ?? -1);
    }
    expect(faces).toEqual(new Set([2, 3]));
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
    expect(materialAt(frame, 2, 90)).toEqual({ ramp: "ink", shade: 2 });
    expect(materialAt(frame, 14, 14)).toEqual({ ramp: "ink", shade: 2 });
    expect(rampAt(frame, 305, 14)).toBe("ink");
    expect(rampAt(frame, 10, 100)).toBe("wood");
    expect(rampAt(frame, 309, 100)).toBe("wood");
    expect(rampAt(frame, 80, 10)).toBe("wood");
    expect(rampAt(frame, 80, 168)).toBe("wood");
    expect(rampAt(frame, 80, 175)).toBe("ink");
  });

  it("stacks plaster, wainscot and floor on the back wall", () => {
    const frame = gallery();
    expect(materialAt(frame, 80, 20)).toEqual({ ramp: "plaster", shade: 2 });
    expect(rampAt(frame, 80, 36)).toBe("wood");
    expect(rampAt(frame, 80, 60)).toBe("parquet");
  });

  it("runs the side walls diagonally down the left and right edges", () => {
    const frame = gallery();
    expect(rampAt(frame, 16, 40)).toBe("plaster");
    expect(rampAt(frame, 16, 50)).toBe("wood");
    expect(rampAt(frame, 16, 65)).toBe("parquet");
    expect(rampAt(frame, 303, 40)).toBe("plaster");
    expect(rampAt(frame, 303, 50)).toBe("wood");
  });

  it("glazes each window with glowing panes", () => {
    const frame = gallery();
    for (const centre of GALLERY.windows.centres) {
      expect(rampAt(frame, centre - 4, 15)).toBe("glow");
      expect(rampAt(frame, centre + 4, 21)).toBe("glow");
    }
  });

  it("opens an archway onto a parquet corridor at the top and a corridor out at the bottom", () => {
    const frame = gallery();
    expect(rampAt(frame, 160, 30)).toBe("parquet");
    expect(rampAt(frame, 160, 3)).toBe("wood");
    expect(rampAt(frame, 140, 35)).toBe("wood");
    expect(rampAt(frame, 130, 4)).toBe("ink");
    expect(rampAt(frame, 160, 178)).toBe("parquet");
    expect(rampAt(frame, 141, 178)).toBe("wood");
    expect(rampAt(frame, 178, 178)).toBe("wood");
    expect(rampAt(frame, 190, 178)).toBe("ink");
  });
});
