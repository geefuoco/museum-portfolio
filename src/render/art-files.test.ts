import { expect, it } from "vitest";
import { mainGallery } from "../main-gallery";
import { findArtErrors } from "./art-files";

it("finds every image of the Museum ready to draw", () => {
  if (!mainGallery.ok) throw Error(mainGallery.errors.join("\n"));
  expect(findArtErrors([mainGallery.room])).toEqual([]);
});
