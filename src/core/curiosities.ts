import type { Material } from "./palette";
import type { Shape } from "./raster";
import { pattern, pixel, tones } from "./shapes";

export const CURIOSITY_KINDS = ["crown", "crystal", "skull", "armillary", "amphora"] as const;

export type CuriosityKind = (typeof CURIOSITY_KINDS)[number];

export function isCuriosityKind(name: string): name is CuriosityKind {
  return (CURIOSITY_KINDS as readonly string[]).includes(name);
}

const OUTLINE: Material = { ramp: "ink", shade: 0 };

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
    "....O.....O.....O....",
    "...OGO...OGO...OGO...",
    "...OgOkkkOgOkkkOgO...",
    "...OggOgOgggOgOggO...",
    "...OGggggOxOggggkO...",
    "..OOGgegOxXxOgegkOO..",
    ".OvOGggggOxOggggkOvO.",
    "OvVOhhhhhhhhhhhhkOVvO",
    "OVvvvvvvvvvvvvvvvvVVO",
    "tOVVVVVVVVVVVVVVVVVOt",
    "tORRRRRRRRRRRRRRRRROt",
    "gOrRRRRRRRRRRRRRRRrOg",
    "gOqrrrrrrrrrrrrrrrqOg",
    "G.OOOOOOOOOOOOOOOOO.G",
  ],
  legend: {
    O: OUTLINE,
    k: { ramp: "brass", shade: 1 },
    h: { ramp: "brass", shade: 2 },
    g: { ramp: "brass", shade: 3 },
    G: { ramp: "brass", shade: 4 },
    t: { ramp: "brass", shade: 4 },
    x: { ramp: "velvet", shade: 3 },
    X: { ramp: "rose", shade: 4 },
    e: { ramp: "teal", shade: 3 },
    q: { ramp: "velvet", shade: 0 },
    r: { ramp: "velvet", shade: 1 },
    R: { ramp: "velvet", shade: 2 },
    V: { ramp: "velvet", shade: 3 },
    v: { ramp: "velvet", shade: 4 },
  },
  sparkles: [[19, 3]],
  stars: [
    [6, -4],
    [15, -3],
  ],
};

const CRYSTAL: Sprite = {
  rows: [
    "..........o..........",
    ".........oMo.........",
    "........oMMAo........",
    ".......oWMMAAo.......",
    ".......oMmmAAo.......",
    ".......oMmmAAo.......",
    ".......oMmmAAo.......",
    "..oo...oMmmAAo.......",
    "..oAoo.oMmmAAo...oo..",
    ".oWMAo.oMmmAAo.ooMo..",
    ".oMmAAooMmmAAo.oWMo..",
    "..omAAooMmmAAooMmAAo.",
    "..oMmAooMmmAAoommAo..",
    "..oMmAAoMmmAAoMmAAo..",
    "...ommAoMmmAAommAo...",
    ".o..oMmAoMmmAAoMAo.o.",
    "oMo.oMmAoMmmAAoAAooMo",
    "oMmooMmAoMmmAAoAoomAo",
    ".oMmAoMAoMmmAAoAomAAo",
    ".oMmAAoAoMmmAAooAAAo.",
    "..oaaaoaaaaaaaaoaaao.",
    "...ooooooooooooooo...",
  ],
  legend: {
    ...tones("amethyst", "oaAmM"),
    W: { ramp: "marble", shade: 4 },
  },
  sparkles: [
    [20, 2],
    [18, 14],
  ],
  stars: [[-1, 6]],
};

