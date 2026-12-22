import type { Exhibit } from "./exhibit";
import { isInside, type Point, type Rect } from "./geometry";
import { REACH, targetWithinReach } from "./interaction";
import type { ResolvedDisplay } from "./placement";
import type { MuseumRoom } from "./museum";
import type { Room } from "./room";
import { heading } from "./stride";
import type { Avatar } from "./walk";

const ENTRANCE: Avatar = { position: { x: 320, y: 318 }, heading: "down" };

export interface Start {
  room: MuseumRoom;
  avatar: Avatar;
  exhibit: Exhibit | null;
}

export function startAt(path: string, rooms: MuseumRoom[], displays: ResolvedDisplay[]): Start {
  const entrance = { room: rooms[0], avatar: ENTRANCE };
  const id = /\/exhibit\/([^/]+)\/(?:index\.html)?$/.exec(path)?.[1];
  const display = displays.find(({ exhibit }) => exhibit && exhibit.id === id);
  const room = rooms.find(({ id }) => id === display?.room);
  if (!display || !room) return { ...entrance, exhibit: null };
  const neighbours = displays.filter((other) => other.room === room.id);
  const position = standingSpot(display, room, neighbours);
  if (!position) return { ...entrance, exhibit: display.exhibit };
  const avatar = { position, heading: facing(position, display.area) };
  return { room, avatar, exhibit: display.exhibit };
}

function standingSpot(display: ResolvedDisplay, room: Room, displays: ResolvedDisplay[]) {
  const { x, y, width, height } = display.area;
  const front = { x: x + width / 2, y: y + height };
  let nearest: Point | null = null;
  let shortest = Infinity;
  for (let row = Math.ceil(y - REACH); row <= y + height + REACH; row++)
    for (let column = Math.ceil(x - REACH); column <= x + width + REACH; column++) {
      const spot = { x: column, y: row };
      const distance = Math.hypot(column - front.x, row - front.y);
      if (distance >= shortest || isInside(spot, display.area)) continue;
      if (room.collision.some((rect) => isInside(spot, rect))) continue;
      if (targetWithinReach(spot, displays, room.plaques) !== display) continue;
      nearest = spot;
      shortest = distance;
    }
  return nearest;
}

function facing(from: Point, { x, y, width, height }: Rect) {
  const across = Math.max(x - from.x, 0) || Math.min(x + width - from.x, 0);
  const down = Math.max(y - from.y, 0) || Math.min(y + height - from.y, 0);
  return Math.abs(across) > Math.abs(down) ? heading(across, 0) : heading(0, down || -1);
}
