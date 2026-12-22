import { expect, it } from "vitest";
import type { Point } from "./core/geometry";
import type { Heading } from "./core/stride";
import { type Avatar, walk } from "./core/walk";
import { mainGallery } from "./main-gallery";

function walkUntilBlocked(from: Point, command: Heading) {
  if (!mainGallery.ok) throw Error(mainGallery.errors.join("\n"));
  let avatar: Avatar = { position: from, heading: "down" };
  for (let i = 0; i < 400; i++) avatar = walk(avatar, mainGallery.room, new Set([command]), 0.05);
  return avatar.position;
}

it("names a Display for each pedestal in the main gallery", () => {
  if (!mainGallery.ok) throw Error(mainGallery.errors.join("\n"));
  expect(mainGallery.room.id).toBe("main-gallery");
  expect(mainGallery.room.displays.map(({ name }) => name)).toEqual([
    "west-pedestal",
    "east-pedestal",
  ]);
});

it.each<[string, Point, Heading, Point]>([
  ["the closed arch", { x: 320, y: 318 }, "up", { x: 320, y: 172 }],
  ["the front of the Room", { x: 320, y: 318 }, "down", { x: 320, y: 328 }],
  ["the bench", { x: 320, y: 318 }, "left", { x: 195, y: 318 }],
  ["the desk", { x: 320, y: 318 }, "right", { x: 485, y: 318 }],
  ["the west rope from the side", { x: 320, y: 200 }, "left", { x: 150, y: 200 }],
  ["the east rope from the side", { x: 320, y: 200 }, "right", { x: 490, y: 200 }],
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
