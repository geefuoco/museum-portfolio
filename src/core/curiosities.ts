import type { Material } from "./palette";
import type { Shape } from "./raster";
import { pattern, pixel, tones } from "./shapes";

export const CURIOSITY_KINDS = ["crown", "crystal", "skull", "armillary", "amphora"] as const;

export type CuriosityKind = (typeof CURIOSITY_KINDS)[number];

export function isCuriosityKind(name: string): name is CuriosityKind {
  return (CURIOSITY_KINDS as readonly string[]).includes(name);
}

const OUTLINE: Material = { ramp: "wood", shade: 0 };

interface Sprite {
  rows: readonly string[];
  legend: Readonly<Record<string, Material>>;
  sparkles: readonly (readonly [number, number])[];
  stars?: readonly (readonly [number, number])[];
}

function star(x: number, y: number): Shape[] {
  return [
    pixel(x, y, "glow", 4),
    pixel(x - 1, y, "glow", 2),
    pixel(x + 1, y, "glow", 2),
    pixel(x, y - 1, "glow", 2),
    pixel(x, y + 1, "glow", 2),
  ];
}

const CROWN: Sprite = {
  rows: [
    "..OGO...OGO...OGO..",
    "..OgOOO.OgO.OOOgO..",
    "..OgnnGOOgOOGnngO..",
    "..OgGnggGgGggnGgO..",
    "..OggGgggxgggGggO..",
    "..OhgggkxXxkgggkO..",
    "..OhhgggkxkgggkkO..",
    ".OOkhhhhhhhhhhkkOO.",
    "OvVOOOOOOOOOOOOOVvO",
    "OVVVVVVVVVVVVVVVVVO",
    "ORRRRRRRRRRRRRRRRRO",
    "ORRRRRRRRRRRRRRRRRO",
    "OrRRRRRRRRRRRRRRRrO",
    "gOrrrrrrrrrrrrrrrOg",
    "k.OOOOOOOOOOOOOOO.k",
  ],
  legend: {
    O: OUTLINE,
    n: { ramp: "wood", shade: 1 },
    k: { ramp: "brass", shade: 0 },
    h: { ramp: "brass", shade: 1 },
    g: { ramp: "brass", shade: 2 },
    G: { ramp: "brass", shade: 3 },
    x: { ramp: "velvet", shade: 2 },
    X: { ramp: "rose", shade: 4 },
    r: { ramp: "velvet", shade: 0 },
    R: { ramp: "velvet", shade: 1 },
    V: { ramp: "velvet", shade: 2 },
    v: { ramp: "velvet", shade: 3 },
  },
  sparkles: [[17, 1]],
  stars: [
    [5, -3],
    [13, -2],
  ],
};

const CRYSTAL: Sprite = {
  rows: [
    "........o........",
    ".......oWo.......",
    "......oWMAo......",
    ".....oWMMmAo.....",
    ".....oWMmmAo.....",
    ".....oWMmmAo.....",
    ".....oWMmmAo.....",
    ".oo..oWMmmAo..oo.",
    "oWMo.oWMmmAo.oMAo",
    "oMmAooWMmmAooMmAo",
    ".oMmAoWMmmAoMmAo.",
    ".oMmAAoMmmAoMmAo.",
    "..oMmAoMmmAoMAo..",
    "..oMmAoMmmAomAo..",
    "..ooMmoMmmAoAoo..",
    ".oWMooMMmmAooMAo.",
    "oWMmAoMMmmAoMmAAo",
    "oMmAAoWMmmAooMmAo",
    ".oaAaoaaaaaaoaAo.",
    "..ooaaaaaaaaaaoo.",
    "....ooooooooooo..",
  ],
  legend: {
    ...tones("amethyst", "oaAmM"),
    W: { ramp: "marble", shade: 4 },
  },
  sparkles: [
    [16, 2],
    [16, 12],
  ],
  stars: [[-1, 5]],
};

