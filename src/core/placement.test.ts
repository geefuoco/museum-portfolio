import { describe, expect, it } from "vitest";
import type { Exhibit } from "./exhibit";
import { clearEmptyDisplays, resolveDisplays } from "./placement";
import type { Room } from "./room";

const wallFrame = { x: 10, y: 0, width: 20, height: 15 };
const plinth = { x: 60, y: 30, width: 12, height: 18 };

function room(id: string): Room {
  return {
    id,
    collision: [],
    doors: [],
    displays: [
      { name: "wall-frame", area: wallFrame },
      { name: "plinth", area: plinth },
    ],
    plaques: [],
  };
}

function exhibit(id: string, room: string, name: string): Exhibit {
  return {
    id,
    title: "Pixel Tracker",
    tagline: "Habits as pixel-art quests.",
    description: "A habit tracker that turns daily goals into a pixel-art adventure.",
    tech: ["TypeScript"],
    links: { repo: "https://github.com/example/pixel-tracker" },
    media: { screenshot: "exhibits/pixel-tracker/screenshot.png" },
    painting: "exhibits/pixel-tracker/painting.png",
    display: { room, name },
  };
}

describe("resolveDisplays", () => {
  it("puts each Exhibit on the Display it names and reports the others as empty", () => {
    const tracker = exhibit("pixel-tracker", "study", "plinth");
    const board = exhibit("sound-board", "attic", "wall-frame");
    expect(resolveDisplays([board, tracker], [room("study"), room("attic")])).toEqual({
      ok: true,
      displays: [
        { room: "study", name: "wall-frame", area: wallFrame, exhibit: null },
        { room: "study", name: "plinth", area: plinth, exhibit: tracker },
        { room: "attic", name: "wall-frame", area: wallFrame, exhibit: board },
        { room: "attic", name: "plinth", area: plinth, exhibit: null },
      ],
    });
  });

  it("rejects an Exhibit that names a Room that does not exist", () => {
    expect(
      resolveDisplays([exhibit("pixel-tracker", "cellar", "plinth")], [room("study")]),
    ).toEqual({
      ok: false,
      errors: [
        'Exhibit "pixel-tracker" names Display "plinth" in Room "cellar", but there is no such Room',
      ],
    });
  });

  it("rejects an Exhibit that names a Display that does not exist in its Room", () => {
    expect(resolveDisplays([exhibit("pixel-tracker", "study", "alcove")], [room("study")])).toEqual(
      {
        ok: false,
        errors: [
          'Exhibit "pixel-tracker" names Display "alcove" in Room "study", but that Room has no such Display',
        ],
      },
    );
  });

  it("rejects a Display claimed by more than one Exhibit, alongside every other mistake", () => {
    expect(
      resolveDisplays(
        [
          exhibit("pixel-tracker", "study", "plinth"),
          exhibit("lost", "cellar", "plinth"),
          exhibit("sound-board", "study", "plinth"),
        ],
        [room("study")],
      ),
    ).toEqual({
      ok: false,
      errors: [
        'Exhibit "lost" names Display "plinth" in Room "cellar", but there is no such Room',
        'Display "plinth" in Room "study" is claimed by more than one Exhibit: "pixel-tracker", "sound-board"',
      ],
    });
  });
});

it("clears only the obstacles that belong to an empty Display", () => {
  const wall = { x: 0, y: 0, width: 100, height: 5 };
  const frameRope = { x: 8, y: 0, width: 24, height: 20, display: "wall-frame" };
  const plinthRope = { x: 55, y: 25, width: 22, height: 28, display: "plinth" };
  const study = { ...room("study"), collision: [wall, frameRope, plinthRope] };
  const placed = resolveDisplays([exhibit("pixel-tracker", "study", "plinth")], [study]);
  if (!placed.ok) throw Error(placed.errors.join("\n"));
  expect(clearEmptyDisplays(study, placed.displays).collision).toEqual([wall, plinthRope]);
});
