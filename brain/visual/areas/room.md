# Area: room shell and floor (agent "room", iteration 2)

## Goal

Match STYLE-REF's room shell and floor: calm oak parquet, 1px warm-brown outlines on the shell, thick dark rim with a lighter bevel and dark void, cream plaster band with windows at the top, panelled wainscot, arch in the middle, side walls and bottom door as in the ref. Exhibit paintings stay on the back wall, smaller and framed, sitting in the composition.

## Files I own

`src/core/architecture.ts` (+test), `src/core/wall-hangings.ts` (+test), `src/core/paintings.ts` if needed, and in `src/fixture-room.ts` only WINDOW_CENTRES, WINDOW_TOP, WINDOW_SIZE, ARCH_SPAN, BACK_WALL, PAINTING_CANVAS, HUNG_PAINTINGS, ROOM_BOUNDS, BOTTOM_DOOR, SIDE_WALL_DEPTH, drawArchitecture, drawHangings.

## Ref measurements (native px = ref px / 4.2)

Tools: `brain/tools/crop.mjs <img> <out> x y w h scale` crops and enlarges; `brain/tools/sample.mjs <img> x,y ...` prints hex colours. Both run with the same LD_LIBRARY_PATH as shoot.sh.

- Void above room ends y ~9. Rim: dark-brown outer line, lighter wood band, very dark inner line; about 3-4 px thick. Rim colours: #794b34 (wood 2), #a37856 (wood 4), inner #321706.
- Plaster band y ~13-30, colour #ccb28d (= plaster 2). Windows touch the ceiling line: x 45-65 for the first, y ~12-27, 2x2 panes, wood frame.
- Wainscot y ~30-44: dark top rail, row of small square inset panels (~5 px, pitch ~8), bottom rail. Floor from y ~45.
- Arch x ~137-183, notch up to y 0 through the void.
- Floor blocks measure 67 ref px = 16 native (not 13-14 as the diagnosis guessed); 4 planks of 4 px; faces ~#a26e44 (parquet 3) with an occasional darker plank (parquet 2); seams ~#835229 (between parquet 0 and 1). Grain is faint short streaks.
- Bottom: floor ends y ~166, rim below; bottom door corridor x ~144-176 with rim returns down to the frame edge.

## Plan

1. Move windows to ref x 55, 107, 212, 264, width 20; back wall to ref proportions (taller if paintings need it).
2. Calm parquet: uniform face tone, rare darker plank, dark seam, faint top-edge highlight, sparse low-contrast grain.
3. Rim as 3-4 px: dark outline, light band, dark inner line. Outline the wainscot, arch and windows in dark warm brown.
4. Paintings: smaller, between windows.

## Log

