import { expect, it } from "vitest";
import { floorPoint, stepVisitor } from "./gallery";

it("keeps feet clear of both ropes and both foreground furniture groups", () => {
  for (const x of [85, 555]) {
    expect(floorPoint({ x, y: 180 })).toEqual({ x, y: 219 });
    expect(floorPoint({ x, y: 320 })).toEqual({ x, y: 244 });
  }
  expect(floorPoint({ x: 320, y: 320 })).toEqual({ x: 320, y: 320 });
});

it("routes around a rope corner and stops at the requested point", () => {
  let at = { x: 60, y: 235 };
  const goal = { x: 175, y: 180 };
  for (let i = 0; i < 100; i++) at = stepVisitor(at, goal, 4);
  expect(at).toEqual(goal);
});

it("turns at the bench rather than alternating directions along its edge", () => {
  let at = { x: 316, y: 299 };
  const goal = { x: 137, y: 238 };
  let reachedCorner = false;
  for (let i = 0; i < 160; i++) {
    const next = stepVisitor(at, goal, 2);
    expect(floorPoint(next)).toEqual(next);
    expect(next.x).toBeLessThanOrEqual(at.x);
    if (next.x === 195 && next.y === 244) reachedCorner = true;
    at = next;
  }
  expect(reachedCorner).toBe(true);
  expect(at).toEqual(goal);
});

it("follows the furniture boundary if the walk starts exactly on its edge", () => {
  expect(stepVisitor({ x: 195, y: 273 }, { x: 72, y: 244 }, 10)).toEqual({ x: 195, y: 267.6 });
});
