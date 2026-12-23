import exhibits from "#content/exhibits.json";
import rooms from "#content/rooms.json";
import { parseExhibits } from "./core/exhibit";
import { clearOpenDoors, openRooms, ropedOffDoors } from "./core/construction";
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
  const open = openRooms(museum.rooms, displays);
  return {
    ok: true as const,
    displays,
    rooms: museum.rooms.map((room) =>
      clearOpenDoors(clearEmptyDisplays(room, displays), ropedOffDoors(room, open)),
    ),
  };
}

export const furnishedMuseum = furnishMuseum();