- iter2-room-0: start state (others' work in progress included).
- iter2-room-1: windows at 55/107/212/264 (width 20, top 13), wall top 13 / wainscot 36 / floor 51, rim profile [0,2,2,4,0], wainscot as one 15-row pattern (rails + small inset panels), calm parquet, outlined windows and side walls. Paintings 24x16 canvas with a 2 px gilt frame and 9x3 plaque, at x 68 and 224 between window pairs.
- 2026-12-13 session 2:
  - Fixed wall-hangings.test.ts to the new frame (border 2, plaque 2 px below frame, worked example: 20x10 canvas -> interior at (2,2), plaque brass at (12,17), height 19).
  - iter2-room-2: Life painting was all dead cells (20 generations on an 8x5 grid). Fixture now hangs `lifePainting(w, h, 6, 93)` (20 live cells on 24x16).
  - iter2-room-3: dark planks 2/10 -> 3/10 (ref floor has more plank variation than the diagnosis said).
  - iter2-room-4: palette parquet 2/3 lightened slightly (#9c663c -> #9e693e, #a87242 -> #ae7a49) to match ref face samples (#b07e4d, #9b683d). Latest.
  - Plaster: ref unlit plaster samples #ccb28d = our plaster 2 already, so I did not darken it; shafts on plaster are subtle in the ref too. Lighting can lower plaster haze instead if wanted.

## Left / differs from ref

- Wall is ~6 px taller than ref (plaster 13-36 vs ref 13-30) so paintings fit; paintings sit tight (about 2 px) between windows.
- Ref arch has a heavier moulding with pilaster capitals; ours is simpler.
- Ref floor seams are slightly softer; ref parquet reads lighter where sunlit.
- Props tests (curiosities, furniture) fail from the props agent's in-progress work, not this area.

# Iteration 3 (agent "room", 640x360, 9 shades)

## Scope

`src/core/architecture.ts` (+test); in `src/fixture-room.ts` only drawArchitecture, its call in fixtureRoomFrame, and the room constants.

## Ref measurements at 640 (native = ref px / 2.1)

- Rim: about 9-10 px from void to floor: darker outer edge, wood 4 band, light bevel (wood 6-7), 1 px dark inner line. Void ink 4. Chamfer 38 (matches).
- Plaster 25-61 in the ref (ours 26-72), shadow band of ~3 px under the ceiling line. Wainscot 61-89 in the ref (28 rows; ours 72-102, 30 rows). Kept our wall height: the figures agent's paintings hang in it.
- Wainscot rows: dark line, cap rail (light top, mid stripe), dark line, field with square inset panels (about 12x13, pitch 16, dark outline, lit top inner row), dark line, light bottom rail, dark bottom line.
- Windows 41x29, touch the ceiling; frame ~3 px, 2x2 panes ~14x8 with 2 px mullion/transom, deep sill at the bottom.
- Arch: block 274-366, top at y 8 (notch through the void, rim wraps it), beam at top, ring ~7 px with groove, keystone 14 wide y 12-24, spandrel inset lines, pilasters 14 wide, capitals 16 wide at y 45-51, inset panel on the shaft, base block 11 rows down to just past the floor line. Opening 288-352, top at y 24.
- Parquet: blocks of 32 px with 4 planks of 8 (7 face + 1 seam). The brief said 3 planks; the ref zoom shows 4 per block. Block seam darker than plank seams. Faces parquet 5-7, faint 1 px grain streaks.

## Plan

1. Convert to native coordinates and 9 shades, draw directly on the frame (drop the bridge for architecture).
2. Redraw every element with the detail above. Then iterate visually (shots iter3-room-<n>).

## Log

- iter3-room-1: architecture converted to native 640 + 9 shades, drawn directly on the frame (`drawArchitecture(frame)`, constants passed without halving). New rim profile [3,4,4,4,4,4,4,6,7,0], 30-row wainscot with 12x13 inset panels at pitch 16, windows with frame/sill/2x2 panes, arch with beam, ring (bisection on an offset ellipse), keystone, spandrel insets, pilasters with capital/inset panel/base, parquet 32 px blocks of 4 planks. Tests rewritten at 640 (9 pass).
- iter3-room-2..4: lighter window frame (7/8), mullions 8/6, frame 3 px (glass inset 5), softer sill; lighter pilaster panel; bigger trapezoid keystone overlapping the opening.
- iter3-room-5: side-wall plaster now starts right under the chamfer (it left a 1 px parquet gap before); chamfer inner dark line is 2 px per row so it reads as a continuous staircase like the ref.
- iter3-room-6: arch body lifted to wood 7 (ref samples #a3714e-#ab784d), ring/capital/base/keystone/pilaster panel one shade lighter.
- iter3-room-7: side-wall wainscot phase = depth, so two wide sheared panels per side wall like the ref (was four narrow ones).
- iter3-room-8 (latest): parquet planks get a light first row and a dark last row (bevelled look), two dark grain streaks, no light streaks. Floor face colours match ref samples (#a67244/#ae7a49).

## Left / differs from ref (iteration 3)

- Back wall still taller than the ref (plaster 26-72 vs ref 25-61; wainscot 30 rows vs 28). Not changed because the figures agent's paintings (y 28, ~46 tall) hang in it. Shrinking it means moving paintings first.
- Arch ring outer edge is a little jagged; ref moulding has softer anti-aliased steps.
- Ref plaster under the window shafts and the wainscot read warmer; that is lighting (haze), not this area.
- Brief said 3 planks per block; ref zoom shows 4 per 32 px block, so 4 were kept.
- Bridge helpers (`fiveShadeLayer`, `half`, `twice`) are still used by the other areas; not removed.

# Iteration 4 (agent "room")

## Ref facts (640 native)

- Plaster 26-60, wainscot 61-88 (28 rows), floor from 89. Wainscot rows sampled at ref x 345/360: light cap top (wood 7), mid cap (5), dark line (2), field (4), raised panels lighter than the field (5-6) with a soft outline (3), light bottom rail (7), dark bottom line (1).
- Vignette: ref floor is darker at the room edges (left 40 px column L 0.363 vs 0.43 centre; bottom 20 px row 0.365 vs 0.45).

## Log

- iter4-room-0: start. openFloor busyness 11/5.8, contrast 0.117/0.075; wainscot 6.9/2.7, 0.153/0.091. Coarse 10.
- iter4-room-1: BACK_WALL {26, 61, 89}; 28-row wainscot [3,7,6,5,4,2,4,4] + 13-row panels (outline 3, face 5, lit top row 6, field 4) + [4,3,7,6,5,5,1]; parquet without plank bevel rows, plank seam 4, block seam 2, faces mostly 6, one short grain streak on half the planks; edge shadow: parquet blocks within 24 px of the left/right/bottom rim one shade darker (block-aligned, so no visible step); arch ring anti-aliased by 4 subsamples per pixel. Paintings: canvas 36x26 (height 26 keeps the tutor potion at 2x), gilt frame border 3 (2 bevel rings, no beads), hung 1 px under the ceiling between window pairs, plaque lands on the wainscot cap rail. Numbers: wainscot 2.3/2.7, 0.101/0.091; openFloor 7/5.8, 0.102/0.075. Coarse 8.
- iter4-room-2: plank seam 3 (planks read better), Life painting seed (20 gens, seed 47) so cells stay alive on the 12x8 grid. openFloor 7.4/5.8, 0.101/0.075; floorRight 4.6/4.9, 0.086/0.078 (pure floor at target; openFloor gap is mostly the spotlight pool). Coarse 7.

## Painting placement (why)

Ref plaster band is plain, but the two Exhibit paintings must stay on the back wall. Between window pairs, top-aligned with the windows, reads as a regular window-painting-window rhythm and leaves the plaster above the wainscot clear. Flanking the arch leaves only 40 px (too small); hanging over the wainscot breaks the ref's clean cap rail. The plaque sits on the cap rail like a museum label.

- iter4-room-3: more plank tone variation like the ref ([6,6,5,6,7,6,5,6,6,4]); numbers unchanged within noise.
- iter4-room-4 (latest): darkest plank face back to 5 so grain (face-1) never matches the plank seam. Tests updated (architecture: new wall rows, raised panels, edge shadow; wall-hangings: 3 px frame worked example). Final: wainscot busyness 2.3/2.7, contrast 0.098/0.091, rgb 154,112,74 vs 153,109,69; openFloor 7.2/5.8, 0.098/0.075 (1.24x, 1.31x), rgb 171,122,75 vs 166,115,67; floorRight 4.6/4.9, 0.085/0.078. Coarse 10 -> 7.

## Left (iteration 4)

- openFloor contrast 1.31x ref: pure floor (floorRight) already matches, so the rest is the spotlight pool (lighting).
- Plaster region numbers stay off because our paintings sit in it (by design) and plaster colour is lighting haze.
- Ref spandrels have lighter triangular inset panels; ref plank faces show a faint light left edge. Not done.
- Vignette is one shade on the outer block column/row; ref left edge is a little darker still (L 0.363 vs ours 0.392).
