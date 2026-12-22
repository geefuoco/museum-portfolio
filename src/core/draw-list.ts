import type { Point, Rect } from "./geometry";
import { displayWithinReach, isOccupied } from "./interaction";
import { paintingFrame } from "./painting";
import type { ResolvedDisplay } from "./placement";
import type { Avatar } from "./walk";

export interface World {
  displays: ResolvedDisplay[];
  ropedOff: string[];
  avatar: Avatar;
  walkFrame: number | null;
  seconds: number;
  idleSeconds: number;
  reducedMotion: boolean;
}

export interface AvatarPose extends Avatar {
  walkFrame: number | null;
  idleSeconds: number;
}

export type Drawing =
  | { kind: "room" }
  | { kind: "display"; name: string; frame: number; seconds: number }
  | { kind: "barrier"; door: string }
  | { kind: "shadow"; pose: AvatarPose }
  | { kind: "air"; seconds: number }
  | { kind: "avatar"; pose: AvatarPose }
  | { kind: "balcony"; shift: Point }
  | { kind: "cue"; area: Rect };

export function drawList(world: World): Drawing[] {
  const { displays, ropedOff, avatar, walkFrame, reducedMotion } = world;
  const seconds = reducedMotion ? 0 : world.seconds;
  const idleSeconds = reducedMotion ? 0 : world.idleSeconds;
  const pose = { ...avatar, walkFrame, idleSeconds };
  const cued = displayWithinReach(avatar.position, displays);
  return [
    { kind: "room" },
    ...displays.filter(isOccupied).map(({ name }) => ({
      kind: "display" as const,
      name,
      frame: paintingFrame(seconds),
      seconds,
    })),
    ...ropedOff.map((door) => ({ kind: "barrier" as const, door })),
    { kind: "shadow", pose },
    { kind: "air", seconds },
    { kind: "avatar", pose },
    { kind: "balcony", shift: reducedMotion ? { x: 0, y: 0 } : balconyShift(avatar.position) },
    ...(cued ? [{ kind: "cue" as const, area: cued.area }] : []),
  ];
}

function balconyShift({ x, y }: Point): Point {
  return {
    x: Math.round((320 - Math.round(x)) * 0.0435) * 2,
    y: Math.round((318 - Math.round(y)) * 0.0175) * 2,
  };
}
