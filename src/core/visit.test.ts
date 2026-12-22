import { describe, expect, it } from "vitest";
import type { Rect } from "./geometry";
import type { Door, MuseumRoom } from "./museum";
import type { Heading } from "./stride";
import { doorstep, takeStep, type Visit } from "./visit";

const backWall = { x: 0, y: 0, width: 640, height: 100 };
const westWall = { x: 0, y: 0, width: 40, height: 360 };
const frontWall = { x: 0, y: 320, width: 640, height: 40 };
const collision = [backWall, westWall, frontWall];
const backDoor = { x: 300, y: 40, width: 40, height: 60 };
const westDoor = { x: 10, y: 200, width: 30, height: 40 };
const frontDoor = { x: 300, y: 320, width: 40, height: 40 };

function room(id: string, ...doors: Door[]): MuseumRoom {
  return { id, layout: "gallery", collision, doors, displays: [], plaques: [] };
}

function door(name: string, area: Rect, to: Door["to"]): Door {
  return { name, area, to };
}

const hall = room(
  "hall",
  door("back", backDoor, { room: "annex", name: "back" }),
  door("west", westDoor, { room: "cellar", name: "front" }),
  door("front", frontDoor, null),
);
const annex = room("annex", door("back", backDoor, { room: "hall", name: "back" }));
const cellar = room("cellar", door("front", frontDoor, { room: "hall", name: "west" }));
const rooms = [hall, annex, cellar];

function standing(x: number, y: number, at = hall): Visit {
  return { room: at, avatar: { position: { x, y }, heading: "down" }, barred: new Set() };
}

function hold(visit: Visit, commands: Heading[], steps: number) {
  for (let i = 0; i < steps; i++) visit = takeStep(visit, rooms, new Set(commands), 0.05);
  return visit;
}

function where({ room, avatar }: Visit) {
  return { room: room.id, ...avatar };
}

describe("takeStep", () => {
  it("walks within the Room as usual", () => {
    expect(where(hold(standing(50, 280), ["down"], 100))).toEqual({
      room: "hall",
      position: { x: 50, y: 320 },
      heading: "down",
    });
  });

  it("moves the Avatar just inside the matching door, facing into the Room", () => {
    expect(where(hold(standing(310, 101), ["up"], 1))).toEqual({
      room: "annex",
      position: { x: 320, y: 108 },
      heading: "down",
    });
  });

  it("comes in through a door on another side of the next Room", () => {
    expect(where(hold(standing(41, 220), ["left"], 1))).toEqual({
      room: "cellar",
      position: { x: 320, y: 312 },
      heading: "up",
    });
  });

  it("does not bounce back while the Visitor keeps holding the key", () => {
    expect(where(hold(standing(310, 101), ["up"], 100))).toEqual({
      room: "annex",
      position: { x: 320, y: 108 },
      heading: "down",
    });
  });

  it("goes back through the door once the key is released and pressed again", () => {
    const arrived = hold(standing(310, 101), ["up"], 10);
    const back = hold(hold(arrived, [], 1), ["up"], 20);
    expect(where(back)).toEqual({
      room: "hall",
      position: { x: 320, y: 108 },
      heading: "down",
    });
  });

  it("keeps heeding the other keys while the way back is held", () => {
    const arrived = hold(standing(310, 101), ["up"], 1);
    const { room, avatar } = hold(arrived, ["up", "left"], 200);
    expect(room.id).toBe("annex");
    expect(avatar).toEqual({ position: { x: 40, y: 108 }, heading: "left" });
  });

  it("walks past a door without going in", () => {
    const { room, avatar } = hold(standing(280, 100), ["right"], 60);
    expect(room.id).toBe("hall");
    expect(avatar.position.x).toBeGreaterThan(340);
  });

  it("stops at a door that leads nowhere", () => {
    expect(where(hold(standing(320, 310), ["down"], 40))).toEqual({
      room: "hall",
      position: { x: 320, y: 320 },
      heading: "down",
    });
  });
});

describe("doorstep", () => {
  it.each<[string, Rect, object]>([
    ["the back wall", backDoor, { position: { x: 320, y: 108 }, heading: "down" }],
    ["the west wall", westDoor, { position: { x: 48, y: 220 }, heading: "right" }],
    ["the front wall", frontDoor, { position: { x: 320, y: 312 }, heading: "up" }],
  ])("stands clear of a door in %s, facing into the Room", (_, area, avatar) => {
    expect(doorstep(area, collision)).toEqual(avatar);
  });

  it("finds none at a door the walls keep out of reach", () => {
    expect(doorstep({ ...backDoor, height: 50 }, collision)).toBeNull();
  });
});
