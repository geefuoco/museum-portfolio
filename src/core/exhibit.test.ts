import { describe, expect, it } from "vitest";
import { parseExhibits } from "./exhibit";

const everyAssetExists = () => true;

const pixelTracker = {
  id: "pixel-tracker",
  title: "Pixel Tracker",
  tagline: "Habits as pixel-art quests.",
  description: "A habit tracker that turns daily goals into a pixel-art adventure.",
  tech: ["TypeScript", "Vite"],
  links: {
    repo: "https://github.com/example/pixel-tracker",
    live: "https://pixel-tracker.example.com",
  },
  media: {
    screenshot: "exhibits/pixel-tracker/screenshot.png",
    video: "exhibits/pixel-tracker/loop.webm",
  },
  painting: "exhibits/pixel-tracker/painting.png",
  display: { room: "main-gallery", name: "north-wall" },
  embed: "https://pixel-tracker.example.com/embed",
};

const soundBoard = {
  id: "sound-board",
  title: "Sound Board",
  tagline: "A step sequencer in the browser.",
  description: "A grid-based drum machine with shareable patterns.",
  tech: ["JavaScript"],
  links: { repo: "https://github.com/example/sound-board" },
  media: { screenshot: "exhibits/sound-board/screenshot.png" },
  painting: "exhibits/sound-board/painting.png",
  display: { room: "main-gallery", name: "east-wall" },
};

describe("parseExhibits", () => {
  it("accepts a list of Exhibits and keeps them in file order", () => {
    expect(parseExhibits([pixelTracker, soundBoard], everyAssetExists)).toEqual({
      ok: true,
      exhibits: [pixelTracker, soundBoard],
    });
  });

  it("rejects input that is not a list", () => {
    expect(parseExhibits({ id: "pixel-tracker" }, everyAssetExists)).toEqual({
      ok: false,
      errors: ["exhibits must be a list"],
    });
  });

  it("rejects an id that is not a URL slug, naming the Exhibit by its position", () => {
    expect(
      parseExhibits([pixelTracker, { ...soundBoard, id: "Sound Board" }], everyAssetExists),
    ).toEqual({
      ok: false,
      errors: ["Exhibit #2 id must be a URL slug (lowercase letters, digits and hyphens)"],
    });
  });

  it("rejects two Exhibits that share an id", () => {
    expect(
      parseExhibits([pixelTracker, { ...soundBoard, id: "pixel-tracker" }], everyAssetExists),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" id is used by more than one Exhibit'],
    });
  });

  it("rejects a title, tagline or description that is blank, naming the Exhibit by its id", () => {
    expect(parseExhibits([{ ...pixelTracker, title: "  " }], everyAssetExists)).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" title must be a non-empty string'],
    });
    expect(parseExhibits([{ ...pixelTracker, tagline: undefined }], everyAssetExists)).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" tagline must be a non-empty string'],
    });
    expect(parseExhibits([{ ...pixelTracker, description: "" }], everyAssetExists)).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" description must be a non-empty string'],
    });
  });

  it("rejects tech that is not a non-empty list of technology names", () => {
    expect(parseExhibits([{ ...pixelTracker, tech: [] }], everyAssetExists)).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" tech must be a non-empty list of technology names'],
    });
    expect(parseExhibits([{ ...pixelTracker, tech: ["Vite", " "] }], everyAssetExists)).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" tech must be a non-empty list of technology names'],
    });
  });

  it("rejects a repo link that is missing or not https, and a live link that is not https", () => {
    expect(
      parseExhibits(
        [{ ...pixelTracker, links: { live: pixelTracker.links.live } }],
        everyAssetExists,
      ),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" links.repo must be an https URL'],
    });
    expect(
      parseExhibits(
        [{ ...pixelTracker, links: { repo: "github.com/example/pixel-tracker" } }],
        everyAssetExists,
      ),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" links.repo must be an https URL'],
    });
    expect(
      parseExhibits(
        [
          {
            ...pixelTracker,
            links: { ...pixelTracker.links, live: "http://pixel-tracker.example.com" },
          },
        ],
        everyAssetExists,
      ),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" links.live must be an https URL'],
    });
  });

  it("rejects a referenced asset file that does not exist, naming the field and the path", () => {
    const missing =
      (...paths: string[]) =>
      (path: string) =>
        !paths.includes(path);
    expect(parseExhibits([pixelTracker], missing(pixelTracker.media.screenshot))).toEqual({
      ok: false,
      errors: [
        'Exhibit "pixel-tracker" media.screenshot file not found: exhibits/pixel-tracker/screenshot.png',
      ],
    });
    expect(parseExhibits([pixelTracker], missing(pixelTracker.painting))).toEqual({
      ok: false,
      errors: [
        'Exhibit "pixel-tracker" painting file not found: exhibits/pixel-tracker/painting.png',
      ],
    });
    expect(parseExhibits([pixelTracker], missing(pixelTracker.media.video))).toEqual({
      ok: false,
      errors: [
        'Exhibit "pixel-tracker" media.video file not found: exhibits/pixel-tracker/loop.webm',
      ],
    });
  });

  it("rejects a display address that is not a room id and a display name", () => {
    expect(
      parseExhibits([{ ...pixelTracker, display: { room: "main-gallery" } }], everyAssetExists),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" display must name a room and a display'],
    });
  });

  it("rejects an embed URL that is not https, and fields the Exhibit does not define", () => {
    expect(
      parseExhibits([{ ...pixelTracker, embed: "pixel-tracker.example.com" }], everyAssetExists),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" embed must be an https URL'],
    });
    expect(parseExhibits([{ ...pixelTracker, rating: 5 }], everyAssetExists)).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" has an unsupported field: rating'],
    });
  });

  it("rejects a misspelled field inside links, media or display", () => {
    const misspelled = {
      ...pixelTracker,
      links: { repo: pixelTracker.links.repo, lvie: pixelTracker.links.live },
      media: { screenshot: pixelTracker.media.screenshot, vidoe: pixelTracker.media.video },
      display: { ...pixelTracker.display, wall: "north" },
    };
    expect(parseExhibits([misspelled], everyAssetExists)).toEqual({
      ok: false,
      errors: [
        'Exhibit "pixel-tracker" has an unsupported field: links.lvie',
        'Exhibit "pixel-tracker" has an unsupported field: media.vidoe',
        'Exhibit "pixel-tracker" has an unsupported field: display.wall',
      ],
    });
  });

  it("rejects an entry that is not an object, without crashing", () => {
    expect(parseExhibits([pixelTracker, null], everyAssetExists)).toEqual({
      ok: false,
      errors: ["Exhibit #2 must be an object"],
    });
  });

  it("rejects an asset path that is absolute or escapes the assets folder", () => {
    expect(
      parseExhibits(
        [{ ...pixelTracker, painting: "/exhibits/pixel-tracker/painting.png" }],
        everyAssetExists,
      ),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" painting must be a relative asset path'],
    });
    expect(
      parseExhibits(
        [{ ...pixelTracker, media: { screenshot: "../secrets.png" } }],
        everyAssetExists,
      ),
    ).toEqual({
      ok: false,
      errors: ['Exhibit "pixel-tracker" media.screenshot must be a relative asset path'],
    });
  });
});
