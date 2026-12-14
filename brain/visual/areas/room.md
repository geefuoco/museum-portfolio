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
