import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
  a: { ramp: "parquet", shade: 2 },
  b: { ramp: "parquet", shade: 3 },
  c: { ramp: "parquet", shade: 5 },
  d: { ramp: "parquet", shade: 6 },
  e: { ramp: "parquet", shade: 4 },
};

const ROWS: readonly string[] = [
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "bccccccccccccccccccccccccccccccb",
  "bcdddcccccccccccccccccdcdccccccb",
  "bcccccccdccccccccccccccccccccddb",
  "bcccccccccccddddcdcccccccccccccb",
  "bceeccceccccdddcdddcccccceeeeccb",
  "bccccccccccddddcdddddddcccccccdb",
  "aeeeeeeeeeeeeeeeeeeeeeeeeeeeeeea",
  "abbbbbbbbbbbbbbbbbbbbbbbbabbbbba",
  "abbeeeebeeeeeeeeeebbbbbbbbbbbbba",
  "aeeeeeeeeeeebbbebebbbeeeeeeeeeea",
  "aeeeeeeeeebeeeeeeeeebbbbeeeeeeea",
  "aeeebeeeeeeeeeeeeeeeebeeeeeeeeea",
  "aeeebbbbbbbbbeeeeeeeebbbeeeeeeea",
  "aeeeeeeeeebbbebbeeeeeeeeeeeeeeea",
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "bccccccccccccccccccccccccccccccb",
  "bdddddddcddddddddddddddddddddddb",
  "bddddddddcccccccccccccdddddddddb",
  "bccccccccddcccdddccccccddddddddb",
  "bcccceccccccdcddddcddcccdddddddb",
  "bcccccccccccccdcddccccccdddddddb",
  "bccccccccccccccccccccccccccccccb",
  "abbbbbbbbbbbbbbbbbbbbbbbbbbbbbba",
  "bccccccccccccccccccccccccccccccb",
  "bccccccccccccccccccccccccccdcdcb",
  "bcccccccccccccccccccdddcddccccdb",
  "bcccccccccccccccccccddcccdccccdb",
  "bccccccccccccccddcccccccccddcccb",
  "bccccccccccccccccccccccccccccccb",
];

export const TRACED_PARQUET_ACROSS_SIZE = { width: 32, height: 30 } as const;

export function tracedParquetAcross(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