const SKULL: Sprite = {
  rows: [
    "...OOOOOO...............",
    "..OWWWWWWOOOOO..........",
    ".OWWBBBBBWWWWWOOOOO.....",
    "OWBOOOBBBOOBBBBBWWWOOO..",
    "OBOhhhOBOhhOBBBBBBBBBWO.",
    "OBOhhhhOBOhOBBBBBbBBBBBO",
    "ObOhhhOBbOOBBbBBBBBBbbBO",
    "ObbOOObbbbbbbbbbbbbbbbkO",
    "OkbbbbkOWhWhWhWhWhWhWOO.",
    ".OkkbkOhhhhhhhhhhhhhhO..",
    ".OdkkOhWhWhWhWhWhWhO....",
    "..OdkbbbBBBBBBBBBBO.....",
    "...OddkkkkkkkkkkkO......",
    "....OOOOOOOOOOOOO.......",
    "........OrO.............",
    "........OrO.............",
    "........OrO.............",
    ".......OOrOO............",
    "......OnnnnnO...........",
    "......OOOOOOO...........",
  ],
  legend: {
    O: OUTLINE,
    d: { ramp: "bone", shade: 0 },
    k: { ramp: "bone", shade: 1 },
    b: { ramp: "bone", shade: 2 },
    B: { ramp: "bone", shade: 3 },
    W: { ramp: "bone", shade: 4 },
    h: { ramp: "wood", shade: 0 },
    r: { ramp: "stone", shade: 2 },
    n: { ramp: "stone", shade: 1 },
  },
  sparkles: [],
};

const ARMILLARY: Sprite = {
  rows: [
    "........OOOOOOO.O......",
    ".......OGGGGGGGOgO.....",
    "......OGGLLLLLGgO......",
    ".....OGLL.....GGgO.....",
    "....OGLL......hGGgO....",
    "...OGGL....hhhh.GggO...",
    "...OGL...hhh.....GgO...",
    "...OGL.hhhLGG...LGgO...",
    "...OGLhh..GLg..LLGgO...",
    "...OGLh...gghLLL.GgO...",
    "...OGL.....LLL...GgO...",
    "...OGGL.LLLL....GggO...",
    "....OGGGL......GGgO....",
    ".....OgGG.....GGgO.....",
    "......OggGGGGGggO......",
    ".....OgOgggggggO.......",
    "......O.OOOOOOO........",
    "..........OgO..........",
    "..........OhO..........",
    ".........OOgOO.........",
    "........OgGGggO........",
    ".......OhhhhhhhO.......",
    "........OOOOOOO........",
  ],
  legend: {
    O: OUTLINE,
    h: { ramp: "brass", shade: 1 },
    g: { ramp: "brass", shade: 2 },
    G: { ramp: "brass", shade: 3 },
    L: { ramp: "brass", shade: 4 },
  },
  sparkles: [],
};

const AMPHORA: Sprite = {
  rows: [
    "....OOOOOOO....",
    "...OTLLmmddO...",
    "....OOTLmdOO...",
    "..OO.OTLmdO.OO.",
    ".OmdOOTLmdOOdmO",
    ".OmOTTLLmmddOdO",
    "..OTTLLmmmddO..",
    ".OTdddddddddkO.",
    ".OTdLdLdLdLdkO.",
    ".OTdddddddddkO.",
    ".OTTLLLmmmmddO.",
    "..OTLLLmmmddO..",
    "..OTLLmmmmddO..",
    "...OTLLmmddO...",
    "....OTLmmdO....",
    ".....OLmdO.....",
    ".....OLmdO.....",
    "....OTLmddO....",
    "....OOOOOOO....",
  ],
  legend: {
    O: OUTLINE,
    ...tones("terracotta", "kdmLT"),
  },
  sparkles: [],
};

const SPRITES: Readonly<Record<CuriosityKind, Sprite>> = {
  crown: CROWN,
  crystal: CRYSTAL,
  skull: SKULL,
  armillary: ARMILLARY,
  amphora: AMPHORA,
};

export function curiositySize(kind: CuriosityKind): { width: number; height: number } {
  const { rows } = SPRITES[kind];
  return { width: Math.max(...rows.map((row) => row.length)), height: rows.length };
}

export function curiosityShapes(kind: CuriosityKind): Shape[] {
  const sprite = SPRITES[kind];
  const { width, height } = curiositySize(kind);
  const left = -Math.floor(width / 2);
  const top = -height;
  return [
    pattern(left, top, sprite.rows, sprite.legend),
    ...sprite.sparkles.map(([x, y]) => pixel(left + x, top + y, "glow", 4)),
    ...(sprite.stars ?? []).flatMap(([x, y]) => star(left + x, top + y)),
  ];
}
