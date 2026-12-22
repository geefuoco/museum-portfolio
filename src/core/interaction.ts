import type { Exhibit } from "./exhibit";
import type { Point, Rect } from "./geometry";
import type { ResolvedDisplay } from "./placement";
import type { PlaqueArea } from "./room";

export const REACH = 24;

export type OccupiedDisplay = ResolvedDisplay & { exhibit: Exhibit };

export type Target = OccupiedDisplay | PlaqueArea;

export function targetWithinReach(
  feet: Point,
  displays: ResolvedDisplay[],
  plaques: PlaqueArea[],
): Target | null {
  const [nearest] = targetsIn(displays, plaques)
    .map((target) => ({ target, distance: distanceTo(target.area, feet) }))
    .filter(({ distance }) => distance <= REACH)
    .sort((a, b) => hiddenLast(a.target, b.target) || a.distance - b.distance);
  return nearest?.target ?? null;
}

export function targetAt(
  point: Point,
  displays: ResolvedDisplay[],
  plaques: PlaqueArea[],
): Target | null {
  const isUnder = ({ area }: Target) => distanceTo(area, point) === 0;
  return targetsIn(displays, plaques).filter(isUnder).sort(hiddenLast)[0] ?? null;
}

export function isHidden(target: Target): boolean {
  return !("exhibit" in target) && target.name === "cornerstone";
}

export function isOccupied(display: ResolvedDisplay): display is OccupiedDisplay {
  return display.exhibit !== null;
}

function targetsIn(displays: ResolvedDisplay[], plaques: PlaqueArea[]): Target[] {
  return [...displays.filter(isOccupied), ...plaques];
}

function hiddenLast(a: Target, b: Target) {
  return Number(isHidden(a)) - Number(isHidden(b));
}

function distanceTo({ x, y, width, height }: Rect, point: Point) {
  return Math.hypot(
    Math.max(x - point.x, 0, point.x - x - width),
    Math.max(y - point.y, 0, point.y - y - height),
  );
}
