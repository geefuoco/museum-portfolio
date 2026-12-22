import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
  a: { ramp: "wood", shade: 7 },
  b: { ramp: "wood", shade: 6 },
  c: { ramp: "wood", shade: 5 },
  d: { ramp: "wood", shade: 4 },
  e: { ramp: "wood", shade: 3 },
  f: { ramp: "wood", shade: 2 },
};

const ROWS: readonly string[] = [
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbcbbbbb",
  "cccccccccccccccccccccccccccddccdc",
  "eeeeeeeeeeeffffffffffffffffffffff",
  "dedeeedeeeeeeeeeeeeeeeeeeeeeeeeee",
  "ddddddddddddddddddddddddddddddddd",
  "ccccccccccccccccccccccccccccccccc",
  "ccddddddddddecccccddddddddddedccc",
  "cddcbbbbbbbcecccccddbbbbbbbbddccc",
  "ccdcbbbbcbbcecccccddbbbbbbbbddccc",
  "ccdcccccccccecccccddbcccccccddccc",
  "ccdcccccccccecccccddbbccccccddccc",
  "cddcccccccccecccccddbbccccccddccc",
  "cddcccccccccecccccddbcccccccddccc",
  "cddcccccccccecccccddbbccbcccddccc",
  "cddcccccccccecccccddcbccccccddccc",
  "cddcccccccccecccccddccccccccddccc",
  "cdddccccccccecccccddccccccccddccc",
  "cdeeeeeeeeeeecccccdeeeeeeeeeedccc",
  "ccddcccccccddccccccdddcddddddcccc",
  "ccccccccccccccccccccccccccccccccc",
  "eeeddedddddddeeeeeeeeeeeeeeeeeddd",
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "ddddddddddddddddddddddddddddddddd",
  "ddddddddddddddddddddddddddddddddd",
  "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  "eefffffffffffffffffffffffffffffff",
];

export const TRACED_WAINSCOT_SIZE = { width: 33, height: 28 } as const;

export function tracedWainscot(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
