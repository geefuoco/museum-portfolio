import type { Point } from "./geometry";

export const headings = ["right", "down", "left", "up"] as const;
export type Heading = (typeof headings)[number];

export const CYCLE = 8;
export const VISITOR_CELL = { width: 48, height: 80, x: 24, y: 76 } as const;
export const VISITOR_SCALE = 2;
export const STEP = 24;
export const SPEED = 56;
export const DEPTH = 0.54;
const PASSING = (3 * CYCLE) / 4;
const FRAME_DISTANCE = (2 * STEP) / CYCLE;

export function heading(x: number, y: number): Heading {
  if (x !== 0) return x < 0 ? "left" : "right";
  return y < 0 ? "up" : "down";
}

export function opposite(facing: Heading): Heading {
  return headings[(headings.indexOf(facing) + 2) % headings.length];
}

export function groundDistance(x: number, y: number) {
  return Math.hypot(x, y / DEPTH);
}

export function walkFrame(travel: number) {
  return (PASSING + Math.round(travel / FRAME_DISTANCE)) % CYCLE;
}

export const IDLE_HOLDS = [650, 180, 360, 480, 180, 500, 70, 90, 70, 670, 560, 590] as const;
const IDLE_MS = IDLE_HOLDS.reduce((sum, hold) => sum + hold, 0);

export function idleFrame(seconds: number) {
  let ms = (seconds * 1000) % IDLE_MS;
  for (const [i, hold] of IDLE_HOLDS.entries()) {
    if (ms < hold) return i;
    ms -= hold;
  }
  return 0;
}

export function visitorPosition(feet: Point) {
  return { x: Math.round(feet.x * 2), y: Math.round(feet.y * 2) };
}

export function restFrame(frame: number): number | null {
  return [1, 2, null, 5, 5, 6, null, 1][frame] ?? null;
}

export function settleStep(travel: number) {
  const current = walkFrame(travel);
  const next = restFrame(current);
  if (next === null) return 0;
  const advance = (next - current + CYCLE) % CYCLE;
  return (Math.round(travel / FRAME_DISTANCE) + advance) * FRAME_DISTANCE;
}
