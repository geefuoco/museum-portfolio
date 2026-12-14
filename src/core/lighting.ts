import type { Point } from "./geometry";
import type { RampName } from "./palette";

export interface Lamp {
  x: number;
  y: number;
  radius: number;
  strength: number;
  squash?: number;
  rim?: number;
  ring?: number;
  warmth?: number;
  haze?: number;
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
  endSoftness?: number;
  haze?: number;
  sourceWidth?: number;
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
  spread?: number;
  blur?: number;
}

export interface Sunlight {
  sun: SunDirection;
  floorStrength: number;
  airStrength: number;
  floorRamps: readonly RampName[];
  airRamps?: readonly RampName[];
  warmth?: number;
  airWarmth?: number;
  airHaze?: number;
  airFade?: number;
  floorHaze?: number;
  floorFade?: number;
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
  const spread = sun.spread ?? 0;
  const blur = sun.blur ?? spread;
  return {
    top: window.floorLine + sun.forwards * sillHeight,
    bottom: window.floorLine + sun.forwards * topHeight,
    topLeft: window.left + (sun.sideways - spread) * sillHeight,
    topRight: window.right + (sun.sideways + spread) * sillHeight,
    bottomLeft: window.left + (sun.sideways - spread) * topHeight,
    bottomRight: window.right + (sun.sideways + spread) * topHeight,
    strength: 0,
    fadeStart: NO_FADE,
    edgeSoftness: SUNLIT_FLOOR_EDGE_SOFTNESS + blur * sillHeight,
    endSoftness: SUNLIT_FLOOR_EDGE_SOFTNESS + blur * topHeight,
    sourceWidth: window.right - window.left,
    panes: window.panes,
  };
}

export function sunShaft(window: WallWindow, sun: SunDirection): Beam {
  const patch = sunlitFloorPatch(window, sun);
  const blur = sun.blur ?? sun.spread ?? 0;
  return {
    top: window.sill,
    bottom: patch.top,
    topLeft: window.left,
    topRight: window.right,
    bottomLeft: patch.topLeft,
    bottomRight: patch.topRight,
    strength: 0,
    fadeStart: NO_FADE,
    edgeSoftness: SUNLIT_FLOOR_EDGE_SOFTNESS,
    sourceWidth: window.right - window.left,
    endSoftness: SUNLIT_FLOOR_EDGE_SOFTNESS + blur * (window.floorLine - window.sill),
  };
}

function optional<K extends string>(key: K, value: number | undefined): Partial<Record<K, number>> {
  return value === undefined ? {} : ({ [key]: value } as Record<K, number>);
}

export function sunlitWindow(window: WallWindow, sunlight: Sunlight): Beam[] {
  return [
    {
      ...sunShaft(window, sunlight.sun),
      strength: sunlight.airStrength,
      ...(sunlight.airRamps === undefined ? {} : { lights: sunlight.airRamps }),
      ...optional("warmth", sunlight.airWarmth ?? sunlight.warmth),
      ...optional("haze", sunlight.airHaze),
      ...optional("fadeStart", sunlight.airFade),
    },
    {
      ...sunlitFloorPatch(window, sunlight.sun),
      strength: sunlight.floorStrength,
      lights: sunlight.floorRamps,
      ...optional("warmth", sunlight.warmth),
      ...optional("haze", sunlight.floorHaze),
      ...optional("fadeStart", sunlight.floorFade),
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

function lampReach(lamp: Lamp, point: Point): number {
  const dx = point.x - lamp.x;
  const dy = (point.y - lamp.y) / (lamp.squash ?? 1);
  return Math.hypot(dx, dy) / lamp.radius;
}

function lampFalloff(lamp: Lamp, reach: number): number {
  const rim = lamp.rim ?? 1;
  return 1 - smoothstep(1 - rim, 1, reach);
}

function lampLightAt(lamp: Lamp, point: Point, ramp: RampName): number {
  if (!lights(lamp.lights, ramp)) {
    return 0;
  }
  const reach = lampReach(lamp, point);
  const rim = lamp.rim ?? 1;
  const ringRise = lamp.ring ? lamp.ring * smoothstep(1 - 2 * rim, 1 - rim, reach) : 0;
  return (lamp.strength + ringRise) * lampFalloff(lamp, reach);
}

function beamShapeAt(beam: Beam, point: Point): number {
  const along = (point.y - beam.top) / (beam.bottom - beam.top);
  if (along < 0 || along > 1) {
    return 0;
  }
  const left = beam.topLeft + (beam.bottomLeft - beam.topLeft) * along;
  const right = beam.topRight + (beam.bottomRight - beam.topRight) * along;
  const inset = Math.min(point.x - left, right - point.x);
  const startSoftness = beam.edgeSoftness ?? BEAM_EDGE_SOFTNESS;
  const softness = startSoftness + ((beam.endSoftness ?? startSoftness) - startSoftness) * along;
  const across = smoothstep(-softness, softness, inset);
  const fadeStart = beam.fadeStart ?? BEAM_FADE_START;
  const lengthwise = fadeStart < 1 ? 1 - smoothstep(fadeStart, 1, along) : 1;
  const panes = beam.panes
    ? mullionLight(
        beam.panes,
        softness,
        point.x - left,
        right - left,
        point.y - beam.top,
        beam.bottom - beam.top,
      )
    : 1;
  const spreadThin =
    beam.sourceWidth === undefined ? 1 : Math.min(1, beam.sourceWidth / (right - left));
  return across * lengthwise * panes * spreadThin;
}

function beamLightAt(beam: Beam, point: Point, ramp: RampName): number {
  return lights(beam.lights, ramp) ? beam.strength * beamShapeAt(beam, point) : 0;
}

function distanceToInnerLine(offset: number, span: number, count: number): number {
  const paneSpan = span / count;
  const nearest = Math.min(count - 1, Math.max(1, Math.round(offset / paneSpan)));
  return Math.abs(offset - nearest * paneSpan);
}

const HALF_PIXEL = 0.5;

function blurredMullionShadow(mullion: number, softness: number, distance: number): number {
  const penumbra = Math.max(HALF_PIXEL, softness);
  const halfMullion = mullion / 2;
  const depth = Math.min(1, mullion / (2 * penumbra));
  const fullyLit = smoothstep(Math.abs(penumbra - halfMullion), penumbra + halfMullion, distance);
  return 1 - depth * (1 - fullyLit);
}

function mullionLight(
  panes: Panes,
  penumbra: number,
  across: number,
  width: number,
  along: number,
  length: number,
): number {
  const columnLight =
    panes.columns > 1
      ? blurredMullionShadow(
          panes.mullion,
          penumbra,
          distanceToInnerLine(across, width, panes.columns),
        )
      : 1;
  const rowLight =
    panes.rows > 1
      ? blurredMullionShadow(
          panes.mullion,
          penumbra,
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

export function hazeAt(lighting: Lighting, point: Point, ramp: RampName): number {
  const lamps = lighting.lamps
    .filter((lamp) => lights(lamp.lights, ramp))
    .reduce((sum, lamp) => sum + (lamp.haze ?? 0) * lampFalloff(lamp, lampReach(lamp, point)), 0);
  const beams = lighting.beams
    .filter((beam) => lights(beam.lights, ramp))
    .reduce((sum, beam) => sum + (beam.haze ?? 0) * beamShapeAt(beam, point), 0);
  return Math.min(1, lamps + beams);
}
