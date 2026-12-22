import { expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import { isHidden, targetAt, targetWithinReach } from "./interaction";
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

function display(name: string, x: number, occupied = true): ResolvedDisplay {
  const area = { x, y: 100, width: 40, height: 50 };
  return { room: "study", name, area, exhibit: occupied ? exhibit : null };
}

const plinth = display("plinth", 100);

it.each([
  ["in front", 120, 174],
  ["to the left", 76, 120],
  ["to the right", 164, 120],
  ["behind", 120, 76],
  ["diagonally off a corner", 154, 164],
])("reaches a Display from %s", (_, x, y) => {
  expect(targetWithinReach({ x, y }, [plinth], [])).toBe(plinth);
});

it.each([
  ["in front", 120, 175],
  ["to the side", 165, 120],
  ["off a corner", 160, 170],
])("does not reach a Display from too far %s", (_, x, y) => {
  expect(targetWithinReach({ x, y }, [plinth], [])).toBeNull();
});

it("reaches the nearest of two Displays, whatever their order", () => {
  const frame = display("frame", 160);
  expect(targetWithinReach({ x: 148, y: 120 }, [frame, plinth], [])).toBe(plinth);
  expect(targetWithinReach({ x: 152, y: 120 }, [plinth, frame], [])).toBe(frame);
});

it("passes over an empty Display, even when it is nearer", () => {
  const empty = display("frame", 160, false);
  expect(targetWithinReach({ x: 158, y: 120 }, [empty, plinth], [])).toBe(plinth);
  expect(targetWithinReach({ x: 180, y: 160 }, [empty], [])).toBeNull();
});

it("finds the occupied Display under a point", () => {
  const empty = display("frame", 160, false);
  expect(targetAt({ x: 101, y: 149 }, [empty, plinth], [])).toBe(plinth);
  expect(targetAt({ x: 99, y: 120 }, [empty, plinth], [])).toBeNull();
  expect(targetAt({ x: 120, y: 151 }, [empty, plinth], [])).toBeNull();
  expect(targetAt({ x: 180, y: 120 }, [empty, plinth], [])).toBeNull();
});

const cornerstone = {
  name: "cornerstone" as const,
  area: { x: 170, y: 100, width: 20, height: 10 },
};

it("reaches the Cornerstone from as far as a Display, and no further", () => {
  expect(targetWithinReach({ x: 180, y: 134 }, [], [cornerstone])).toBe(cornerstone);
  expect(targetWithinReach({ x: 180, y: 135 }, [], [cornerstone])).toBeNull();
});

it("prefers a Display within reach to a nearer Cornerstone", () => {
  expect(targetWithinReach({ x: 160, y: 105 }, [plinth], [cornerstone])).toBe(plinth);
  expect(targetWithinReach({ x: 165, y: 105 }, [plinth], [cornerstone])).toBe(cornerstone);
});

it("finds the Display or the Cornerstone under a point", () => {
  expect(targetAt({ x: 101, y: 149 }, [plinth], [cornerstone])).toBe(plinth);
  expect(targetAt({ x: 171, y: 109 }, [plinth], [cornerstone])).toBe(cornerstone);
  expect(targetAt({ x: 171, y: 111 }, [plinth], [cornerstone])).toBeNull();
});

const statue = { name: "founder-statue" as const, area: { x: 160, y: 100, width: 20, height: 50 } };

it("opens the nearer of a Display and the Founder Statue", () => {
  expect(targetWithinReach({ x: 148, y: 120 }, [plinth], [statue])).toBe(plinth);
  expect(targetWithinReach({ x: 152, y: 120 }, [plinth], [statue])).toBe(statue);
});

it("prefers the Founder Statue within reach to a nearer Cornerstone", () => {
  expect(targetWithinReach({ x: 192, y: 105 }, [], [cornerstone, statue])).toBe(statue);
  expect(targetAt({ x: 175, y: 105 }, [], [cornerstone, statue])).toBe(statue);
});

it("hides the Cornerstone, but neither a Display nor the Founder Statue", () => {
  expect([{ ...plinth, exhibit }, statue, cornerstone].map(isHidden)).toEqual([false, false, true]);
});

it("does not hide a Display that is named like the Cornerstone", () => {
  expect(isHidden({ ...display("cornerstone", 100), exhibit })).toBe(false);
});
