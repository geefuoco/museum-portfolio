import { isOccupied } from "./interaction";
import { type MuseumRoom, roomsReachedFrom } from "./museum";
import type { ResolvedDisplay } from "./placement";

export function isUnderConstruction({ id, displays }: MuseumRoom, everyDisplay: ResolvedDisplay[]) {
  return displays.length > 0 && !holdsExhibit(id, everyDisplay);
}

export function openRooms(rooms: MuseumRoom[], everyDisplay: ResolvedDisplay[]): MuseumRoom[] {
  return rooms.filter((room) => !isUnderConstruction(room, everyDisplay));
}

export function ropedOffDoors({ doors }: MuseumRoom, open: MuseumRoom[]): string[] {
  return doors
    .filter(({ to }) => to && !open.some(({ id }) => id === to.room))
    .map(({ name }) => name);
}

export function clearOpenDoors(room: MuseumRoom, ropedOff: string[]): MuseumRoom {
  return {
    ...room,
    collision: room.collision.filter(({ door }) => !door || ropedOff.includes(door)),
  };
}

export function cutOffRooms(rooms: MuseumRoom[], everyDisplay: ResolvedDisplay[]): string[] {
  const [start] = rooms;
  const reached = roomsReachedFrom(start.id, openRooms(rooms, everyDisplay));
  return rooms
    .filter(({ id }) => holdsExhibit(id, everyDisplay) && !reached.has(id))
    .map(
      ({ id }) =>
        `Room "${id}" holds an Exhibit, but every way to it from Room "${start.id}" ` +
        `leads through a Room that is Under Construction`,
    );
}

function holdsExhibit(id: string, everyDisplay: ResolvedDisplay[]) {
  return everyDisplay.filter(isOccupied).some(({ room }) => room === id);
}
