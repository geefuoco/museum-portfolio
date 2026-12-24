import type { Point, Rect } from "./geometry";
import { isHidden, isOccupied, targetWithinReach } from "./interaction";
import { paintingFrame } from "./painting";
import type { ResolvedDisplay } from "./placement";
import type { Obstacle, PlaqueArea } from "./room";
import type { Avatar } from "./walk";

export interface World {
  displays: ResolvedDisplay[];
  plaques: PlaqueArea[];
  collision: Obstacle[];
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
  | { kind: "statue" }
  | { kind: "barrier"; door: string }
  | { kind: "shadow"; pose: AvatarPose }
  | { kind: "air"; seconds: number }
  | { kind: "avatar"; pose: AvatarPose }
  | { kind: "piece"; name: string; seconds: number }
  | { kind: "balcony" }
  | { kind: "cue"; area: Rect };

export function drawList(world: World): Drawing[] {
  const { displays, plaques, collision, ropedOff, avatar, walkFrame, reducedMotion } = world;
  const seconds = reducedMotion ? 0 : world.seconds;
  const idleSeconds = reducedMotion ? 0 : world.idleSeconds;
  const pose = { ...avatar, walkFrame, idleSeconds };
  const target = targetWithinReach(avatar.position, displays, plaques);
  return [
    { kind: "room" },
    ...displays.filter(isOccupied).map(({ name }) => ({
      kind: "display" as const,
      name,
      frame: paintingFrame(seconds),
      seconds,
    })),
    ...plaques
      .filter(({ name }) => name === "founder-statue")
      .map(() => ({ kind: "statue" as const })),
    ...ropedOff.map((door) => ({ kind: "barrier" as const, door })),
    { kind: "shadow", pose },
    { kind: "air", seconds },
    { kind: "avatar", pose },
    ...piecesInFront(avatar.position, collision).map((name) => ({
      kind: "piece" as const,
      name,
      seconds,
    })),
    { kind: "balcony" },
    ...(target && !isHidden(target) ? [{ kind: "cue" as const, area: target.area }] : []),
  ];
}

function piecesInFront(feet: Point, collision: Obstacle[]): string[] {
  return collision.flatMap(({ piece, y, height }) => (piece && feet.y < y + height ? [piece] : []));
}
