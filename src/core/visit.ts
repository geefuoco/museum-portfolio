import { isInside, type Point, type Rect } from "./geometry";
import type { DoorAddress, MuseumRoom } from "./museum";
import { type Heading, opposite } from "./stride";
import { type Avatar, direction, walk } from "./walk";

const ROOM: Rect = { x: 0, y: 0, width: 640, height: 360 };
const CLEARANCE = 8;

export interface Visit {
  room: MuseumRoom;
  avatar: Avatar;
  barred: ReadonlySet<Heading>;
}

export function takeStep(
  visit: Visit,
  rooms: MuseumRoom[],
  commands: ReadonlySet<Heading>,
  seconds: number,
): Visit {
  const { room } = visit;
  const barred = new Set([...visit.barred].filter((command) => commands.has(command)));
  const heeded = new Set([...commands].filter((command) => !barred.has(command)));
  const avatar = walk(visit.avatar, room, heeded, seconds);
  const ahead = move(avatar.position, direction(heeded), 1);
  const door = room.doors.find(({ to, area }) => to && isInside(ahead, area));
  return (door?.to && arriveAt(door.to, rooms)) ?? { room, avatar, barred };
}

export function doorstep(door: Rect, collision: Rect[]): Avatar | null {
  const { x, y, width, height } = door;
  const across = x + width / 2;
  const down = y + height / 2;
  const sides: [Heading, Point][] = [
    ["down", { x: across, y: y + height }],
    ["up", { x: across, y }],
    ["right", { x: x + width, y: down }],
    ["left", { x, y: down }],
  ];
  const isFloor = (point: Point) =>
    isInside(point, ROOM) && !collision.some((rect) => isInside(point, rect));
  for (const [heading, edge] of sides) {
    const position = move(edge, direction(new Set([heading])), CLEARANCE);
    if (isFloor(edge) && isFloor(position)) return { position, heading };
  }
  return null;
}

function arriveAt({ room: id, name }: DoorAddress, rooms: MuseumRoom[]): Visit | null {
  const room = rooms.find((candidate) => candidate.id === id);
  const door = room?.doors.find((candidate) => candidate.name === name);
  const avatar = room && door && doorstep(door.area, room.collision);
  return avatar ? { room, avatar, barred: new Set([opposite(avatar.heading)]) } : null;
}

function move({ x, y }: Point, towards: Point, distance: number): Point {
  return { x: x + towards.x * distance, y: y + towards.y * distance };
}
