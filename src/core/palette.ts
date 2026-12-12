export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export const SHADES_PER_RAMP = 5;

export type Shade = 0 | 1 | 2 | 3 | 4;

export const NEUTRAL_SHADE: Shade = 2;

export const RAMP_NAMES = [
  "ink",
  "stone",
  "plaster",
  "wood",
  "brass",
  "velvet",
  "marble",
  "skin",
  "hair",
  "jacket",
  "cloth",
  "foliage",
  "bronze",
  "glow",
  "teal",
  "rose",
] as const;

export type RampName = (typeof RAMP_NAMES)[number];

export interface Material {
  ramp: RampName;
  shade: Shade;
}

function hex(value: string): Rgb {
  const n = Number.parseInt(value.slice(1), 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

function ramp(...shades: [string, string, string, string, string]): readonly Rgb[] {
  return shades.map(hex);
}

export const LAMPLIGHT_RAMPS: Readonly<Record<RampName, readonly Rgb[]>> = {
  ink: ramp("#07070e", "#0e0e1a", "#161626", "#20203a", "#2c2c4a"),
  stone: ramp("#1b1f33", "#2c3450", "#435070", "#6e6672", "#a8957c"),
  plaster: ramp("#3a3040", "#6b5a5e", "#a08c7e", "#cdb99c", "#eee0c0"),
  wood: ramp("#2a1a24", "#4a2c2a", "#74462f", "#a0683a", "#c99a5a"),
  brass: ramp("#3a2a1c", "#6e4a1e", "#a8782a", "#d8a83c", "#f8e070"),
  velvet: ramp("#2a0f24", "#4e1630", "#7e2238", "#b03a3e", "#d8685a"),
  marble: ramp("#3a3a50", "#6e6e86", "#a4a4b8", "#d0d0dc", "#f4f2f0"),
  skin: ramp("#3e2632", "#7a4a48", "#b0765e", "#dca482", "#f6d2aa"),
  hair: ramp("#1e1420", "#3a2228", "#5e3a2e", "#84563a", "#a8784c"),
  jacket: ramp("#0f2230", "#17404a", "#22665e", "#3a9478", "#6cc08e"),
  cloth: ramp("#121224", "#1e2036", "#2e3450", "#465070", "#6a7894"),
  foliage: ramp("#10201e", "#1a3a26", "#2a5a2a", "#4a8034", "#80a84a"),
  bronze: ramp("#1c1c18", "#34362a", "#54563a", "#7a7a4e", "#a8a46a"),
  glow: ramp("#6a4a1e", "#b07a2a", "#e8b040", "#fbe08a", "#fffbe0"),
  teal: ramp("#0c2a34", "#0f4f5a", "#1a8484", "#3cc0b0", "#9cf0d8"),
  rose: ramp("#2e1030", "#5e1a4a", "#a02a6a", "#e0508a", "#ffa0b8"),
};

export function rampIndex(name: RampName): number {
  return RAMP_NAMES.indexOf(name) + 1;
}

export function colourOf(material: Material): Rgb {
  const colour = LAMPLIGHT_RAMPS[material.ramp][material.shade];
  if (!colour) {
    throw new Error(`Ramp ${material.ramp} has no shade ${material.shade}`);
  }
  return colour;
}
