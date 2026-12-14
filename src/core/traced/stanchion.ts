import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
  a: { ramp: "hair", shade: 4 },
  b: { ramp: "hair", shade: 8 },
  c: { ramp: "brass", shade: 4 },
  d: { ramp: "brass", shade: 3 },
  e: { ramp: "brass", shade: 2 },
  f: { ramp: "brass", shade: 7 },
  g: { ramp: "brass", shade: 5 },
  h: { ramp: "hair", shade: 7 },
  i: { ramp: "hair", shade: 6 },
  j: { ramp: "brass", shade: 1 },
};

const ROWS: readonly string[] = [
  "....aaaaaa...",
  "...abccdea...",
  "...acffgda...",
  "...acffgca...",
  "...abgfgda...",
  "...ahdddea...",
  "...abhijha...",
  "....abbba....",
  "....ahhha....",
  "....aibia....",
  "....abcha....",
  "....abcea....",
  "....abcea....",
  "....abcea....",
  "....abcea....",
  "....abcea....",
  "....abcea....",
  "....abcea....",
  "....abcea....",
  "....abcea....",
  "....abgba....",
  "....abgba....",
  "...aibgeiaa..",
  ".aahjbceiiha.",
  "abdcbecehdbba",
  "abggdedeecgda",
  "abggcddddggca",
  "aecggcccgggba",
  "ajecgggggcbia",
  "ahihbbbbehiia",
  ".aaaaaaaaaaa.",
];

export const TRACED_STANCHION_SIZE = { width: 13, height: 31 } as const;

export function tracedStanchion(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
