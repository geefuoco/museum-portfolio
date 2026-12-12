import type { RampName } from "./palette";

export interface Lamp {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

export interface Lighting {
  ambient: number;
  lamps: readonly Lamp[];
}

export const UNLIT_RAMPS: readonly RampName[] = ["glow"];

export const NIGHT: Lighting = { ambient: -1.5, lamps: [] };
