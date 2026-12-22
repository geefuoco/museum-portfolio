import { expect, it } from "vitest";
import rooms from "../data/rooms.json";
import type { Point } from "./core/geometry";
import { targetWithinReach } from "./core/interaction";
import { loadMuseum } from "./core/museum";
import type { Heading } from "./core/stride";
import { clearEmptyDisplays } from "./core/placement";
import { takeStep } from "./core/visit";
import { type Avatar, walk } from "./core/walk";
import { roomLayouts } from "./room-layouts";

function loadedRooms(input: unknown) {
  const museum = loadMuseum(input, roomLayouts);
  if (!museum.ok) throw Error(museum.errors.join("\n"));
  return museum.rooms;
}

function loadedRoom() {
  return loadedRooms(rooms)[0];
}

function walkUntilBlocked(from: Point, command: Heading, room = loadedRoom()) {
  let avatar: Avatar = { position: from, heading: "down" };
  for (let i = 0; i < 400; i++) avatar = walk(avatar, room, new Set([command]), 0.05);
  return avatar.position;
}

it("names a Display for each pedestal in the main gallery", () => {
  const room = loadedRoom();
  expect(room.id).toBe("main-gallery");
  expect(room.displays.map(({ name }) => name)).toEqual(["west-pedestal", "east-pedestal"]);
});

it.each<[string, Point, Heading, Point]>([
  ["the closed arch", { x: 320, y: 318 }, "up", { x: 320, y: 172 }],
  ["the front of the Room", { x: 320, y: 318 }, "down", { x: 320, y: 328 }],
  ["the bench", { x: 320, y: 318 }, "left", { x: 195, y: 318 }],
  ["the desk", { x: 320, y: 318 }, "right", { x: 485, y: 318 }],
  ["the west rope from the side", { x: 320, y: 200 }, "left", { x: 150, y: 200 }],
  ["the east rope from the side", { x: 470, y: 200 }, "right", { x: 490, y: 200 }],
  ["the Founder Statue from the left", { x: 320, y: 200 }, "right", { x: 394, y: 200 }],
  ["the Founder Statue from the right", { x: 480, y: 200 }, "left", { x: 466, y: 200 }],
  ["the Founder Statue from the front", { x: 430, y: 240 }, "up", { x: 430, y: 212 }],
  ["the wall beside the Founder Statue", { x: 394, y: 240 }, "up", { x: 394, y: 172 }],
  ["the west rope from the front", { x: 85, y: 230 }, "up", { x: 85, y: 219 }],
  ["the east rope from the front", { x: 555, y: 230 }, "up", { x: 555, y: 219 }],
  ["the bench from behind", { x: 85, y: 230 }, "down", { x: 85, y: 244 }],
  ["the desk from behind", { x: 555, y: 230 }, "down", { x: 555, y: 244 }],
  ["the west wall", { x: 320, y: 230 }, "left", { x: 34, y: 230 }],
  ["the east wall", { x: 320, y: 230 }, "right", { x: 606, y: 230 }],
  ["the west rope along the wall", { x: 34, y: 230 }, "up", { x: 34, y: 219 }],
  ["the desk along the wall", { x: 606, y: 230 }, "down", { x: 606, y: 244 }],
])("stops the Avatar at %s", (_, from, command, stop) => {
  expect(walkUntilBlocked(from, command)).toEqual(stop);
});

it("keeps the Cornerstone within reach of the back wall and away from the way to the Displays", () => {
  const room = loadedRoom();
  const standing = walkUntilBlocked({ x: 205, y: 240 }, "up");
  expect(standing).toEqual({ x: 205, y: 172 });
  expect(targetWithinReach(standing, [], room.plaques)?.name).toBe("cornerstone");
  for (const passing of [
    { x: 296, y: 172 },
    { x: 205, y: 200 },
    { x: 150, y: 200 },
  ])
    expect(targetWithinReach(passing, [], room.plaques)).toBeNull();
});

it("puts the Founder Statue within reach from its front and both sides", () => {
  const { plaques } = loadedRoom();
  for (const beside of [
    { x: 430, y: 212 },
    { x: 394, y: 180 },
    { x: 466, y: 180 },
  ])
    expect(targetWithinReach(beside, [], plaques)?.name).toBe("founder-statue");
  expect(targetWithinReach({ x: 320, y: 318 }, [], plaques)).toBeNull();
});

it("lets the Avatar walk to the wall where a Display is empty", () => {
  const room = loadedRoom();
  const empty = room.displays.map((display) => ({ ...display, room: room.id, exhibit: null }));
  const cleared = clearEmptyDisplays(room, empty);
  expect(walkUntilBlocked({ x: 85, y: 230 }, "up", cleared)).toEqual({ x: 85, y: 172 });
  expect(walkUntilBlocked({ x: 555, y: 230 }, "up", cleared)).toEqual({ x: 555, y: 172 });
  expect(walkUntilBlocked({ x: 320, y: 200 }, "left", cleared)).toEqual({ x: 34, y: 200 });
});

it("lets the Avatar through the arch once it leads to another Room", () => {
  const through = (room: string) => ({ "back-arch": { room, name: "back-arch" } });
  const joined = loadedRooms([
    { id: "main-gallery", layout: "main-gallery", doors: through("annex") },
    { id: "annex", layout: "main-gallery", doors: through("main-gallery") },
  ]);
  const start: Avatar = { position: { x: 320, y: 174 }, heading: "up" };
  const { room, avatar } = takeStep(
    { room: joined[0], avatar: start, barred: new Set() },
    joined,
    new Set(["up"]),
    0.05,
  );
  expect(room.id).toBe("annex");
  expect(avatar).toEqual({ position: { x: 320, y: 180 }, heading: "down" });
});
