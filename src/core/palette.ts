export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export const SHADES_PER_RAMP = 9;

export type Shade = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const NEUTRAL_SHADE: Shade = 4;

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
  "parquet",
  "bone",
  "amethyst",
  "terracotta",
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

function between(dark: Rgb, light: Rgb): Rgb {
  return {
    r: Math.round((dark.r + light.r) / 2),
    g: Math.round((dark.g + light.g) / 2),
    b: Math.round((dark.b + light.b) / 2),
  };
}

function ramp(...keys: [string, string, string, string, string]): readonly Rgb[] {
  const colours = keys.map(hex);
  return colours.flatMap((colour, index) => {
    const next = colours[index + 1];
    return next ? [colour, between(colour, next)] : [colour];
  });
}

export const LAMPLIGHT_RAMPS: Readonly<Record<RampName, readonly Rgb[]>> = {
  ink: ramp("#1a110d", "#2a1c16", "#39261f", "#4a3226", "#5e4030"),
  stone: ramp("#2e2a28", "#4a4542", "#6a6460", "#948c84", "#c4bab0"),
  plaster: ramp("#8a7258", "#b09a78", "#ccb28d", "#dcc59e", "#f0e2c0"),
  wood: ramp("#3a2418", "#5a3826", "#7a4e33", "#93623b", "#b07d4f"),
  brass: ramp("#5a3c18", "#8a6224", "#b88a34", "#e0b84a", "#fbe48a"),
  velvet: ramp("#4a1416", "#7a2020", "#a8302a", "#c8483a", "#e07060"),
  marble: ramp("#8a8070", "#b8ae98", "#d8d0bc", "#ece6d4", "#fffaf0"),
  skin: ramp("#6a3a2a", "#a0604a", "#d08e6a", "#f0b890", "#fcdcbc"),
  hair: ramp("#24160f", "#3e2618", "#5c3a22", "#7e5430", "#a47444"),
  jacket: ramp("#163050", "#21507e", "#3474b0", "#5096d0", "#88bce6"),
  cloth: ramp("#161c2a", "#232e44", "#33425e", "#4a5e80", "#7088a8"),
  foliage: ramp("#1e3a20", "#2e5a2a", "#44803a", "#66a048", "#98c464"),
  bronze: ramp("#1c1c18", "#34362a", "#54563a", "#7a7a4e", "#a8a46a"),
  glow: ramp("#b08850", "#d8b070", "#f0d498", "#fbe8b8", "#fff8e0"),
  teal: ramp("#0c2a34", "#0f4f5a", "#1a8484", "#3cc0b0", "#9cf0d8"),
  rose: ramp("#2e1030", "#5e1a4a", "#a02a6a", "#e0508a", "#ffa0b8"),
  parquet: ramp("#7a4c30", "#8c5a36", "#9e693e", "#ae7a49", "#bc8f58"),
  bone: ramp("#6a5a44", "#9a8a6a", "#c8b890", "#e4d8b4", "#f8f0d8"),
  amethyst: ramp("#3a2058", "#5e3a8a", "#8a5cc0", "#b08ae0", "#e0c8ff"),
  terracotta: ramp("#5a2a18", "#8a4228", "#b8603a", "#d8845a", "#f0b088"),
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
