import { describe, expect, it } from "vitest";
import type { Room } from "./room";
import type { Heading } from "./stride";
import { type Avatar, walk } from "./walk";

const crate = { x: 100, y: 100, width: 40, height: 20 };
const study: Room = { id: "study", collision: [crate], doors: [], displays: [], plaques: [] };

function standing(x: number, y: number): Avatar {
  return { position: { x, y }, heading: "down" };
}

function hold(avatar: Avatar, commands: Heading[], steps: number, seconds = 0.05) {
  for (let i = 0; i < steps; i++) avatar = walk(avatar, study, new Set(commands), seconds);
  return avatar;
}

describe("walk", () => {
  it.each<[Heading, number, number]>([
    ["right", 370, 300],
    ["left", 230, 300],
    ["down", 300, 337.8],
    ["up", 300, 262.2],
  ])("covers a second of walking %s, foreshortened in depth", (command, x, y) => {
    const avatar = hold(standing(300, 300), [command], 20);
    expect(avatar.position.x).toBeCloseTo(x);
    expect(avatar.position.y).toBeCloseTo(y);
    expect(avatar.heading).toBe(command);
  });

  it("walks diagonals no faster than straight lines and faces sideways", () => {
    const avatar = hold(standing(300, 300), ["left", "up"], 20);
    expect(avatar.position.x).toBeCloseTo(250.503);
    expect(avatar.position.y).toBeCloseTo(273.271);
    expect(avatar.heading).toBe("left");
  });

  it("stands still, keeping its heading, without commands or with opposite ones", () => {
    const avatar: Avatar = { position: { x: 300, y: 300 }, heading: "left" };
    expect(hold(avatar, [], 5)).toEqual(avatar);
    expect(hold(avatar, ["left", "right", "up", "down"], 5)).toEqual(avatar);
  });

  it.each<[Heading, number, number, number, number]>([
    ["right", 90, 110, 100, 110],
    ["left", 150, 110, 140, 110],
    ["down", 120, 95, 120, 100],
    ["up", 120, 125, 120, 120],
  ])("stops flush against an obstacle when walking %s", (command, x, y, stopX, stopY) => {
    expect(hold(standing(x, y), [command], 40).position).toEqual({ x: stopX, y: stopY });
  });

  it("slides along an obstacle on a diagonal and faces the way it slides", () => {
    const avatar = hold(standing(100, 119), ["right", "up"], 5);
    expect(avatar.position.x).toBe(100);
    expect(avatar.position.y).toBeCloseTo(112.318);
    expect(avatar.heading).toBe("up");
  });

  it("walks along the edge of an obstacle without catching on it", () => {
    expect(hold(standing(90, 100), ["right"], 20).position).toEqual({
      x: expect.closeTo(160),
      y: 100,
    });
  });

  it("treats a long frame as a twentieth of a second and never crosses an obstacle", () => {
    expect(hold(standing(300, 300), ["right"], 1, 10).position.x).toBeCloseTo(303.5);
    expect(hold(standing(99, 110), ["right"], 1, 10).position.x).toBe(100);
  });

  it("never crosses an obstacle thinner than one step", () => {
    const rope = { x: 100, y: 0, width: 1, height: 200 };
    const roped: Room = { ...study, collision: [rope] };
    expect(walk(standing(99, 50), roped, new Set(["right"]), 0.05).position.x).toBe(100);
    expect(walk(standing(102, 50), roped, new Set(["left"]), 0.05).position.x).toBe(101);
  });

  it.each([0, -1, NaN, Infinity])("stands still for a time step of %d", (seconds) => {
    expect(hold(standing(300, 300), ["right"], 1, seconds)).toEqual(standing(300, 300));
  });
});
