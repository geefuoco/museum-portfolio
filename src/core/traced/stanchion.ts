import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
  a: { ramp: "hair", shade: 8 },
  b: { ramp: "hair", shade: 7 },
  c: { ramp: "brass", shade: 1 },
  d: { ramp: "brass", shade: 4 },
  e: { ramp: "brass", shade: 3 },
  f: { ramp: "brass", shade: 2 },
  g: { ramp: "brass", shade: 7 },
  h: { ramp: "brass", shade: 5 },
  i: { ramp: "hair", shade: 6 },
  j: { ramp: "hair", shade: 5 },
  k: { ramp: "brass", shade: 0 },
};

const ROWS: readonly string[] = [
  ".....................",
  ".....................",
  ".....................",
  ".....................",
  ".....................",
  ".........abbcad......",
  "........aaddefa......",
  "........adggheb......",
  "........bdgghdc......",
  "........bahghec......",
  "........bbeeefb......",
  "........babicbb......",
  ".........aaaaa.......",
  ".........jbbbi.......",
  ".........jiaii.......",
  ".........iadbi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........badfi.......",
  ".........bahai.......",
  ".........bahai.......",
  "........biahfiba.....",
  "......aabcadfiiba....",
  ".....aaedafdfbeaaa...",
  ".....aahhefeffdhei...",
  ".....bahhdeeeehhdj...",
  ".....bfdhhdddhhhaj...",
  ".....acfdhhhhhdaii...",
  ".....abibaaaafbiib...",
  "......aaijjjjkjib....",
  ".....................",
  ".....................",
  ".....................",
  ".....................",
];

export const TRACED_STANCHION_SIZE = { width: 21, height: 40 } as const;

export function tracedStanchion(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
