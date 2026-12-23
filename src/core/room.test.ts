import { describe, expect, it } from "vitest";
import { loadRoom } from "./room";

const bench = { id: 1, name: "bench", x: 10, y: 20, width: 30, height: 40, rotation: 0 };
const archway = { id: 2, name: "archway", x: 50, y: 0, width: 20, height: 10, rotation: 0 };
const plinth = { id: 3, name: "plinth", x: 80, y: 20, width: 15, height: 25, rotation: 0 };
const foundation = { id: 4, name: "cornerstone", x: 60, y: 9, width: 12, height: 6, rotation: 0 };

function objects(name: string, ...content: unknown[]) {
  return { type: "objectgroup", name, objects: content };
}

function layout(...layers: unknown[]) {
  return { type: "map", layers: [...layers, plaques] };
}

const collision = objects("collision", bench);
const doors = objects("doors", archway);
const displays = objects("displays", plinth);
const plaques = objects("plaques", foundation);

describe("loadRoom", () => {
  it("loads the collision, doors, named Displays and Plaques of a Room Layout into a Room", () => {
    const picture = { type: "imagelayer", name: "backdrop" };
    expect(loadRoom("study", layout(picture, displays, collision, doors))).toEqual({
      ok: true,
      room: {
        id: "study",
        collision: [{ x: 10, y: 20, width: 30, height: 40 }],
        doors: [{ name: "archway", area: { x: 50, y: 0, width: 20, height: 10 } }],
        displays: [{ name: "plinth", area: { x: 80, y: 20, width: 15, height: 25 } }],
        plaques: [{ name: "cornerstone", area: { x: 60, y: 9, width: 12, height: 6 } }],
      },
    });
  });

  it("ties an obstacle to the Display named by its display property", () => {
    const rope = { ...bench, properties: [{ name: "display", type: "string", value: "plinth" }] };
    const sign = { ...bench, properties: [{ name: "colour", type: "string", value: "red" }] };
    const result = loadRoom("study", layout(objects("collision", rope, sign), doors, displays));
    expect(result.ok && result.room.collision).toEqual([
      { x: 10, y: 20, width: 30, height: 40, display: "plinth" },
      { x: 10, y: 20, width: 30, height: 40 },
    ]);
  });

  it("ties an obstacle to the door it closes and the piece of furniture it stands for", () => {
    const sign = { ...bench, properties: [{ name: "door", type: "string", value: "archway" }] };
    const seat = { ...bench, properties: [{ name: "piece", type: "string", value: "bench" }] };
    const result = loadRoom("study", layout(objects("collision", sign, seat), doors, displays));
    expect(result.ok && result.room.collision).toEqual([
      { x: 10, y: 20, width: 30, height: 40, door: "archway" },
      { x: 10, y: 20, width: 30, height: 40, piece: "bench" },
    ]);
  });

  it("rejects an obstacle tied to a door that does not exist or to an unnamed piece", () => {
    const sign = { ...bench, properties: [{ name: "door", type: "string", value: "hatch" }] };
    const seat = { ...bench, properties: [{ name: "piece", type: "string", value: "" }] };
    expect(loadRoom("study", layout(objects("collision", sign, seat), doors, displays))).toEqual({
      ok: false,
      errors: [
        'Room Layout layer "collision" object #1 belongs to door "hatch", but there is no such door',
        'Room Layout layer "collision" object #2 piece must use lowercase letters, digits and hyphens',
      ],
    });
  });

  it("rejects an obstacle tied to a Display that does not exist", () => {
    const rope = { ...bench, properties: [{ name: "display", type: "string", value: "plint" }] };
    expect(loadRoom("study", layout(objects("collision", bench, rope), doors, displays))).toEqual({
      ok: false,
      errors: [
        'Room Layout layer "collision" object #2 belongs to Display "plint", but there is no such Display',
      ],
    });
  });

  it.each([null, [], "map", { type: "tileset" }, { type: "map", layers: {} }])(
    "rejects %j, which is not a Tiled map",
    (input) => {
      expect(loadRoom("study", input)).toEqual({
        ok: false,
        errors: ["Room Layout must be a Tiled map with a list of layers"],
      });
    },
  );

  it("reports every missing, repeated or misplaced layer", () => {
    expect(
      loadRoom("study", layout(collision, collision, { ...displays, offsetx: 8 }, null)),
    ).toEqual({
      ok: false,
      errors: [
        'Room Layout must have exactly one object layer named "collision", found 2',
        'Room Layout must have exactly one object layer named "doors", found 0',
        'Room Layout layer "displays" must not be offset',
      ],
    });
  });

  it("rejects an object layer without a list of objects", () => {
    const broken = { type: "objectgroup", name: "doors" };
    expect(loadRoom("study", layout(collision, broken, displays))).toEqual({
      ok: false,
      errors: ['Room Layout layer "doors" must have a list of objects'],
    });
  });

  it.each([
    ["no object", null],
    ["text for a coordinate", { ...bench, x: "10" }],
    ["no width", { ...bench, width: 0 }],
    ["a negative height", { ...bench, height: -40 }],
    ["a rotation", { ...bench, rotation: 45 }],
    ["an ellipse", { ...bench, ellipse: true }],
    ["a polygon", { ...bench, polygon: [{ x: 0, y: 0 }] }],
  ])("rejects an obstacle with %s", (_, obstacle) => {
    expect(
      loadRoom("study", layout(objects("collision", bench, obstacle), doors, displays)),
    ).toEqual({
      ok: false,
      errors: [
        'Room Layout layer "collision" object #2 must be an unrotated rectangle with a size',
      ],
    });
  });

  it("rejects doors and Displays whose names cannot be used as an address", () => {
    const unnamed = { ...archway, name: "" };
    const spaced = { ...plinth, name: "West Plinth" };
    expect(
      loadRoom("study", layout(collision, objects("doors", unnamed), objects("displays", spaced))),
    ).toEqual({
      ok: false,
      errors: [
        'Room Layout layer "doors" object #1 name must use lowercase letters, digits and hyphens',
        'Room Layout layer "displays" object #1 name must use lowercase letters, digits and hyphens',
      ],
    });
  });

  it("numbers objects by their place in the layer even after an earlier mistake", () => {
    const flat = { ...plinth, height: 0 };
    const unnamed = { ...plinth, name: "" };
    expect(loadRoom("study", layout(collision, doors, objects("displays", flat, unnamed)))).toEqual(
      {
        ok: false,
        errors: [
          'Room Layout layer "displays" object #1 must be an unrotated rectangle with a size',
          'Room Layout layer "displays" object #2 name must use lowercase letters, digits and hyphens',
        ],
      },
    );
  });

  it("loads the Founder Statue beside the Cornerstone", () => {
    const statue = { ...foundation, name: "founder-statue", x: 90 };
    const layers = [collision, doors, displays, objects("plaques", foundation, statue)];
    const result = loadRoom("study", { type: "map", layers });
    expect(result.ok && result.room.plaques.map(({ name }) => name)).toEqual([
      "cornerstone",
      "founder-statue",
    ]);
  });

  it("rejects a Plaque that is not one the Museum has", () => {
    const layers = [
      collision,
      doors,
      displays,
      objects("plaques", { ...foundation, name: "well" }),
    ];
    expect(loadRoom("study", { type: "map", layers })).toEqual({
      ok: false,
      errors: ['Room Layout layer "plaques" has no Plaque to open at "well"'],
    });
  });

  it("rejects a Room Layout that leaves its Plaques out", () => {
    const layers = [collision, doors, displays];
    expect(loadRoom("study", { type: "map", layers })).toEqual({
      ok: false,
      errors: ['Room Layout must have exactly one object layer named "plaques", found 0'],
    });
  });

  it("rejects two Displays with the same name", () => {
    expect(
      loadRoom("study", layout(collision, doors, objects("displays", plinth, plinth))),
    ).toEqual({
      ok: false,
      errors: ['Room Layout layer "displays" has more than one object named "plinth"'],
    });
  });
});
