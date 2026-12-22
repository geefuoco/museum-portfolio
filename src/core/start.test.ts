import { expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import type { Rect } from "./geometry";
import { displayWithinReach } from "./interaction";
import type { ResolvedDisplay } from "./placement";
import type { Room } from "./room";
import { startAt } from "./start";

const entrance = { position: { x: 320, y: 318 }, heading: "down" };

function exhibit(id: string, name: string): Exhibit {
  return {
    id,
    title: id,
    tagline: "A tagline.",
    description: "A description.",
    tech: ["TypeScript"],
    links: { repo: "https://github.com/example/repo" },
    media: { screenshot: "exhibits/screenshot.png" },
    painting: "exhibits/painting.png",
    display: { room: "study", name },
  };
}

const tracker = exhibit("pixel-tracker", "plinth");
const garden = exhibit("garden", "frame");
const plinth: ResolvedDisplay = {
  room: "study",
  name: "plinth",
  area: { x: 100, y: 100, width: 40, height: 50 },
  exhibit: tracker,
};
const frame: ResolvedDisplay = {
  room: "study",
  name: "frame",
  area: { x: 400, y: 20, width: 40, height: 30 },
  exhibit: garden,
};
const displays = [plinth, frame];

function study(...collision: Rect[]): Room {
  return { id: "study", collision, doors: [], displays };
}

const wall = { x: 0, y: 0, width: 640, height: 60 };
const ropes = { x: 90, y: 90, width: 60, height: 70 };

it.each([
  ["/exhibit/pixel-tracker/", tracker, { x: 120, y: 160 }],
  ["/museum-portfolio/exhibit/pixel-tracker/", tracker, { x: 120, y: 160 }],
  ["/museum-portfolio/exhibit/pixel-tracker/index.html", tracker, { x: 120, y: 160 }],
  ["/museum-portfolio/exhibit/garden/", garden, { x: 420, y: 60 }],
])("starts %s in front of its Exhibit's Display, facing it", (path, found, position) => {
  expect(startAt(path, study(wall, ropes), displays)).toEqual({
    avatar: { position, heading: "up" },
    exhibit: found,
  });
});

it.each([
  "/museum-portfolio/museum/",
  "/museum-portfolio/exhibit/unknown/",
  "/museum-portfolio/exhibit/",
  "/pixel-tracker/",
])("starts %s at the entrance", (path) => {
  expect(startAt(path, study(wall, ropes), displays)).toEqual({ avatar: entrance, exhibit: null });
});

it("stands beside a Display whose front is blocked, facing it", () => {
  const crate = { x: 60, y: 90, width: 90, height: 200 };
  const { avatar } = startAt("/exhibit/pixel-tracker/", study(crate), displays);
  expect(avatar).toEqual({ position: { x: 150, y: 150 }, heading: "left" });
});

it("stands where its own Display is the nearest one", () => {
  const neighbour = { ...frame, area: { x: 100, y: 160, width: 40, height: 20 } };
  const { avatar } = startAt("/exhibit/pixel-tracker/", study(ropes), [neighbour, plinth]);
  expect(displayWithinReach(avatar.position, [neighbour, plinth])).toBe(plinth);
});

it("opens the Exhibit from the entrance when nowhere near its Display can be walked", () => {
  const rubble = { x: 0, y: 0, width: 300, height: 300 };
  expect(startAt("/exhibit/pixel-tracker/", study(rubble), displays)).toEqual({
    avatar: entrance,
    exhibit: tracker,
  });
});