const SKULL: Sprite = {
  rows: [
    "....OOOOOO..............",
    "..OOWWWWWBOOO...........",
    ".OWWWBBBBBBBBOOOO.......",
    "OWWBOOOBBBBBBBBBBOOO....",
    "OWBOhhhOBOOOOBBBBBBBOO..",
    "OBBOhhhObOhhhOBBBBBBBBO.",
    "OBbOhhhObOhhhhOBBbBBhBBO",
    "ObbkOOObbkOOOObbbbBBBBbO",
    "ObkbbbbbbbbbbbbbbbbbbbkO",
    ".OkkbbbbkkOOOOOOOOOOOOO.",
    ".OkdkkbkOWhWhWhWhWhWhO..",
    "..OdkkkOhhhhhhhhhhhhO...",
    "...OdkkOhhhhhhhhhhhhO...",
    "...OdkkOWhWhWhWhWhWhO...",
    "....OdkbbbbBBBBBBBBBO...",
    ".....OddkkkkkkkkkkkO....",
    "......OOOOOOOOOOOOO.....",
    "..........r.............",
    "..........r.............",
    "..........r.............",
    "..........r.............",
    "..........r.............",
    ".........OOO............",
    "........OnnnO...........",
    "........OOOOO...........",
  ],
  legend: {
    O: OUTLINE,
    d: { ramp: "bone", shade: 0 },
    k: { ramp: "bone", shade: 1 },
    b: { ramp: "bone", shade: 2 },
    B: { ramp: "bone", shade: 3 },
    W: { ramp: "bone", shade: 4 },
    h: { ramp: "ink", shade: 1 },
    r: { ramp: "ink", shade: 1 },
    n: { ramp: "ink", shade: 3 },
  },
  sparkles: [],
};

const ARMILLARY: Sprite = {
  rows: [
    ".......OOOGGGOOO.......",
    ".....OOGGGGOGGGGOO.....",
    "....OGGOOOOhOOOOGGO....",
    "...OGGO....h..h.OGGO...",
    "..OGGO....h...hhhOGGO..",
    "..OGO.....h.hh.h..OgO..",
    ".OGO.....h.h...h..GOgO.",
    ".OGO.....hhhhh.h.GOOgO.",
    ".OGOhhhhhh....hhhGhOgO.",
    "OGGO....h..OO.h.GO.OggO",
    "OGO....hG.OGgOhGO...OgO",
    "OGGO..h.G.OggOGO...OggO",
    ".OgOGGGGG..OOGGGGGGOgO.",
    ".OgOOhOGOGGGGGOOOOOOgO.",
    ".OgOh..G.OOGOG.....OgO.",
    "..OgO..G.GGOG.....OgO..",
    "..OhhOGGGOO.G....OhhO..",
    "...OhhOOG..G....OhhO...",
    "....OhhOOOOGOOOOhhO....",
    ".....OOhhhhOhhhhOO.....",
    ".......OOOhhhOOO.......",
    ".........OggggO........",
    "..........OghO.........",
    "........OOOghOOO.......",
    ".......OgggGggggO......",
    "......OhhhhhhhhhhO.....",
    ".......OOOOOOOOOO......",
  ],
  legend: {
    O: OUTLINE,
    k: { ramp: "brass", shade: 1 },
    h: { ramp: "brass", shade: 2 },
    g: { ramp: "brass", shade: 3 },
    G: { ramp: "brass", shade: 4 },
  },
  sparkles: [],
};

const AMPHORA: Sprite = {
  rows: [
    ".....OOOOOOOOO.....",
    "....OTkkkkkkkdO....",
    ".....OTTLmmddO.....",
    "..OOOOOTLmddOOOOO..",
    ".OmmmmOTLmddOddddO.",
    ".OmOOOOTLmddOOOOdO.",
    ".OmO.OTTLmmddO.OdO.",
    ".OmOOTTLLLmmddOOdO.",
    "..OTTTLLLmmmddddO..",
    ".OTTTLLLmmmmdddddO.",
    ".OTddddddddddddddO.",
    ".OTdLddLddLddLdddO.",
    ".OTdLddLddLddLdddO.",
    "..OTddddddddddddO..",
    "..OTTTLLLmmmddddO..",
    "...OTTLLLmmmdddO...",
    "...OTTLLLmmddddO...",
    "....OTTLLmmdddO....",
    ".....OTTLmmddO.....",
    "......OTLmddO......",
    "......OTLmddO......",
    ".....OTLLmmddO.....",
    "......OOOOOOO......",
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
