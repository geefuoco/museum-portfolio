import type { ArtManifest } from "../core/art";
import { CYCLE, headings, IDLE_HOLDS, VISITOR_CELL } from "../core/stride";

const screen = { width: 640, height: 360 };
const floor = { width: 640, height: 80 };

export const museumArt = {
  avatar: {
    file: new URL("./walk.png", import.meta.url),
    width: VISITOR_CELL.width * (IDLE_HOLDS.length + CYCLE),
    height: VISITOR_CELL.height * headings.length,
    frame: { width: VISITOR_CELL.width, height: VISITOR_CELL.height },
    anchor: { x: VISITOR_CELL.x, y: VISITOR_CELL.y },
    rows: headings,
    idleFrames: IDLE_HOLDS.length,
    walkFrames: CYCLE,
  },
  layouts: {
    "main-gallery": {
      image: { file: new URL("./station-gallery.png", import.meta.url), ...screen },
      floorShade: { file: new URL("./station-shade.png", import.meta.url), ...floor },
      balcony: { file: new URL("./balcony.png", import.meta.url), width: 672, height: 372 },
      pedestals: {
        "west-pedestal": {
          image: { file: new URL("./pedestals/west-pedestal.png", import.meta.url), ...screen },
          shade: {
            file: new URL("./pedestals/west-pedestal-shade.png", import.meta.url),
            ...floor,
          },
          centre: 77,
          glints: [
            [95, 95, 0],
            [77, 78, 4.2],
          ],
        },
        "east-pedestal": {
          image: { file: new URL("./pedestals/east-pedestal.png", import.meta.url), ...screen },
          shade: {
            file: new URL("./pedestals/east-pedestal-shade.png", import.meta.url),
            ...floor,
          },
          centre: 563,
          glints: [[543, 116, 2.1]],
        },
      },
      founderStatue: {
        image: { file: new URL("./founder-statue/marble-book.png", import.meta.url), ...screen },
        shade: {
          file: new URL("./founder-statue/marble-book-shade.png", import.meta.url),
          ...floor,
        },
      },
      pieces: {
        bench: { file: new URL("./pieces/bench.png", import.meta.url), ...screen },
        fern: { file: new URL("./pieces/fern.png", import.meta.url), ...screen },
        desk: { file: new URL("./pieces/desk.png", import.meta.url), ...screen },
        "founder-statue": {
          file: new URL("./pieces/founder-statue.png", import.meta.url),
          ...screen,
        },
      },
      barriers: {
        "back-arch": { file: new URL("./barriers/back-arch.png", import.meta.url), ...screen },
      },
    },
  },
} satisfies ArtManifest;
