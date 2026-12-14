import type { Material } from "../palette";
import type { Shape } from "../raster";

const LEGEND: Readonly<Record<string, Material>> = {
  a: { ramp: "hair", shade: 6 },
  b: { ramp: "wood", shade: 4 },
  c: { ramp: "wood", shade: 6 },
  d: { ramp: "hair", shade: 4 },
  e: { ramp: "wood", shade: 5 },
  f: { ramp: "wood", shade: 2 },
  g: { ramp: "hair", shade: 5 },
  h: { ramp: "wood", shade: 3 },
  i: { ramp: "wood", shade: 8 },
  j: { ramp: "wood", shade: 7 },
  k: { ramp: "hair", shade: 8 },
  l: { ramp: "hair", shade: 3 },
  m: { ramp: "wood", shade: 1 },
  n: { ramp: "hair", shade: 2 },
  o: { ramp: "ink", shade: 8 },
};

const ROWS: readonly string[] = [
  "...................................................................",
  "...................................................................",
  "...................................................................",
  "...................................................................",
  "....abbbbc..................................................bbbbb..",
  "....deebdfddddffdddddfdddddddddddddddddddddddddddddddddddddffgbbh..",
  "....giijbbeeeeeeeeeeeecccccccceeeeeeeeeceeeeeeceeceeeeeecccebjiie..",
  "....gijcecjjjjjjjjjjikjjjjjjjjjjjjjjjjjjjjjkjjjjjjjjjjjjjjjcbjkke..",
  "....gijcecjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjcbjiie..",
  "....gijceecccccjjccjjjjkkkkjjcccccccccjjjjjjjkjjjjcccjjcccccbjjie..",
  "....hijcecjjjijjjjjjjkkkkkkjjjjjjjjjjjjjjjjjjjjjkjjjjjjjjjjcajjje..",
  "....hijjecjkkijjjjjjjkkkkkkkkjjjjjjjjjjjjjjjjjkjjkjjikjjjjjcejjje..",
  "....gijjecjjjjjjccjjjkjjjjjjjjjjjjjjjjjjjjjjjkjjjjjjjjjjjjjcajjje..",
  "....gijcecjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjcbjije..",
  "....gijjeecccccccccccccccjjjjjjjjjjjjjjjkjkjjcccccccccccccccajiie..",
  "....gijjecjjjjjjjjjjjjjjjjjjkjjjjjjjjjjjkkjjjjjjjjjjjjjjjjjcajiie..",
  "....gijjejiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiijajiie..",
  "....hceebecjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjcbeccb..",
  "....dbbhdhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbhbbbh..",
  "....fbhhfffhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhfhhhh..",
  "....lmmmmmmmllllllllllfffffffffffffffffffffffffllllllllfffflmmmml..",
  "....hnffmmoffffffffffffhhhhhhhhhhhhhhhhhhhhhfffffffffffhhhhfmffmf..",
  "....gmhhfmmmmmmmmmmmmmlffffffffffffffffffflllllllmmlllfffffmfhhff..",
  "....hmhhfmffflmffffffmlffffffffffffffffffffffffffffffffffffmfhbff..",
  ".....mhhfl.................................................ffhbhf..",
  ".....mhhff.................................................hfhbff..",
  ".....mhhdf.................................................hfhbff..",
  ".....mhbhf.................................................hfhbff..",
  ".....nffld.................................................hmmmmf..",
  ".....lllfh.................................................bflmlh..",
  "...................................................................",
  "...................................................................",
];

export const TRACED_BENCH_SIZE = { width: 67, height: 32 } as const;

export function tracedBench(): Shape {
  return { kind: "pattern", x: 0, y: 0, rows: ROWS, legend: LEGEND };
}
