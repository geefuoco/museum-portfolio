import exhibits from "#content/exhibits.json";
import { parseExhibits } from "./core/exhibit";
import { type PlacementResult, resolveDisplays } from "./core/placement";
import { mainGallery } from "./main-gallery";

function placeExhibits(): PlacementResult {
  if (!mainGallery.ok) return mainGallery;
  const parsed = parseExhibits(exhibits, () => true);
  return parsed.ok ? resolveDisplays(parsed.exhibits, [mainGallery.room]) : parsed;
}

export const museumDisplays = placeExhibits();
