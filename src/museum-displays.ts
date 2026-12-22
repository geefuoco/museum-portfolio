import exhibits from "#content/exhibits.json";
import rooms from "#content/rooms.json";
import { parseExhibits } from "./core/exhibit";
import { loadMuseum } from "./core/museum";
import { clearEmptyDisplays, resolveDisplays } from "./core/placement";
import { roomLayouts } from "./room-layouts";

function furnishMuseum() {
  const museum = loadMuseum(rooms, roomLayouts);
  if (!museum.ok) return museum;
  const parsed = parseExhibits(exhibits, () => true);
  if (!parsed.ok) return parsed;
  const placement = resolveDisplays(parsed.exhibits, museum.rooms);
  if (!placement.ok) return placement;
  const { displays } = placement;
  return {
    ok: true as const,
    displays,
    rooms: museum.rooms.map((room) => clearEmptyDisplays(room, displays)),
  };
}

export const furnishedMuseum = furnishMuseum();
