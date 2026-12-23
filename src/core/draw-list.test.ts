import { describe, expect, it } from "vitest";
import { drawList, type World } from "./draw-list";
import type { Exhibit } from "./exhibit";
import type { ResolvedDisplay } from "./placement";

const exhibit: Exhibit = {
  id: "pixel-tracker",
  title: "Pixel Tracker",
  tagline: "Habits as pixel-art quests.",
  description: "A habit tracker that turns daily goals into a pixel-art adventure.",
  tech: ["TypeScript"],
  links: { repo: "https://github.com/example/pixel-tracker" },
  media: { screenshot: "exhibits/pixel-tracker/screenshot.png" },
  painting: "exhibits/pixel-tracker/painting.png",
  display: { room: "study", name: "plinth" },
};

function display(name: string, x: number, shown: Exhibit | null): ResolvedDisplay {
  return { room: "study", name, area: { x, y: 100, width: 40, height: 50 }, exhibit: shown };
}

function world(changes: Partial<World> = {}): World {
  return {
    displays: [display("plinth", 40, exhibit), display("alcove", 400, exhibit)],
    plaques: [],
    collision: [],
    ropedOff: [],
    avatar: { position: { x: 320, y: 318 }, heading: "down" },
    walkFrame: null,
    seconds: 0,
    idleSeconds: 0,
    reducedMotion: false,
    ...changes,
  };
}

const kinds = (state: World) => drawList(state).map(({ kind }) => kind);

it("layers the Room, its Displays, the Avatar and the balcony from back to front", () => {
  expect(kinds(world())).toEqual([
    "room",
    "display",
    "display",
    "shadow",
    "air",
    "avatar",
    "balcony",
  ]);
});

it("ropes off a door behind the Avatar and its shadow", () => {
  const list = drawList(world({ ropedOff: ["back-arch"] }));
  expect(list[3]).toEqual({ kind: "barrier", door: "back-arch" });
  expect(list.map(({ kind }) => kind)).toEqual([
    "room",
    "display",
    "display",
    "barrier",
    "shadow",
    "air",
    "avatar",
    "balcony",
  ]);
});

it("puts the cue for a Display within reach in front of everything", () => {
  const list = drawList(world({ avatar: { position: { x: 60, y: 160 }, heading: "up" } }));
  expect(list.at(-1)).toEqual({ kind: "cue", area: { x: 40, y: 100, width: 40, height: 50 } });
});

const statue = { name: "founder-statue" as const, area: { x: 300, y: 100, width: 40, height: 90 } };
const cornerstone = {
  name: "cornerstone" as const,
  area: { x: 200, y: 130, width: 20, height: 20 },
};

it("stands the Founder Statue behind the Avatar and its shadow", () => {
  expect(kinds(world({ plaques: [statue, cornerstone] }))).toEqual([
    "room",
    "display",
    "display",
    "statue",
    "shadow",
    "air",
    "avatar",
    "balcony",
  ]);
});

describe("furniture", () => {
  const bench = { x: 80, y: 290, width: 110, height: 60, piece: "bench" };
  const wall = { x: 0, y: 0, width: 640, height: 300 };
  const drawn = (x: number, y: number) =>
    drawList(
      world({
        collision: [wall, bench],
        avatar: { position: { x, y }, heading: "up" },
        seconds: 3,
      }),
    );

  it.each([
    [130, 240],
    [130, 290],
    [200, 291],
    [200, 349],
  ])("covers an Avatar standing behind or beside it at %d, %d", (x, y) => {
    const list = drawn(x, y);
    expect(list.map(({ kind }) => kind).slice(-3)).toEqual(["avatar", "piece", "balcony"]);
    expect(list).toContainEqual({ kind: "piece", name: "bench", seconds: 3 });
  });

  it("stays behind an Avatar standing at or before its front edge", () => {
    expect(drawn(130, 350).some(({ kind }) => kind === "piece")).toBe(false);
  });
});

it("shows a cue for the Founder Statue within reach, and none for the Cornerstone", () => {
  const near = (x: number) =>
    drawList(
      world({ plaques: [statue, cornerstone], avatar: { position: { x, y: 172 }, heading: "up" } }),
    );
  expect(near(345).at(-1)).toEqual({ kind: "cue", area: statue.area });
  expect(near(210).some(({ kind }) => kind === "cue")).toBe(false);
});

it("draws nothing for an empty Display, even with the Avatar beside it", () => {
  const list = drawList(
    world({
      displays: [display("plinth", 40, null), display("alcove", 400, exhibit)],
      avatar: { position: { x: 60, y: 160 }, heading: "up" },
    }),
  );
  expect(list.filter(({ kind }) => kind === "display")).toEqual([
    { kind: "display", name: "alcove", frame: 0, seconds: 0 },
  ]);
  expect(list.some(({ kind }) => kind === "cue")).toBe(false);
});

it("moves each piece through its loop as time passes", () => {
  expect(drawList(world({ seconds: 2.5 }))[1]).toEqual({
    kind: "display",
    name: "plinth",
    frame: 3,
    seconds: 2.5,
  });
});

it("holds everything but the Avatar's walk still under reduced motion", () => {
  const avatar = { position: { x: 120, y: 218 }, heading: "left" as const };
  const pose = { ...avatar, walkFrame: 4, idleSeconds: 0 };
  expect(
    drawList(world({ avatar, walkFrame: 4, seconds: 2.5, idleSeconds: 9, reducedMotion: true })),
  ).toEqual([
    { kind: "room" },
    { kind: "display", name: "plinth", frame: 0, seconds: 0 },
    { kind: "display", name: "alcove", frame: 0, seconds: 0 },
    { kind: "shadow", pose },
    { kind: "air", seconds: 0 },
    { kind: "avatar", pose },
    { kind: "balcony", shift: { x: 0, y: 0 } },
  ]);
});

it("shifts the balcony against the Avatar's steps", () => {
  const avatar = { position: { x: 120, y: 218 }, heading: "left" as const };
  expect(drawList(world({ avatar }))).toContainEqual({ kind: "balcony", shift: { x: 18, y: 4 } });
});
