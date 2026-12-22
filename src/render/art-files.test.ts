import { expect, it } from "vitest";
import rooms from "../../data/rooms.json";
import { loadMuseum } from "../core/museum";
import { roomLayouts } from "../room-layouts";
import { findArtErrors } from "./art-files";

it("finds every image of the Museum ready to draw", () => {
  const museum = loadMuseum(rooms, roomLayouts);
  if (!museum.ok) throw Error(museum.errors.join("\n"));
  expect(findArtErrors(museum.rooms)).toEqual([]);
});
