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
  fadeStart?: number;
  edgeSoftness?: number;
  panes?: Panes;
}

export interface Panes {
  columns: number;
  rows: number;
  mullion: number;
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

export interface WallWindow {
  left: number;
  right: number;
  top: number;
  sill: number;
  floorLine: number;
  panes: Panes;
}

export interface SunDirection {
  sideways: number;
  forwards: number;
}

export interface Sunlight {
  sun: SunDirection;
  floorStrength: number;
  airStrength: number;
  floorRamps: readonly RampName[];
  airRamps?: readonly RampName[];
  warmth?: number;
  airWarmth?: number;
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

export const SUNLIT_FLOOR_EDGE_SOFTNESS = 0.5;
export const NO_FADE = 1;

export function sunlitFloorPatch(window: WallWindow, sun: SunDirection): Beam {
  const sillHeight = window.floorLine - window.sill;
  const topHeight = window.floorLine - window.top;
  return {
    top: window.floorLine + sun.forwards * sillHeight,
    bottom: window.floorLine + sun.forwards * topHeight,
    topLeft: window.left + sun.sideways * sillHeight,
    topRight: window.right + sun.sideways * sillHeight,
    bottomLeft: window.left + sun.sideways * topHeight,
    bottomRight: window.right + sun.sideways * topHeight,
    strength: 0,
    fadeStart: NO_FADE,
    edgeSoftness: SUNLIT_FLOOR_EDGE_SOFTNESS,
    panes: window.panes,
  };
}

export function sunShaft(window: WallWindow, sun: SunDirection): Beam {
  const patch = sunlitFloorPatch(window, sun);
  return {
    top: window.sill,
    bottom: patch.top,
    topLeft: window.left,
    topRight: window.right,
    bottomLeft: patch.topLeft,
    bottomRight: patch.topRight,
    strength: 0,
  };
}

export function sunlitWindow(window: WallWindow, sunlight: Sunlight): Beam[] {
  const warmth = sunlight.warmth === undefined ? {} : { warmth: sunlight.warmth };
  return [
    {
      ...sunShaft(window, sunlight.sun),
      strength: sunlight.airStrength,
      fadeStart: NO_FADE,
      edgeSoftness: SUNLIT_FLOOR_EDGE_SOFTNESS,
      ...(sunlight.airRamps === undefined ? {} : { lights: sunlight.airRamps }),
      ...(sunlight.airWarmth === undefined ? warmth : { warmth: sunlight.airWarmth }),
    },
    {
      ...sunlitFloorPatch(window, sunlight.sun),
      strength: sunlight.floorStrength,
      lights: sunlight.floorRamps,
      ...warmth,
    },
  ];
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
  const softness = beam.edgeSoftness ?? BEAM_EDGE_SOFTNESS;
  const across = smoothstep(-softness, softness, inset);
  const fadeStart = beam.fadeStart ?? BEAM_FADE_START;
  const lengthwise = fadeStart < 1 ? 1 - smoothstep(fadeStart, 1, along) : 1;
  const panes = beam.panes
    ? mullionLight(
        beam.panes,
        point.x - left,
        right - left,
        point.y - beam.top,
        beam.bottom - beam.top,
      )
    : 1;
  return beam.strength * across * lengthwise * panes;
}

function distanceToInnerLine(offset: number, span: number, count: number): number {
  const paneSpan = span / count;
  const nearest = Math.min(count - 1, Math.max(1, Math.round(offset / paneSpan)));
  return Math.abs(offset - nearest * paneSpan);
}

function mullionLight(
  panes: Panes,
  across: number,
  width: number,
  along: number,
  length: number,
): number {
  const halfMullion = panes.mullion / 2;
  const columnLight =
    panes.columns > 1
      ? smoothstep(
          halfMullion - 0.5,
          halfMullion + 0.5,
          distanceToInnerLine(across, width, panes.columns),
        )
      : 1;
  const rowLight =
    panes.rows > 1
      ? smoothstep(
          halfMullion - 0.5,
          halfMullion + 0.5,
          distanceToInnerLine(along, length, panes.rows),
        )
      : 1;
  return Math.min(columnLight, rowLight);
}

export function lightAt(lighting: Lighting, point: Point, ramp: RampName): number {
  const lamps = lighting.lamps.reduce((sum, lamp) => sum + lampLightAt(lamp, point, ramp), 0);
  const beams = lighting.beams.reduce((sum, beam) => sum + beamLightAt(beam, point, ramp), 0);
  return lighting.ambient + lamps + beams;
}
