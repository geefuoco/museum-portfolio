# Measurements vs STYLE-REF

Tool: `LD_LIBRARY_PATH=$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu node brain/tools/compare.mjs <shot.png> references/STYLE-REF.jpeg`. Both images are scaled to 640x360. Per region: mean rgb, lightness, saturation, contrast (lightness std dev) and busyness (mean abs difference between horizontal neighbours, i.e. edge density). Plus a coarse whole-frame difference (20px cells). Note the reference is a smooth JPEG illustration, so some extra busyness in hard-edged pixel art is expected; aim for within about 1.3x.

## Iteration 3 final (iter3-integrate-2), 2026-12-13

| region                           | L ours/ref  | S ours/ref  | contrast    | busyness  |
| -------------------------------- | ----------- | ----------- | ----------- | --------- |
| frame                            | 0.43/0.41   | 0.409/0.403 | 0.166/0.142 | 8.3/5.3   |
| plaster (includes our paintings) | 0.543/0.666 | 0.493/0.442 | 0.26/0.106  | 17.9/5.1  |
| wainscot                         | 0.496/0.435 | 0.392/0.405 | 0.153/0.091 | 6.9/2.7   |
| openFloor                        | 0.477/0.457 | 0.45/0.453  | 0.117/0.075 | 11/5.8    |
| shaftAir                         | 0.689/0.533 | 0.47/0.401  | 0.086/0.042 | 4.8/1.8   |
| shaftFloor                       | 0.531/0.504 | 0.498/0.539 | 0.164/0.103 | 27.5/12.4 |

Coarse difference: 10.

**Finding:** average colour already matches (frame and floor rgb within a few units). The iteration 3 review guessed colour was the problem; the numbers say it is not. The gap is **texture**: ours is about 2x busier on floor and wainscot (hard plank edges, grain), and the shafts wash toward cream (too light, too high contrast) where the ref is golden and smooth. The back wall layout also differs (our paintings sit in the ref's plain plaster band).

## Iteration 4 final (iter4-integrate-1), 2026-12-14

| region                              | L ours/ref  | S ours/ref  | contrast    | busyness |
| ----------------------------------- | ----------- | ----------- | ----------- | -------- |
| frame                               | 0.42/0.41   | 0.408/0.403 | 0.156/0.142 | 7.1/5.3  |
| wainscot                            | 0.447/0.435 | 0.385/0.405 | 0.098/0.091 | 2.3/2.7  |
| openFloor                           | 0.481/0.457 | 0.439/0.453 | 0.099/0.075 | 7.2/5.8  |
| shaftAir                            | 0.543/0.533 | 0.381/0.401 | 0.043/0.042 | 1.9/1.8  |
| shaftFloor (moved to 196,100,36,30) | 0.568/0.542 | 0.437/0.419 | 0.025/0.028 | 3.2/2.5  |

Coarse difference: 7 (was 10). Plaster stays off on purpose (paintings hang in it).
