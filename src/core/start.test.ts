import { describe, expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import type { Rect } from "./geometry";
import { targetWithinReach } from "./interaction";
import type { ResolvedDisplay } from "./placement";
import type { MuseumRoom } from "./museum";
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

function study(...collision: Rect[]): MuseumRoom {
  return { id: "study", layout: "study", collision, doors: [], displays, plaques: [] };
}

const wall = { x: 0, y: 0, width: 640, height: 60 };
const ropes = { x: 90, y: 90, width: 60, height: 70 };

it.each([
  ["/exhibit/pixel-tracker/", tracker, { x: 120, y: 160 }],
  ["/museum-portfolio/exhibit/pixel-tracker/", tracker, { x: 120, y: 160 }],
  ["/museum-portfolio/exhibit/pixel-tracker/index.html", tracker, { x: 120, y: 160 }],
  ["/museum-portfolio/exhibit/garden/", garden, { x: 420, y: 60 }],
])("starts %s in front of its Exhibit's Display, facing it", (path, found, position) => {
  expect(startAt(path, [study(wall, ropes)], displays)).toMatchObject({
    room: { id: "study" },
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
  expect(startAt(path, [study(wall, ropes)], displays)).toMatchObject({
    room: { id: "study" },
    avatar: entrance,
    exhibit: null,
  });
});

it("stands beside a Display whose front is blocked, facing it", () => {
  const crate = { x: 60, y: 90, width: 90, height: 200 };
  const { avatar } = startAt("/exhibit/pixel-tracker/", [study(crate)], displays);
  expect(avatar).toEqual({ position: { x: 150, y: 150 }, heading: "left" });
});

it("stands where its own Display is the nearest one", () => {
  const neighbour = { ...frame, area: { x: 100, y: 160, width: 40, height: 20 } };
  const { avatar } = startAt("/exhibit/pixel-tracker/", [study(ropes)], [neighbour, plinth]);
  expect(targetWithinReach(avatar.position, [neighbour, plinth], [])).toBe(plinth);
});

it("stands where the Founder Statue is not nearer than its Display", () => {
  const statue = {
    name: "founder-statue" as const,
    area: { x: 100, y: 160, width: 40, height: 20 },
  };
  const room = { ...study(ropes), plaques: [statue] };
  const { avatar } = startAt("/exhibit/pixel-tracker/", [room], displays);
  expect(targetWithinReach(avatar.position, displays, [statue])).toBe(plinth);
});

it("opens the Exhibit from the entrance when nowhere near its Display can be walked", () => {
  const rubble = { x: 0, y: 0, width: 300, height: 300 };
  expect(startAt("/exhibit/pixel-tracker/", [study(rubble)], displays)).toMatchObject({
    room: { id: "study" },
    avatar: entrance,
    exhibit: tracker,
  });
});

describe("with two Rooms that share a Room Layout", () => {
  const hall = { ...study(wall, ropes), id: "hall" };
  const hallPlinth: ResolvedDisplay = { ...plinth, room: "hall", exhibit: garden };
  const everyDisplay = [hallPlinth, plinth];

  it("starts in the Room that holds the Exhibit, in front of its Display", () => {
    const start = startAt("/exhibit/pixel-tracker/", [hall, study(wall, ropes)], everyDisplay);
    expect(start).toMatchObject({
      room: { id: "study" },
      avatar: { position: { x: 120, y: 160 }, heading: "up" },
      exhibit: tracker,
    });
  });

  it("starts at the entrance of the first Room without an Exhibit to open", () => {
    const start = startAt("/museum/", [hall, study(wall, ropes)], everyDisplay);
    expect(start).toMatchObject({ room: { id: "hall" }, avatar: entrance, exhibit: null });
  });
});
