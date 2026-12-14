import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
  a: { ramp: "wood", shade: 3 },
  b: { ramp: "wood", shade: 4 },
  c: { ramp: "plaster", shade: 0 },
  d: { ramp: "plaster", shade: 4 },
  e: { ramp: "plaster", shade: 5 },
  f: { ramp: "plaster", shade: 2 },
  g: { ramp: "wood", shade: 5 },
  h: { ramp: "plaster", shade: 3 },
  i: { ramp: "wood", shade: 2 },
  j: { ramp: "wood", shade: 6 },
  k: { ramp: "plaster", shade: 8 },
  l: { ramp: "wood", shade: 7 },
  m: { ramp: "wood", shade: 8 },
  n: { ramp: "plaster", shade: 6 },
  o: { ramp: "plaster", shade: 7 },
  p: { ramp: "plaster", shade: 1 },
};

const ROWS: readonly string[] = [
  "aabbacdeeeeeeeeeeeefgcfeeeeeeeeeeeehcbbai",
  "abgjgfkkkkkkkkkkkkkelmnkkkkkkkkkkkkocggga",
  "abgjgfkkkkkkkkkkkkkelpnkkkkkkkkkkkkopjjga",
  "abglgfkkkkkkkkkkkkknmpokkkkkkkkkkkkopjjga",
  "bbgljhkkkkkkkkkkkkknmpokkkkkkkkkkkkopljga",
  "bbgmlhkkkkkkkkkkkkknmpokkkkkkkkkkkkopllga",
  "bbgmlhkkkkkkkkkkkkknmpokkkkkkkkkkkkofllga",
  "bbjmmdkkkkkkkkkkkkknmfokkkkkkkkkkkkofmlga",
  "bbjmmdokkkkkkkkkkkknmfokkkkkkkkkkkkofmlga",
  "bglmmfddddeeeeeeeeehmmdeeeeeeeddddddmmlgb",
  "bglmmmmmmmmmmmmmhmmmmmmhhhhhmmmmmmmmmmmjb",
  "bglmmlllllllmmlmmmlmmmmmmmmmmmmmlllllmmjb",
  "bgmmmhooooooooooooodmmeoooooooooooonfmmlb",
  "bjmmmdkkkkkkkkkkkkknmmokkkkkkkkkkkkkhmmlb",
  "bjmmmekkkkkkkkkkkkknmmokkkkkkkkkkkkkhmmlb",
  "gjmmmekkkkkkkkkkkkknmmokkkkkkkkkkkkkhmmmg",
  "gjmmmekkkkkkkkkkkkknmmokkkkkkkkkkkkkhmmmg",
  "glmdmekkkkkkkkkkkkknmmokkkkkkkkkkkkkhhmmg",
  "glmdmekkkkkkkkkkkkknmfokkkkkkkkkkkkkdhmmg",
  "jlmdfekkkkkkkkkkkkknmfokkkkkkkkkkkkkdmmmj",
  "lmmmmdkkkkkkkkkkkkkemfnkkkkkkkkkkkkohmmmj",
  "lmmmmhdeeeeeeeeeeeedmmdeedddddddededhmmml",
  "mmmmmddddddeeeeeeeedmmdeeeeeeeeeeeeddmmml",
  "mmmmmdddeeeeeeeeenndmhdeeeeeeeeeeeeedmmml",
  "mmmmmmmmmmmhhhhhhhhmmmhhhhhhhhhhmmmmmmmml",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "hmffffffffffhhfhhhhhhhhhhhfffffffffffffmf",
];

export const TRACED_WINDOW_SIZE = { width: 41, height: 29 } as const;

export function tracedWindow(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
