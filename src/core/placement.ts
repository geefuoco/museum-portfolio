import type { Exhibit } from "./exhibit";
import type { NamedArea, Room } from "./room";

export interface ResolvedDisplay extends NamedArea {
  room: string;
  exhibit: Exhibit | null;
}

export type PlacementResult =
  { ok: true; displays: ResolvedDisplay[] } | { ok: false; errors: string[] };

export function resolveDisplays(exhibits: Exhibit[], rooms: Room[]): PlacementResult {
  const errors = exhibits.flatMap((exhibit) => checkAddress(exhibit, rooms));
  const displays = rooms.flatMap((room) =>
    room.displays.map((display) => {
      const claims = exhibits.filter(
        (exhibit) => exhibit.display.room === room.id && exhibit.display.name === display.name,
      );
      if (claims.length > 1) {
        const ids = claims.map(({ id }) => `"${id}"`).join(", ");
        errors.push(
          `Display "${display.name}" in Room "${room.id}" is claimed by more than one Exhibit: ${ids}`,
        );
      }
      return { ...display, room: room.id, exhibit: claims[0] ?? null };
    }),
  );
  return errors.length > 0 ? { ok: false, errors } : { ok: true, displays };
}

export function clearEmptyDisplays<R extends Room>(room: R, displays: ResolvedDisplay[]): R {
  const empty = displays
    .filter((display) => display.room === room.id && !display.exhibit)
    .map(({ name }) => name);
  return {
    ...room,
    collision: room.collision.filter(({ display }) => !display || !empty.includes(display)),
  };
}

function checkAddress({ id, display }: Exhibit, rooms: Room[]): string[] {
  const label = `Exhibit "${id}" names Display "${display.name}" in Room "${display.room}"`;
  const room = rooms.find((candidate) => candidate.id === display.room);
  if (!room) {
    return [`${label}, but there is no such Room`];
  }
  if (!room.displays.some(({ name }) => name === display.name)) {
    return [`${label}, but that Room has no such Display`];
  }
  return [];
}
