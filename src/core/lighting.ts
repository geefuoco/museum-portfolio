import type { Point } from "./geometry";
import type { RampName } from "./palette";

export interface Lamp {
  x: number;
  y: number;
  radius: number;
  strength: number;
  squash?: number;
  rim?: number;
  warmth?: number;
  lights?: readonly RampName[];
}

export interface Beam {
  top: number;
  bottom: number;
  topLeft: number;
  topRight: number;
  bottomLeft: number;
  bottomRight: number;
  strength: number;
  warmth?: number;
  lights?: readonly RampName[];
}

export interface Lighting {
  ambient: number;
  lamps: readonly Lamp[];
  beams: readonly Beam[];
  warmth: Warmth;
}

export interface Warmth {
  strength: number;
  ramps: readonly RampName[];
}

export interface WindowOpening {
  left: number;
  right: number;
  sill: number;
}

export interface BeamThrow {
  reach: number;
  spread: number;
  strength: number;
  lights?: readonly RampName[];
}

export const UNLIT_RAMPS: readonly RampName[] = ["glow"];

export const NIGHT: Lighting = {
  ambient: -1.5,
  lamps: [],
  beams: [],
  warmth: { strength: 0, ramps: [] },
};

export const BEAM_EDGE_SOFTNESS = 2;
export const BEAM_FADE_START = 0.7;

export function windowBeam(opening: WindowOpening, beamThrow: BeamThrow): Beam {
  return {
    top: opening.sill,
    bottom: opening.sill + beamThrow.reach,
    topLeft: opening.left,
    topRight: opening.right,
    bottomLeft: opening.left - beamThrow.spread,
    bottomRight: opening.right + beamThrow.spread,
    strength: beamThrow.strength,
    ...(beamThrow.lights ? { lights: beamThrow.lights } : {}),
  };
}

export interface PoolSize {
  width: number;
  height: number;
  rim: number;
}

export function floorPool(
  centre: Point,
  size: PoolSize,
  strength: number,
  floorRamps: readonly RampName[],
): Lamp {
  return {
    x: centre.x,
    y: centre.y,
    radius: size.width / 2,
    strength,
    squash: size.height / size.width,
    rim: size.rim,
    lights: floorRamps,
  };
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lights(ramps: readonly RampName[] | undefined, ramp: RampName): boolean {
  return ramps === undefined || ramps.includes(ramp);
}

function lampLightAt(lamp: Lamp, point: Point, ramp: RampName): number {
  if (!lights(lamp.lights, ramp)) {
    return 0;
  }
  const dx = point.x - lamp.x;
  const dy = (point.y - lamp.y) / (lamp.squash ?? 1);
  const distanceOverRadius = Math.hypot(dx, dy) / lamp.radius;
  return lamp.strength * (1 - smoothstep(1 - (lamp.rim ?? 1), 1, distanceOverRadius));
}

function beamLightAt(beam: Beam, point: Point, ramp: RampName): number {
  if (!lights(beam.lights, ramp)) {
    return 0;
  }
  const along = (point.y - beam.top) / (beam.bottom - beam.top);
  if (along < 0 || along > 1) {
    return 0;
  }
  const left = beam.topLeft + (beam.bottomLeft - beam.topLeft) * along;
  const right = beam.topRight + (beam.bottomRight - beam.topRight) * along;
  const inset = Math.min(point.x - left, right - point.x);
  const across = smoothstep(-BEAM_EDGE_SOFTNESS, BEAM_EDGE_SOFTNESS, inset);
  const lengthwise = 1 - smoothstep(BEAM_FADE_START, 1, along);
  return beam.strength * across * lengthwise;
}

export function lightAt(lighting: Lighting, point: Point, ramp: RampName): number {
  const lamps = lighting.lamps.reduce((sum, lamp) => sum + lampLightAt(lamp, point, ramp), 0);
  const beams = lighting.beams.reduce((sum, beam) => sum + beamLightAt(beam, point, ramp), 0);
  return lighting.ambient + lamps + beams;
}
