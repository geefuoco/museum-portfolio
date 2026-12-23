import { expect, it } from "vitest";
import rooms from "../data/rooms.json";
import { clearOpenDoors } from "./core/construction";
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
  ["the front of the Room", { x: 320, y: 318 }, "down", { x: 320, y: 328 }],
  ["the wall between the west ropes and the arch", { x: 200, y: 240 }, "up", { x: 200, y: 158 }],
  ["the wall between the arch and the statue", { x: 392, y: 240 }, "up", { x: 392, y: 158 }],
  ["the wall beside the east ropes", { x: 480, y: 240 }, "up", { x: 480, y: 158 }],
  ["the sign in front of the arch", { x: 320, y: 318 }, "up", { x: 320, y: 171 }],
  ["the sign from the left", { x: 200, y: 160 }, "right", { x: 260, y: 160 }],
  ["the sign from the right", { x: 480, y: 160 }, "left", { x: 380, y: 160 }],
  ["the west ropes from the side", { x: 200, y: 200 }, "left", { x: 142, y: 200 }],
  ["the west ropes from the front", { x: 85, y: 240 }, "up", { x: 85, y: 214 }],
  ["the east ropes from the side", { x: 480, y: 200 }, "right", { x: 498, y: 200 }],
  ["the east ropes from the front", { x: 555, y: 240 }, "up", { x: 555, y: 214 }],
  ["the Founder Statue from the left", { x: 320, y: 206 }, "right", { x: 404, y: 206 }],
  ["the Founder Statue from the right", { x: 480, y: 206 }, "left", { x: 456, y: 206 }],
  ["the Founder Statue from the front", { x: 430, y: 240 }, "up", { x: 430, y: 212 }],
  ["the Founder Statue from behind", { x: 430, y: 170 }, "down", { x: 430, y: 200 }],
  ["the fern from behind", { x: 60, y: 240 }, "down", { x: 60, y: 297 }],
  ["the bench from behind", { x: 130, y: 240 }, "down", { x: 130, y: 293 }],
  ["the bench from the side", { x: 320, y: 318 }, "left", { x: 190, y: 318 }],
  ["the chair from behind", { x: 540, y: 240 }, "down", { x: 540, y: 288 }],
  ["the desk from behind", { x: 590, y: 240 }, "down", { x: 590, y: 288 }],
  ["the desk from the side", { x: 320, y: 318 }, "right", { x: 496, y: 318 }],
  ["the west edge of the Room", { x: 320, y: 230 }, "left", { x: 16, y: 230 }],
  ["the east edge of the Room", { x: 320, y: 230 }, "right", { x: 624, y: 230 }],
])("stops the Avatar at %s", (_, from, command, stop) => {
  expect(walkUntilBlocked(from, command)).toEqual(stop);
});

it("lets the Avatar pass behind the Founder Statue", () => {
  const passed = walkUntilBlocked({ x: 392, y: 180 }, "right");
  expect(passed).toEqual({ x: 498, y: 180 });
});

it("keeps the Cornerstone within reach of the back wall and away from the way to the Displays", () => {
  const room = loadedRoom();
  const standing = walkUntilBlocked({ x: 205, y: 240 }, "up");
  expect(standing).toEqual({ x: 205, y: 158 });
  expect(targetWithinReach(standing, [], room.plaques)?.name).toBe("cornerstone");
  for (const passing of [
    { x: 296, y: 172 },
    { x: 205, y: 200 },
    { x: 150, y: 200 },
  ])
    expect(targetWithinReach(passing, [], room.plaques)).toBeNull();
});

it("puts the Founder Statue within reach from every side", () => {
  const { plaques } = loadedRoom();
  for (const beside of [
    { x: 430, y: 212 },
    { x: 430, y: 200 },
    { x: 404, y: 206 },
    { x: 456, y: 206 },
  ])
    expect(targetWithinReach(beside, [], plaques)?.name).toBe("founder-statue");
  expect(targetWithinReach({ x: 320, y: 318 }, [], plaques)).toBeNull();
});

it("lets the Avatar walk to the wall where a Display is empty", () => {
  const room = loadedRoom();
  const empty = room.displays.map((display) => ({ ...display, room: room.id, exhibit: null }));
  const cleared = clearEmptyDisplays(room, empty);
  expect(walkUntilBlocked({ x: 85, y: 230 }, "up", cleared)).toEqual({ x: 85, y: 158 });
  expect(walkUntilBlocked({ x: 555, y: 230 }, "up", cleared)).toEqual({ x: 555, y: 158 });
  expect(walkUntilBlocked({ x: 320, y: 200 }, "left", cleared)).toEqual({ x: 16, y: 200 });
});

it("lets the Avatar through the arch once it leads to another Room", () => {
  const through = (room: string) => ({ "back-arch": { room, name: "back-arch" } });
  const joined = loadedRooms([
    { id: "main-gallery", layout: "main-gallery", doors: through("annex") },
    { id: "annex", layout: "main-gallery", doors: through("main-gallery") },
  ]);
  const open = joined.map((room) => clearOpenDoors(room, []));
  const start: Avatar = { position: { x: 320, y: 160 }, heading: "up" };
  const { room, avatar } = takeStep(
    { room: open[0], avatar: start, barred: new Set() },
    open,
    new Set(["up"]),
    0.05,
  );
  expect(room.id).toBe("annex");
  expect(avatar).toEqual({ position: { x: 320, y: 166 }, heading: "down" });
});
