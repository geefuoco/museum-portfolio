# Props and layout (iteration 2)

Owner: agent "props". Files: `src/core/furniture.ts`, `src/core/curiosities.ts`, their tests, and in `src/fixture-room.ts` the prop positions (PEDESTALS, ROPED_PEDESTALS, SIDE_BENCHES, FLOOR_BENCHES, SIGN_STANDS, BARREL_PLANT, RECEPTION_DESK, AVATAR_STANDS_AT), `drawFurniture`, `drawCuriosities`.

## Goal

Props of STYLE-REF: 1px dark warm-brown outline (ref samples about #52301a, not black) on every prop; slim stanchions (2px post, ball top, small round foot, about 15px tall incl. foot); squat wooden pedestals with darker top lip and small brass plaque; benches, sign stands, desk, barrel plant and curiosities sized like the ref. Displays directly below the back-wall windows (pedestal x derived from `WINDOW_CENTRES`). Short shadows falling down-screen.

## Measurements from the ref (native px, 1 native = 4.2 ref px)

- Crown display: pedestal about 21 wide, 25 tall (top face about 11 rows, front about 13), centre x about 57. Stanchions 33 apart, back feet 15 below the pedestal top, front feet 31 below. Stanchion: ball about 3 wide, post 2 wide, foot about 6 wide, about 15 tall.
- Outline colour about #52301a, closest ramp shade is `wood` 0/1. `ink` 1 (current) is near black.

## Plan

1. Outline colour: switch prop outlines from `ink` 1 to `wood` 0.
2. Slim stanchions.
3. Layout under windows from `WINDOW_CENTRES`.
4. Curiosity shapes and sizes.
5. Benches, sign stands, plant, desk sizes; shadows short and down-screen.

## Log

### 2026-12-13, session 2 (resumed)

State found: outline switched to `wood` 0 in furniture and curiosities; stanchion is a 6x15 pattern (2px post, ball, round foot); pedestal 21 wide with brass plaque; displays placed by `belowWindow()` from `WINDOW_CENTRES`; curiosity sprites redrawn smaller. Tests stale (6 failing in furniture/curiosities tests, they assert the old ink outline, bone plaque, old sizes).

`iter2-props-4` (fresh shot) vs ref:

- Checker dither on every pedestal top/front comes from the lighting (on-display lamp band edges + haze), not from prop shapes. Out of props scope.
- Haze washes crown (cushion reads pink), armillary and outlines. Use darker base shades on objects in shafts.
- Skull reads as a cow skull; ref is a T-rex skull with long snout and open toothy jaw on a thin rod.
- Armillary reads as a ship wheel; ref has crossed tilted rings, central ball, pointer, stand.
- Plaque in ref is cream with a thin frame, ours a brass bar.
- Floor benches and desk are clipped by the bottom wall; ref benches sit about y 156, desk top about y 139.

Session 2 steps (all uncommitted):

- Plaque: cream (bone 3/4, bone 1 text line) in a brass 1 frame.
- Crown: 13-wide crown with 3 ball-tipped points, dark wood interior between points, rose gem at centre (row 5), on a 19-wide red cushion with brass tassels. Darker base shades (brass 0-3, velvet 0-3) so the shaft haze leaves it gold on red.
- Skull: T-rex skull facing right (cranium with dark eye socket and nasal hole, long snout, open jaw with upper and lower teeth) on a thin stone rod 3 left of centre and a small stone base.
- Armillary: generated from geometry (thick outer ring, tilted band, centre ball, axis stubs, stand). Outline only on the outer silhouette; inner outlines turned to mush under haze.
- Layout: floor benches y 162 -> 156, desk y 144 -> 139, plant y 166 -> 163 (no longer clipped by the bottom wall); side benches y 105 -> 96.
- Tests updated to the new design (wood 0 outline, 21x26 pedestal, cream plaque in brass frame, new sprite boxes, crown gem at -10, amphora band). 16 pass.

Shots: `iter2-props-5` (layout + crown/skull), `-6`..`-9` (armillary iterations), `-10` latest.

Left / differs from ref:

- Checker dither over every pedestal top and front, even outside the shafts: the on-display spotlight (strength 0.5, all ramps but parquet) sits at a band edge, so the dither covers the whole pedestal. Lighting scope: suggest strength 0 or 1 for `DAYLIGHT_SPOTLIGHT_ON_DISPLAY`, or excluding `wood`.
- Haze still pales objects in shafts (armillary most); ref objects stay saturated.
- Ref curiosities are about 20-30% larger (skull, armillary, crown); ours stay smaller to keep open floor.
- Desk shape is boxy vs the ref's curved L counter; plant fern less feathery.
