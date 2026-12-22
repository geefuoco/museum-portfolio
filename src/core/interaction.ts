import type { Exhibit } from "./exhibit";
import type { Point, Rect } from "./geometry";
import type { ResolvedDisplay } from "./placement";

export const REACH = 24;

export type OccupiedDisplay = ResolvedDisplay & { exhibit: Exhibit };

export function displayWithinReach(
  feet: Point,
  displays: ResolvedDisplay[],
): OccupiedDisplay | null {
  const [nearest] = displays
    .filter(isOccupied)
    .map((display) => ({ display, distance: distanceTo(display.area, feet) }))
    .filter(({ distance }) => distance <= REACH)
    .sort((a, b) => a.distance - b.distance);
  return nearest?.display ?? null;
}

export function displayAt(point: Point, displays: ResolvedDisplay[]): OccupiedDisplay | null {
  return displays.filter(isOccupied).find(({ area }) => distanceTo(area, point) === 0) ?? null;
}

export function isOccupied(display: ResolvedDisplay): display is OccupiedDisplay {
  return display.exhibit !== null;
}

function distanceTo({ x, y, width, height }: Rect, point: Point) {
  return Math.hypot(
    Math.max(x - point.x, 0, point.x - x - width),
    Math.max(y - point.y, 0, point.y - y - height),
  );
}
