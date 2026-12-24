import { loadRoom, type NamedArea, type Room } from "./room";
import { isObject, isSlug } from "./validation";
import { doorstep } from "./visit";

export interface DoorAddress {
  room: string;
  name: string;
}

export interface Door extends NamedArea {
  to: DoorAddress | null;
}

export interface MuseumRoom extends Room {
  layout: string;
  doors: Door[];
}

export type MuseumResult = { ok: true; rooms: MuseumRoom[] } | { ok: false; errors: string[] };

const allowedFields = ["id", "layout", "doors"];

export function loadMuseum(input: unknown, layouts: Record<string, unknown>): MuseumResult {
  const errors: string[] = [];
  const loaded = new Map<string, Room>();
  for (const [name, layout] of Object.entries(layouts)) {
    const result = loadRoom(name, layout);
    if (result.ok) loaded.set(name, result.room);
    else errors.push(...result.errors.map((error) => `${name}: ${error}`));
  }
  if (errors.length > 0) return { ok: false, errors };
  if (!Array.isArray(input) || input.length === 0) {
    return { ok: false, errors: ["Rooms must be a list with at least one Room"] };
  }
  const rooms = input.flatMap((entry, index) => readRoom(entry, index + 1, loaded, errors));
  const ids = rooms.map(({ id }) => id);
  for (const id of new Set(ids.filter((id, index) => ids.indexOf(id) !== index))) {
    errors.push(`Room "${id}" id is used by more than one Room`);
  }
  if (errors.length === 0) errors.push(...rooms.flatMap((room) => checkDoors(room, rooms)));
  if (errors.length === 0) errors.push(...findUnreachable(rooms));
  return errors.length > 0 ? { ok: false, errors } : { ok: true, rooms };
}

function readRoom(
  entry: unknown,
  position: number,
  layouts: Map<string, Room>,
  errors: string[],
): MuseumRoom[] {
  if (!isObject(entry)) {
    errors.push(`Room #${position} must be an object`);
    return [];
  }
  const { id, layout: layoutName, doors: exits = {} } = entry;
  if (!isSlug(id)) {
    errors.push(`Room #${position} id must use lowercase letters, digits and hyphens`);
    return [];
  }
  const label = `Room "${id}"`;
  for (const key of Object.keys(entry)) {
    if (!allowedFields.includes(key)) errors.push(`${label} has an unsupported field: ${key}`);
  }
  const layout = typeof layoutName === "string" && layouts.get(layoutName);
  if (!layout) {
    errors.push(
      `${label} uses Room Layout ${JSON.stringify(layoutName)}, but there is no such Room Layout. ` +
        `Room Layouts found: ${[...layouts.keys()].join(", ")}`,
    );
    return [];
  }
  if (!isObject(exits)) {
    errors.push(`${label} doors must be an object keyed by door name`);
    return [];
  }
  const destinations = new Map<string, DoorAddress>();
  for (const [name, to] of Object.entries(exits)) {
    if (!layout.doors.some((door) => door.name === name)) {
      errors.push(`${label} has no door "${name}" in its Room Layout "${layout.id}"`);
    } else if (!isDoorAddress(to)) {
      errors.push(`Door "${name}" of ${label} must lead to the room and name of another door`);
    } else {
      destinations.set(name, to);
    }
  }
  const doors = layout.doors.map((door) => ({ ...door, to: destinations.get(door.name) ?? null }));
  return [{ ...layout, id, layout: layout.id, doors }];
}

function checkDoors(room: MuseumRoom, rooms: MuseumRoom[]): string[] {
  return room.doors.flatMap(({ name, area, to }) => {
    if (!to) return [];
    const label = `Door "${name}" of Room "${room.id}"`;
    const fixtures = room.collision.filter(({ door }) => door !== name);
    if (!doorstep(area, fixtures)) {
      return [`${label} cannot be walked into: no side of it meets open floor`];
    }
    if (to.room === room.id) return [`${label} leads into its own Room`];
    const next = rooms.find(({ id }) => id === to.room);
    if (!next) return [`${label} leads to Room "${to.room}", but there is no such Room`];
    const destination = `${label} leads to door "${to.name}" of Room "${to.room}"`;
    const matching = next.doors.find((door) => door.name === to.name);
    if (!matching) return [`${destination}, but there is no such door`];
    if (matching.to?.room !== room.id || matching.to.name !== name) {
      return [`${destination}, which does not lead back`];
    }
    return [];
  });
}

export function roomsReachedFrom(start: string, rooms: MuseumRoom[]): Set<string> {
  const reached = new Set([start]);
  for (const id of reached) {
    const room = rooms.find((candidate) => candidate.id === id);
    for (const { to } of room?.doors ?? []) if (to) reached.add(to.room);
  }
  return reached;
}

function findUnreachable(rooms: MuseumRoom[]): string[] {
  const [start] = rooms;
  const reached = roomsReachedFrom(start.id, rooms);
  return rooms
    .filter(({ id }) => !reached.has(id))
    .map(
      ({ id }) =>
        `Room "${id}" cannot be reached from Room "${start.id}", where the Visitor starts`,
    );
}

function isDoorAddress(value: unknown): value is DoorAddress {
  return isObject(value) && typeof value.room === "string" && typeof value.name === "string";
}
