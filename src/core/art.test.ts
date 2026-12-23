import { expect, it } from "vitest";
import { type ArtManifest, checkArt } from "./art";
import type { MuseumRoom } from "./museum";

const manifest: ArtManifest = {
  avatar: {
    file: { href: "avatar.png" },
    width: 6,
    height: 4,
    frame: { width: 2, height: 4 },
    anchor: { x: 1, y: 3 },
    rows: ["down"],
    idleFrames: 1,
    walkFrames: 2,
  },
  layouts: {
    hall: {
      image: { file: { href: "hall.png" }, width: 16, height: 9 },
      floorShade: { file: { href: "floor.png" }, width: 16, height: 2 },
      balcony: { file: { href: "balcony.png" }, width: 16, height: 9 },
      pedestals: {
        plinth: {
          image: { file: { href: "plinth.png" }, width: 16, height: 9 },
          shade: { file: { href: "plinth-shade.png" }, width: 16, height: 2 },
          centre: 8,
          glints: [],
        },
      },
      founderStatue: {
        image: { file: { href: "statue.png" }, width: 16, height: 9 },
        shade: { file: { href: "statue-shade.png" }, width: 16, height: 2 },
      },
      pieces: {
        bench: { file: { href: "bench.png" }, width: 16, height: 9 },
      },
      barriers: {
        gate: { file: { href: "gate.png" }, width: 16, height: 9 },
      },
    },
  },
};

const files: Record<string, Uint8Array> = {
  "avatar.png": png(6, 4),
  "hall.png": png(16, 9),
  "floor.png": png(16, 2),
  "balcony.png": png(16, 9),
  "plinth.png": png(16, 9),
  "plinth-shade.png": png(16, 2),
  "statue.png": png(16, 9),
  "statue-shade.png": png(16, 2),
  "gate.png": png(16, 9),
  "bench.png": png(16, 9),
};

function png(width: number, height: number) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const header = [0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52];
  return Uint8Array.from([...signature, ...header, 0, 0, 0, width, 0, 0, 0, height]);
}

function room(layout: string, ...displays: string[]): MuseumRoom {
  const area = { x: 0, y: 0, width: 1, height: 1 };
  const named = displays.map((name) => ({ name, area }));
  return { id: `${layout}-room`, layout, collision: [], doors: [], displays: named, plaques: [] };
}

function check(rooms: MuseumRoom[], replaced: Record<string, Uint8Array | null> = {}) {
  const present = { ...files, ...replaced };
  return checkArt(manifest, rooms, ({ href }) => ({ name: href, bytes: present[href] ?? null }));
}

it("accepts art that matches the manifest and covers every Display", () => {
  expect(check([room("hall", "plinth")])).toEqual([]);
});

it.each([
  ["avatar.png", null, "avatar.png is missing, but must be a 6x4 PNG"],
  ["hall.png", new Uint8Array(100), "hall.png is not a PNG, but must be a 16x9 PNG"],
  ["floor.png", png(16, 3), "floor.png is 16x3, but must be a 16x2 PNG"],
  ["balcony.png", png(9, 16), "balcony.png is 9x16, but must be a 16x9 PNG"],
  ["plinth.png", null, "plinth.png is missing, but must be a 16x9 PNG"],
  ["plinth-shade.png", png(8, 2), "plinth-shade.png is 8x2, but must be a 16x2 PNG"],
  ["statue.png", null, "statue.png is missing, but must be a 16x9 PNG"],
  ["statue-shade.png", png(16, 9), "statue-shade.png is 16x9, but must be a 16x2 PNG"],
  ["gate.png", null, "gate.png is missing, but must be a 16x9 PNG"],
  ["bench.png", null, "bench.png is missing, but must be a 16x9 PNG"],
])("rejects a bad %s", (name, file, error) => {
  expect(check([room("hall", "plinth")], { [name]: file })).toEqual([error]);
});

it("reports every bad file at once", () => {
  expect(check([room("hall", "plinth")], { "hall.png": null, "floor.png": null })).toHaveLength(2);
});

it("rejects a Display without pedestal art", () => {
  expect(check([room("hall", "plinth", "alcove")])).toEqual([
    'Display "alcove" in Room Layout "hall" has no pedestal art, but every Display must have some. Pedestals found: plinth',
  ]);
});

it("rejects a Founder Statue without art, and asks none of the Cornerstone", () => {
  const area = { x: 0, y: 0, width: 1, height: 1 };
  const bare = { ...manifest.layouts.hall };
  delete bare.founderStatue;
  const artless = { ...manifest, layouts: { hall: bare } };
  const errorsWith = (name: "founder-statue" | "cornerstone") =>
    checkArt(artless, [{ ...room("hall", "plinth"), plaques: [{ name, area }] }], ({ href }) => ({
      name: href,
      bytes: files[href],
    }));
  expect(errorsWith("founder-statue")).toEqual([
    'Room Layout "hall" has a Founder Statue, but no art for it',
  ]);
  expect(errorsWith("cornerstone")).toEqual([]);
});

it("rejects a door without barrier art, even before it leads anywhere", () => {
  const area = { x: 0, y: 0, width: 1, height: 1 };
  const doors = ["gate", "hatch"].map((name) => ({ name, area, to: null }));
  expect(check([{ ...room("hall", "plinth"), doors }])).toEqual([
    'Door "hatch" in Room Layout "hall" has no barrier art, but every door must have some. Barriers found: gate',
  ]);
});

it("rejects a piece of furniture without art", () => {
  const at = { x: 0, y: 0, width: 1, height: 1 };
  const collision = [at, { ...at, piece: "bench" }, { ...at, piece: "stool" }];
  expect(check([{ ...room("hall", "plinth"), collision }])).toEqual([
    'Piece "stool" in Room Layout "hall" has no art, but every piece must have some. Pieces found: bench',
  ]);
});

it("rejects a Room Layout without art", () => {
  expect(check([room("attic", "shelf")])).toEqual(['Room Layout "attic" has no art']);
});

it("reports a Room Layout once however many Rooms use it", () => {
  const attic = room("attic", "shelf");
  expect(check([attic, { ...attic, id: "loft" }])).toEqual(['Room Layout "attic" has no art']);
});
