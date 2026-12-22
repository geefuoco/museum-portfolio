import { expect, it } from "vitest";
import {
  heading,
  idleFrame,
  groundDistance,
  walkFrame,
  restFrame,
  settleStep,
  visitorPosition,
} from "./stride";

it("shows the horizontal profile on both diagonals, keeping straight walks vertical", () => {
  for (const y of [-1, 0, 1]) {
    expect(heading(1, y)).toBe("right");
    expect(heading(-1, y)).toBe("left");
  }
  expect(heading(0, -1)).toBe("up");
  expect(heading(0, 1)).toBe("down");
});

it("holds the resting pose, blinks briefly, then loops", () => {
  expect([0, 0.649, 0.65, 2.4, 2.42, 2.5, 2.55, 4.4].map(idleFrame)).toEqual([
    0, 0, 1, 6, 7, 7, 8, 0,
  ]);
});

it("advances half a cycle per projected step, including in depth", () => {
  expect(walkFrame(0)).toBe(6);
  expect(walkFrame(24)).toBe(2);
  expect(walkFrame(groundDistance(0, 12.96))).toBe(2);
  expect(walkFrame(groundDistance(-14.4, -10.368))).toBe(2);
  expect(walkFrame(48)).toBe(6);
});

it("loads the incoming foot on release and rests directly from either passing pose", () => {
  expect(Array.from({ length: 8 }, (_, i) => restFrame(i))).toEqual([1, 2, null, 5, 5, 6, null, 1]);
});

it("resumes an interrupted stop from the foot that just took the weight", () => {
  const right = settleStep(6);
  expect(walkFrame(right)).toBe(1);
  expect(walkFrame(right + groundDistance(-0.6, -0.432))).toBe(1);
  expect(walkFrame(right + 6)).toBe(2);
  const left = settleStep(36);
  expect(walkFrame(left)).toBe(5);
  expect(walkFrame(left + 6)).toBe(6);
  expect(settleStep(24)).toBe(0);
});

it("starts at passing and uses each of the eight drawings once across two steps", () => {
  expect(Array.from({ length: 9 }, (_, i) => walkFrame(i * 6))).toEqual([
    6, 7, 0, 1, 2, 3, 4, 5, 6,
  ]);
});

it("keeps fractional travel until the visitor reaches the output pixel grid", () => {
  expect(visitorPosition({ x: 320.5, y: 318.5 })).toEqual({ x: 641, y: 637 });
  expect(visitorPosition({ x: 320, y: 318 })).toEqual({ x: 640, y: 636 });
});

it("never takes a backward pixel during a diagonal walk away from the camera", () => {
  for (const sign of [-1, 1]) {
    let previous = { x: 640, y: 636 };
    for (let i = 1; i <= 120; i++) {
      const distance = i * 0.93;
      const feet = {
        x: 320 + (sign * distance) / Math.SQRT2,
        y: 318 - (distance * 0.54) / Math.SQRT2,
      };
      const next = visitorPosition(feet);
      expect(sign * (next.x - previous.x)).toBeGreaterThanOrEqual(0);
      expect(next.y).toBeLessThanOrEqual(previous.y);
      previous = next;
    }
  }
});
