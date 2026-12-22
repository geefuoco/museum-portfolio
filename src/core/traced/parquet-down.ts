import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
  a: { ramp: "parquet", shade: 2 },
  b: { ramp: "parquet", shade: 3 },
  c: { ramp: "parquet", shade: 1 },
  d: { ramp: "parquet", shade: 5 },
  e: { ramp: "parquet", shade: 6 },
  f: { ramp: "parquet", shade: 4 },
};

const ROWS: readonly string[] = [
  "aaabbbbaaaaaaaaaaaaaaaacaaaaaaac",
  "bddeeeebfffffffbbdddddfbfededdeb",
  "bddeeeebfdddfffbbddddddbfededdeb",
  "bddeeedbfdffffdbbddddddbfededdeb",
  "bdddeedbffffffdbbddddddbfededdeb",
  "bdddeedbfffdffdbbddddddbfededdeb",
  "bdddeedbbffddbfbbddddddbfededdeb",
  "bddddedbbfffdffbbddddddbfedeeeeb",
  "bddddedbffbfdffbbddddddbfedeeeea",
  "bddddeebffbfdffbbddddddbfeeeeeea",
  "bddddeebffffdffbbddddddbfeedeeea",
  "bdeddeebfffffffbbddddddbfeddeeeb",
  "beeddeebfffffffbbddddddbfeeeeeeb",
  "beeddeebbfffbffbbddddddbfeeeeeeb",
  "beeddeebbfffbfdbbddddddbfeeeedeb",
  "beedddebbfffbfdbbdddfddbfeeeedea",
  "bddddeebbfdfbffbbddffddbfeeeedea",
  "bddeddebbffffffbbddffddbfeeeedeb",
  "bdddddebbfdffbfbbddffddbfeeeedeb",
  "bddddddbbfdffbdbbddffddbfeeeddeb",
  "bdddddebbffffbdbbdffdddbfeeedeeb",
  "bdddfdebbffffffbbdffdddbfedeeeeb",
  "bddddddbbffffffbbdfddddbfeddeeeb",
  "bddddddbbffffdfbbdffdddbfeddeeeb",
  "bdddddebbfbfddfbbdffdddbfeeeeeeb",
  "bddddddbbfbffdfbbdffdfdbfeddeeeb",
  "bddddddbbfbffffbbdffdfdbfeeeeeeb",
  "bddddddbbffffffbbdffdfdbfeeeeeeb",
  "bddddddbbffffffbbddddddbfeeeedeb",
  "bdfddddbbffffffbbddffffbfddddddb",
];

export const TRACED_PARQUET_DOWN_SIZE = { width: 32, height: 30 } as const;

export function tracedParquetDown(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
