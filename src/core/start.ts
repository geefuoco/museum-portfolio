import type { Exhibit } from "./exhibit";
import type { Point, Rect } from "./geometry";
import { displayWithinReach, REACH } from "./interaction";
import type { ResolvedDisplay } from "./placement";
import type { Room } from "./room";
import { heading } from "./stride";
import type { Avatar } from "./walk";

const ENTRANCE: Avatar = { position: { x: 320, y: 318 }, heading: "down" };

export interface Start {
  avatar: Avatar;
  exhibit: Exhibit | null;
}

export function startAt(path: string, room: Room, displays: ResolvedDisplay[]): Start {
  const id = /\/exhibit\/([^/]+)\/(?:index\.html)?$/.exec(path)?.[1];
  const display = displays.find(({ exhibit }) => exhibit && exhibit.id === id);
  if (!display) return { avatar: ENTRANCE, exhibit: null };
  const position = standingSpot(display, room, displays);
  const avatar = position && { position, heading: facing(position, display.area) };
  return { avatar: avatar ?? ENTRANCE, exhibit: display.exhibit };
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
      if (displayWithinReach(spot, displays) !== display) continue;
      nearest = spot;
      shortest = distance;
    }
  return nearest;
}

function isInside(point: Point, { x, y, width, height }: Rect) {
  return point.x > x && point.x < x + width && point.y > y && point.y < y + height;
}

function facing(from: Point, { x, y, width, height }: Rect) {
  const across = Math.max(x - from.x, 0) || Math.min(x + width - from.x, 0);
  const down = Math.max(y - from.y, 0) || Math.min(y + height - from.y, 0);
  return Math.abs(across) > Math.abs(down) ? heading(across, 0) : heading(0, down || -1);
}
