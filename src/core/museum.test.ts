import { describe, expect, it } from "vitest";
import { loadMuseum } from "./museum";

const wall = { x: 0, y: 0, width: 640, height: 100 };
const north = { name: "north", x: 300, y: 40, width: 40, height: 60 };
const alcove = { name: "alcove", x: 100, y: 40, width: 40, height: 60 };
const buried = { name: "buried", x: 500, y: 40, width: 40, height: 50 };
const plinth = { name: "plinth", x: 200, y: 150, width: 20, height: 20 };

function layer(name: string, ...objects: object[]) {
  return { type: "objectgroup", name, objects };
}

const gallery = {
  type: "map",
  layers: [
    layer("collision", wall),
    layer("doors", north, alcove, buried),
    layer("displays", plinth),
    layer("plaques"),
  ],
};
const layouts = { gallery };

function room(id: string, doors: Record<string, unknown> = {}) {
  return { id, layout: "gallery", doors };
}

const toHall = { room: "hall", name: "north" };
const toAnnex = { room: "annex", name: "alcove" };
const hall = room("hall", { north: toAnnex });
const annex = room("annex", { alcove: toHall });

function errorsOf(...rooms: unknown[]) {
  const result = loadMuseum(rooms, layouts);
  return result.ok ? [] : result.errors;
}

describe("loadMuseum", () => {
  it("builds several Rooms from one Room Layout, each with its own id and doors", () => {
    const result = loadMuseum([hall, annex], layouts);
    if (!result.ok) throw Error(result.errors.join("\n"));
    const area = { x: 300, y: 40, width: 40, height: 60 };
    const alcoveArea = { ...area, x: 100 };
    expect(result.rooms.map(({ id, layout }) => [id, layout])).toEqual([
      ["hall", "gallery"],
      ["annex", "gallery"],
    ]);
    expect(result.rooms.map(({ doors }) => doors.slice(0, 2))).toEqual([
      [
        { name: "north", area, to: { room: "annex", name: "alcove" } },
        { name: "alcove", area: alcoveArea, to: null },
      ],
      [
        { name: "north", area, to: null },
        { name: "alcove", area: alcoveArea, to: { room: "hall", name: "north" } },
      ],
    ]);
    expect(result.rooms.map(({ displays }) => displays.map(({ name }) => name))).toEqual([
      ["plinth"],
      ["plinth"],
    ]);
  });

  it("accepts a lone Room whose doors lead nowhere yet", () => {
    expect(errorsOf({ id: "hall", layout: "gallery" })).toEqual([]);
  });

  it("accepts a door closed only by its own barrier", () => {
    const sign = {
      ...{ name: "sign", x: 280, y: 0, width: 80, height: 120 },
      properties: [{ name: "door", type: "string", value: "north" }],
    };
    const [, ...others] = gallery.layers;
    const roped = { ...gallery, layers: [layer("collision", wall, sign), ...others] };
    expect(loadMuseum([hall, annex], { gallery: roped }).ok).toBe(true);
  });

  it("rejects a door shut in by the barrier of another door", () => {
    const sign = {
      ...{ name: "sign", x: 80, y: 0, width: 280, height: 120 },
      properties: [{ name: "door", type: "string", value: "north" }],
    };
    const [, ...others] = gallery.layers;
    const roped = { ...gallery, layers: [layer("collision", wall, sign), ...others] };
    const result = loadMuseum([hall, annex], { gallery: roped });
    expect(result.ok ? [] : result.errors).toEqual([
      'Door "alcove" of Room "annex" cannot be walked into: no side of it meets open floor',
    ]);
  });

  it.each([null, {}, []])("rejects %j, which lists no Rooms", (input) => {
    expect(loadMuseum(input, layouts)).toEqual({
      ok: false,
      errors: ["Rooms must be a list with at least one Room"],
    });
  });

  it("names the Room Layout that is malformed", () => {
    expect(loadMuseum([hall], { gallery: {} })).toEqual({
      ok: false,
      errors: ["gallery: Room Layout must be a Tiled map with a list of layers"],
    });
  });

  it.each<[string, unknown[], string]>([
    ["an entry that is not a Room", ["hall"], "Room #1 must be an object"],
    [
      "an id that cannot be an address",
      [{ ...hall, id: "The Hall" }],
      "Room #1 id must use lowercase letters, digits and hyphens",
    ],
    ["a repeated id", [room("hall"), room("hall")], 'Room "hall" id is used by more than one Room'],
    [
      "an unknown Room Layout",
      [{ id: "hall", layout: "lobby" }],
      'Room "hall" uses Room Layout "lobby", but there is no such Room Layout. Room Layouts found: gallery',
    ],
    [
      "a misspelt field",
      [{ id: "hall", layout: "gallery", door: {} }],
      'Room "hall" has an unsupported field: door',
    ],
    [
      "doors that are not named",
      [{ id: "hall", layout: "gallery", doors: [] }],
      'Room "hall" doors must be an object keyed by door name',
    ],
    [
      "a door its Room Layout does not have",
      [room("hall", { south: toAnnex }), annex],
      'Room "hall" has no door "south" in its Room Layout "gallery"',
    ],
    [
      "a door without a full address",
      [room("hall", { north: "annex" }), annex],
      'Door "north" of Room "hall" must lead to the room and name of another door',
    ],
    [
      "a door to an unknown Room",
      [room("hall", { north: { room: "attic", name: "north" } })],
      'Door "north" of Room "hall" leads to Room "attic", but there is no such Room',
    ],
    [
      "a door to an unknown door",
      [room("hall", { north: { room: "annex", name: "south" } }), room("annex")],
      'Door "north" of Room "hall" leads to door "south" of Room "annex", but there is no such door',
    ],
    [
      "a door into its own Room",
      [room("hall", { north: { room: "hall", name: "alcove" }, alcove: toHall })],
      'Door "north" of Room "hall" leads into its own Room',
    ],
    [
      "a door with no way back",
      [hall, room("annex")],
      'Door "north" of Room "hall" leads to door "alcove" of Room "annex", which does not lead back',
    ],
    [
      "a door shut in by walls",
      [
        room("hall", { buried: { room: "annex", name: "north" } }),
        room("annex", { north: { room: "hall", name: "buried" } }),
      ],
      'Door "buried" of Room "hall" cannot be walked into: no side of it meets open floor',
    ],
    [
      "a Room no door leads to",
      [hall, annex, room("attic")],
      'Room "attic" cannot be reached from Room "hall", where the Visitor starts',
    ],
  ])("rejects %s", (_, rooms, error) => {
    expect(errorsOf(...rooms)).toContain(error);
  });
});
