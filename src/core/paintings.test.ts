import { describe, expect, it } from "vitest";
import {
  lessonSprite,
  lifePainting,
  lifeRows,
  lifeWorld,
  nextGeneration,
  POTION,
  tutorPainting,
} from "./paintings";
import { createFrame, drawShapes, materialAt } from "./raster";

function step(rows: string[]): string[] {
  return lifeRows(nextGeneration(lifeWorld(rows)));
}

describe("Life with lineages", () => {
  it("turns a blinker and gives each newborn the lineage most of its parents share", () => {
    expect(step([".....", ".....", ".ttr.", ".....", "....."])).toEqual([
      ".....",
      "..t..",
      "..t..",
      "..t..",
      ".....",
    ]);
  });

  it("keeps a block of mixed lineages as it is", () => {
    const block = ["....", ".tr.", ".gt.", "...."];
    expect(step(block)).toEqual(block);
  });

  it("wraps neighbours around the edges of the World", () => {
    expect(step([".....", "t....", "t....", "t....", "....."])).toEqual([
      ".....",
      ".....",
      "tt..t",
      ".....",
      ".....",
    ]);
  });

  it("lets a lone cell die", () => {
    expect(step(["...", ".r.", "..."])).toEqual(["...", "...", "..."]);
  });
});

describe("Life painting", () => {
  it("draws the same World every time so the Room never flickers between loads", () => {
    expect(lifePainting(66, 28)).toEqual(lifePainting(66, 28));
  });

  it("fills its whole canvas", () => {
    const frame = createFrame(66, 28);
    drawShapes(frame, lifePainting(66, 28));
    expect(materialAt(frame, 0, 0)).toBeDefined();
    expect(materialAt(frame, 65, 27)).toBeDefined();
  });
});

describe("lesson sprite", () => {
  it("draws the finished columns and the outline, and only Guide dots elsewhere", () => {
    const frame = createFrame(12, 12);
    drawShapes(frame, lessonSprite(1, 6));
    expect(POTION[7]).toBe(".olhhlbbbso.");
    expect(materialAt(frame, 3, 7)).toEqual({ ramp: "rose", shade: 8 });
    expect(materialAt(frame, 2, 7)).toEqual({ ramp: "rose", shade: 6 });
    expect(materialAt(frame, 7, 7)).toEqual({ ramp: "rose", shade: 0 });
    expect(materialAt(frame, 10, 7)).toEqual({ ramp: "ink", shade: 0 });
    expect(materialAt(frame, 0, 7)).toBeUndefined();
  });

  it("shows a Guide as one dot in the middle of each scaled pixel", () => {
    const frame = createFrame(24, 24);
    drawShapes(frame, lessonSprite(2, 0));
    expect(materialAt(frame, 10, 12)).toBeUndefined();
    expect(materialAt(frame, 11, 13)).toEqual({ ramp: "rose", shade: 0 });
  });
});

describe("tutor painting", () => {
  const frame = createFrame(60, 40);
  drawShapes(frame, tutorPainting(40, 26));

  it("stays inside its canvas", () => {
    for (let y = 0; y < 40; y += 1) {
      for (let x = 0; x < 60; x += 1) {
        if (x >= 40 || y >= 26) {
          expect(materialAt(frame, x, y)).toBeUndefined();
        }
      }
    }
  });

  it("shows the half-drawn lesson at twice size on a white canvas", () => {
    expect(materialAt(frame, 8, 15)).toEqual({ ramp: "rose", shade: 8 });
    expect(materialAt(frame, 7, 16)).toEqual({ ramp: "rose", shade: 6 });
    expect(materialAt(frame, 19, 18)).toEqual({ ramp: "rose", shade: 0 });
    expect(materialAt(frame, 18, 17)).toEqual({ ramp: "marble", shade: 5 });
  });

  it("lists the lesson's palette and a half-filled progress bar beside it", () => {
    expect(materialAt(frame, 30, 10)).toEqual({ ramp: "rose", shade: 4 });
    expect(materialAt(frame, 29, 23)).toEqual({ ramp: "teal", shade: 7 });
    expect(materialAt(frame, 38, 24)).toEqual({ ramp: "cloth", shade: 3 });
  });
});
