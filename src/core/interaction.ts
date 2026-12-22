import type { Exhibit } from "./exhibit";
import type { Point, Rect } from "./geometry";
import type { ResolvedDisplay } from "./placement";
import type { PlaqueArea } from "./room";

export const REACH = 24;

export type OccupiedDisplay = ResolvedDisplay & { exhibit: Exhibit };

export type Target = OccupiedDisplay | PlaqueArea;

export function displayWithinReach(
  feet: Point,
  displays: ResolvedDisplay[],
): OccupiedDisplay | null {
  return nearestWithinReach(feet, displays.filter(isOccupied));
}

export function targetWithinReach(
  feet: Point,
  displays: ResolvedDisplay[],
  plaques: PlaqueArea[],
): Target | null {
  return displayWithinReach(feet, displays) ?? nearestWithinReach(feet, plaques);
}

export function displayAt(point: Point, displays: ResolvedDisplay[]): OccupiedDisplay | null {
  return displays.filter(isOccupied).find(({ area }) => distanceTo(area, point) === 0) ?? null;
}

export function targetAt(
  point: Point,
  displays: ResolvedDisplay[],
  plaques: PlaqueArea[],
): Target | null {
  const isUnder = ({ area }: Target) => distanceTo(area, point) === 0;
  return displayAt(point, displays) ?? plaques.find(isUnder) ?? null;
}

export function isOccupied(display: ResolvedDisplay): display is OccupiedDisplay {
  return display.exhibit !== null;
}

function nearestWithinReach<T extends Target>(feet: Point, targets: T[]): T | null {
  const [nearest] = targets
    .map((target) => ({ target, distance: distanceTo(target.area, feet) }))
    .filter(({ distance }) => distance <= REACH)
    .sort((a, b) => a.distance - b.distance);
  return nearest?.target ?? null;
}

function distanceTo({ x, y, width, height }: Rect, point: Point) {
  return Math.hypot(
    Math.max(x - point.x, 0, point.x - x - width),
    Math.max(y - point.y, 0, point.y - y - height),
  );
}
