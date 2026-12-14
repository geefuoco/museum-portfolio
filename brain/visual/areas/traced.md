# Traced objects

Each object is traced from references/STYLE-REF.jpeg with `brain/tools/trace.mjs` and drawn as a pattern Shape from `src/core/traced/<name>.ts`. Boxes are in reference px (1344x756), polygons in result px. Anchors are the offset of the pattern's top-left from the object's base point. Scores: `brain/tools/score.mjs <shot> <ref box> <ours box>`; before is the hand-drawn version in `shots/curios-trace-0.png`.

## Curiosities

Owner: trace-curiosities agent. Final shot `shots/curios-trace-final.png`. Crown was done earlier (see LOG): SSIM 0.42 -> 0.84.

### Skull

- Box 838,212,104,104 (skull and its rod; result 50x50). Keep `ink,bone,hair,stone`.
- Polygon "11,3 13,2 18,2 19,3 22,3 24,3 27,3 28,5 30,7 31,8 34,9 36,10 37,11 40,12 42,13 45,14 46,15 46,17 47,18 47,25 45,27 44,30 36,30 34,31 36,33 37,34 39,35 40,36 42,37 42,39 40,40 39,42 38,44 30,44 26,42 24,40 21,39 20,38 20,50 16,50 16,38 13,38 12,37 10,35 8,33 7,31 6,29 5,27 4,26 4,10 6,8 8,6 10,4"
- Anchor x -22, y -50 (rod foot at y -1, rod at x -6..-4, skull off-centre to the right as in the ref). Contact shadow kept.
- Ours box 402,103,50,50. SSIM 0.423 -> 0.845 (shot skull-trace-1), 0.884 in the final shot. Colour diff 42.6 -> 14.4.
- Holes in the ref read as bone 0 and ink, not hair; hair 5-8 only picks up the parquet fringe and the gaps between teeth.

### Armillary

- Box 1060,204,84,100 (sphere, pointer, stand; result 40x48). Keep `ink,brass,hair,wood`.
- Polygon "14,4 17,3 25,3 28,4 31,6 33,4 35,2 38,1 39,2 38,4 36,6 34,7 35,9 36,11 37,15 39,16 40,18 40,22 37,24 36,27 34,29 32,31 29,33 26,34 26,39 29,40 31,42 31,46 28,48 16,48 13,46 13,42 15,40 19,39 19,34 15,33 11,33 9,35 8,34 8,29 5,24 2,22 1,19 3,16 6,15 8,12 9,9 11,6"
- Opaque: the gaps between the rings carry the ref's background as wood/hair shades. Anchor x -21, y -48 (foot bottom at y -1, stand centred).
- Ours box 507,92,40,48. SSIM 0.299 -> 0.701 (shot armillary-trace-3), colour diff 32.5 -> 16.6.
- Rejected: holes carved by hue (keep ink,brass,hair, transparent gaps) 0.402, rings broke up and read orange (armillary-trace-1). Keep with `parquet` 0.676 but lit brass snapped to parquet, which takes the air haze and washes out (armillary-trace-2). Adding `bronze` gave green highlights.

### Amphora

- Box 1064,404,80,100 (result 38x48). Keep `ink,terracotta,hair`.
- Polygon (handle holes cut with zero-width slits, even-odd): "12,5 27,5 28,7 28,10 27,12 30,13 33,14 34,16 31,16 28,16 28,20 31,20 31,16 34,16 34,21 33,24 32,26 32,30 31,32 29,35 28,38 27,41 27,44 25,47 15,47 13,45 12,41 11,38 10,35 8,32 7,30 6,27 6,24 5,22 4,20 4,16 8,16 8,20 11,20 11,16 8,16 4,16 5,14 7,13 11,12 12,10"
- Anchor x -19, y -47 (foot bottom at y -1, centred). Contact shadow kept.
- Ours box 509,180,38,48. SSIM 0.370 -> 0.606 (shot amphora-trace-1), 0.634 in the final shot. Colour diff 31.0 -> 21.2.

### Crystal

- Box 394,330,100,104 (cluster without sparkles; result 48x50). Keep `ink,amethyst`.
- Polygon "22,6 24,4 27,4 29,7 31,9 32,11 34,12 34,21 36,20 39,19 41,20 42,22 42,28 41,30 40,36 39,40 38,43 37,46 34,48 32,49 16,49 13,48 11,46 11,43 10,40 9,36 8,30 6,27 6,20 8,18 11,18 12,20 15,22 16,12 17,11 19,9"
- Anchor x -24, y -49 (dark foot at y -1, centred). Sparkles drawn with `star` at the ref's spots: (-21,-35,2), (20,-35,2), (-12,-44,1), (14,-40,1).
- Ours box 191,153,48,50. SSIM 0.202 -> 0.717 (shot crystal-trace-1), colour diff 37.3 -> 22.9.
- Rejected: adding `rose,jacket` for the ref's pink and blue tints left coloured specks along the edge.

### Notes for the tracer

- Polygon interiors are always opaque, so objects with see-through gaps (armillary rings) cannot be traced with transparent holes. Even-odd slits work for a few big holes (amphora handles), but a flag that drops interior pixels by hue or by distance to `--drop` ramps inside the polygon would help. Plain nearest-ramp dropping fails for lit brass, which sits closer to plaster/parquet than to brass.
- Edge pixels mix the ref's dark outline with the background, so they snap to light hair (orange fringe). An option to darken or drop the outer ring of the polygon would clean that up.

## Furniture

Owner: trace-furniture agent. All traces from `references/STYLE-REF.jpeg` with `brain/tools/trace.mjs` (box in reference px, polygon in result px). Score: `brain/tools/score.mjs <shot> ref ours`; "before" is the hand-drawn piece in the same box. Code: `src/core/furniture.ts` (each function keeps its signature and anchor), data in `src/core/traced/`. Shots: `furn-trace-0` (baseline) .. `furn-trace-7` (all wired).

| Piece                                          | Box             | Keep                                        | Polygon                                                                                                           | Anchor                 | SSIM before -> after (colour diff)                                                  | Score boxes (ref / ours)        | Shot             |
| ---------------------------------------------- | --------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------- | ------------------------------- | ---------------- |
| Reception desk (`desk`)                        | 746,584,124,110 | wood,ink,stone,marble,bone                  | `8,2 30,2 30,21 36,21 36,18 49,18 49,21 57.5,21 57.5,50 8,50 2,45 2,8`                                            | trace (2,2) on topLeft | 0.614 -> 0.875 (22.1 -> 9.3)                                                        | 750,588,118,101 / 358,278,57,49 | furn-trace-1     |
| Barrel fern, leaves (`fern`)                   | 50,565,115,130  | foliage, `--drop parquet,wood` (no polygon) | none                                                                                                              | same offset as barrel  | 0.313 -> 0.712 (25.9 -> 15.3), leaves+barrel together                               | 62,577,96,113 / 30,273,46,54    | furn-trace-2     |
| Barrel fern, barrel (`fern-barrel`)            | 50,565,115,130  | wood,hair,ink,stone,foliage                 | `16,38 41,38 41,49 40,53 37,57 33,59.3 23,59.3 19.5,57.5 17,54 16,50`                                             | trace (28,58) on foot  | (see above)                                                                         |                                 | furn-trace-2     |
| Floor bench (`bench`), left empty bench        | 240,628,140,66  | wood,hair,ink                               | `4,4 10,4 10,5 60,5 60,4 65.3,4 65.3,30 59.5,30 59.5,24.5 10.5,24.5 10.5,30 5,30 5,24.5 4,24.5`                   | trace (35,17) on at    | 0.451 -> 0.909 (19.1 -> 8.1)                                                        | 248,636,128,54 / 117,299,61,26  | furn-trace-3     |
| Side bench (`side-bench`), left wall           | 64,360,64,134   | wood,hair,ink                               | `5,3.5 26,3.5 26,51 25,51 25,60 20,60 20,55 11,55 11,60 6,60 6,51 5,51`                                           | trace (16,24) on at    | 0.608 -> 0.942 (17.8 -> 6.4)                                                        | 75,366,45,122 / 35,171,21,57    | furn-trace-3     |
| Sign stand (`sign`), left one                  | 266,506,56,80   | wood,hair,ink,stone,marble,bone             | `4,4 24,4 24,20 16,20 16,27 17,27 17,28 19,28 20,29 20,34 19,35 9,35 8,34 8,29 9,28 12,28 12,27 13,27 13,20 4,20` | trace (14,34) on foot  | 0.649 -> 0.926 (35.5 -> 13.3)                                                       | 274,514,44,64 / 130,258,21,31   | furn-trace-4     |
| Pedestal (`pedestal`), skull pedestal          | 826,280,114,124 | wood,hair,ink,brass,bone                    | `5,5 50,5 50,30.5 47,30.5 47,48 50,48 50,55.5 5,55.5 5,48 8,48 8,30.5 5,30.5`                                     | trace (27,27) on at    | 0.439 -> 0.668 (26.8 -> 16.8); 0.659 after the plaque fix (kept, reads as a plaque) | 837,291,97,105 / 402,140,46,51  | furn-trace-5, -6 |
| Stanchion (`stanchion`), armillary front right | 1150,320,44,84  | brass,ink,hair                              | `9.5,5 14.5,5 15.5,6.5 15.5,11 14.5,12 14.5,27 17,28 18,30 18,34 17,36 6,36 5,34 5,30 7,28 9,27 9,12 8,11 8,6.5`  | trace (11,35) on foot  | 0.342 -> 0.571 (37.2 -> 24.7)                                                       | 1160,330,27,65 / 555,157,13,31  | furn-trace-7     |

All kept (every SSIM improved).

Notes:

- Fern: one polygon cannot separate jagged leaves from the floor, so it is two traces drawn barrel first, leaves on top. Leaves are colour-keyed (`--drop parquet,wood`), which also drops the soil; the barrel trace carries the soil.
- Pedestal: every ref pedestal has something in front (ropes, skull jaw, a visitor). The skull pedestal was traced, then post-processed by a one-off script (not in the repo): cells rows 5-10 cols 20-27 and rows 11-16 cols 20-25 (jaw and skull rod) copied from col 19 of the same row; cols 28-50 mirrored from the left half (col c takes col 55-c) to drop the jaw and the visitor at the bottom right; plaque interior rows 34-38 cols 22-33 set to bone 6 with text rows 35 (cols 24-31) and 37 (cols 25-30) bone 4, because wood 8 made the plaque read as an empty frame. The shadow ellipse on the top face stays (curiosities stand in it; `pedestalTop` unchanged at anchor y - 11). Size is now 46x50 (was 43x52); foot row unchanged (anchor y + 27).
- Stanchion: now 31 rows (`STANCHION_HEIGHT` 31, `ROPE_BELOW_TOP` 10, so ropes sit where they did). Ropes still meet the posts; checked in furn-trace-7. The thin post blends with the floor when downsampled, so its edge is hair 6-8 rather than a dark outline, and it reads paler in the spotlight pools.
- Traced furniture has no `ink` outline; shadows in fixture-room.ts unchanged and still line up.
- Tracer wishes: (1) a `--mirror` or "fill from symmetric column" option for occluded symmetric objects; (2) a `--fill x,y,w,h from x` or patch option instead of a hand script; (3) optional union of a polygon with colour keying (polygon as an outer bound, key out background inside it) so ferns and other ragged shapes need one trace; (4) an optional dark outline pass for thin objects like stanchions; (5) crop the empty margin rows/columns and print the bounding box, so the anchor offset does not have to be read off the rows.

## Tracer upgrades (tracer agent, 2026-12-14)

Step 1 done: `brain/tools/trace.mjs` gained `--holes` (+ `--hole-tolerance`, `--hole-hue`, `--hole-min`), `--patch`, `--mirror`, `--fringe` (+ `--fringe-darken`), `--outline` (+ `--outline-mode`), `--fill`, auto-trim (`--no-trim` to keep the box) with bbox and anchor print-out, and `--save-config`. Flags documented in the tool's usage text and `brain/README.md`.

Every existing trace has a script in `brain/tools/traces/<name>.sh` (all with `--no-trim`); each reproduces its committed `src/core/traced/<name>.ts` exactly (checked cell by cell). The pedestal script replaces the old one-off script with `--patch "19,5,1,6:20,5,8,6" --patch "19,11,1,6:20,11,6,6" --mirror left@27.5` and three `--fill`s for the plaque.

Step 2 done: re-traced with the new options. Method: each variant traced, shot (`vite build` + `vite preview` + `brain/tools/shoot.mjs`), then scored on every box below at once, because pedestal changes also move the curiosity boxes (they include the pedestal top). Baseline shot `shots/tracer-0.png`, final `shots/tracer-3.png`.

| Piece       | Kept options (see `brain/tools/traces/<name>.sh`)                                             | SSIM before -> after (colour diff)                                                                                   | Trim / anchor change                                          |
| ----------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Stanchion   | `--outline hair:4` (inside)                                                                   | box 1160,330 / 555,157: 0.571 -> 0.570 (24.7 -> 28); second stanchion 1160,256,27,65 / 555,126,13,31: 0.520 -> 0.575 | trimmed by 5,5: `STANCHION_FOOT_IN_TRACE` (11,35) -> (6,30)   |
| Armillary   | `--holes --drop parquet,plaster --hole-tolerance 8 --hole-min 3` (226 px see-through)         | 0.706 -> 0.711 (16.7 -> 16.6)                                                                                        | trimmed by 2,1: offset x -21 -> -19, y still -height          |
| Amphora     | none kept                                                                                     | 0.634 (unchanged)                                                                                                    | none                                                          |
| Pedestal    | patch + mirror (replaces the one-off script), plaque `--fill` brass 4 with brass 2 text lines | 0.656 -> 0.675 (18.2 -> ~17)                                                                                         | trimmed by 5,5: `PEDESTAL_ANCHOR_IN_TRACE` (27,27) -> (22,22) |
| Fern leaves | `--outline foliage:2 --outline-mode outside`                                                  | 0.723 -> 0.776 (15.0 -> 14)                                                                                          | not trimmed (shares its frame with the barrel)                |
| Fern barrel | `--outline hair:2` (inside)                                                                   | 0.776 -> 0.780 (leaves+barrel box)                                                                                   | not trimmed                                                   |

Other boxes unchanged in the final shot: crown 0.864, crystal 0.717, skull 0.884.

Rejected (SSIM, same boxes):

- Stanchion: `--outline hair:2` 0.551, `hair:3` 0.563, `ink:6` 0.564, outside outlines 0.44-0.53, `--fringe 1` 0.535-0.567, rounded ball polygon 0.564-0.568. `brass:1` held (0.571 / 0.563) but `hair:4` scored better on both stanchions.
- Armillary: holes keyed on parquet alone at the default tolerance eat lit brass (344 px); tolerance 3-15 all 0.705-0.711. `--outline brass:1` 0.631, `hair:3` 0.563, `--fringe 1` 0.679-0.684.
- Amphora: every option lowered it: `--fringe 1` 0.598, inside outlines 0.556-0.611, holes by `parquet,wood` 0.600 (terracotta sits near parquet), by hue 0.579.
- Pedestal: outside outlines raise its own box (hair:4 0.707, hair:6 0.692) but lower armillary (0.711 -> 0.657), amphora and skull, whose boxes include a pedestal top; inside outlines 0.58-0.62; `--fringe 1` 0.595; plaque with a dark hair frame and bone interior 0.665.
- Fern: `--fringe 1` 0.659-0.696, inside outlines 0.694-0.713, `foliage:0/1/3` outside 0.745-0.767, tolerance 18/26 lower.

Observations: SSIM on these small boxes rewards an outside outline only when it is light enough to read as the downsampled ref edge; dark inside outlines usually cost structure because the ref's 1px outline becomes a half-tone at 640 wide. `--fringe` never helped: the polygons already sit on the object edge.

## Room

Owner: trace-room agent (2026-12-14). Ref boxes in ref px are chosen as multiples of 2.1 so result px land on whole native px (ref x = native x * 2.1). Ours boxes are native px. Baseline shot `shots/room-trace-0.png` (hand-drawn room).

### Arch (`src/core/traced/arch.ts`, `tools/traces/arch.sh`)

- Box 567,0,210,197.4 (native 270,0 to 370,94; result 100x94), keep `wood`. Polygon (result px) follows the outer block, both pilasters and the inner edge of the ring; the opening is outside the polygon, so our parquet shows through it: `4,6 96,6 96,9 97,9 97,23 96,23 96,92 80,92 80,42 79,39 78,36 76,33 74,31 71,29 67,28 63,27 57,27 44,27 37,27 33,28 29,29 26,31 24,34 22,37 21,40 20,44 20,92 4,92`.
- Trimmed by 4,6 to 93x86. Anchor: pattern top-left at (arch.left, floorTop + 3 - 86) = (274, 6); the pilaster bases' last row sits at floorTop + 2 as before. Parquet is laid under the whole arch box first. The rim notch above the beam (rows 0-5) is still drawn by `voidAndRim`.
- Score box ref 575,12,195,181 / ours 274,6,93,86: SSIM 0.262 -> 0.680, colour diff 19.5 -> 12.5 (shots room-trace-0 -> room-trace-arch-1). Kept; hand-drawn ring, keystone, pilasters and spandrels deleted.
- Rejected: `--outline wood:1` (inside) 0.552 (room-trace-arch-2).

### Window (`src/core/traced/window.ts`, `tools/traces/window.sh`)

- Box 180.6,42,100.8,84 (first window, native 86,20 to 134,60; result 48x40), keep `wood,plaster`, polygon `4,6 45,6 45,35 4,35` (frame, panes and sill). Trimmed to 41x29. Drawn at (round(centre - width / 2), windows.top) for every window, so the layout's 40x28 still drives the sun shafts; the trace is 1 px wider and taller (ref frame is 41x29).
- Panes snap to plaster 8 (lit), not `glow`: glow is unlit, and with `wood,plaster,glow` the warm sill and frame shadows snapped to glow 0/1. Panes still read as the brightest thing on the wall.
- Score per window, ref box (left * 2.1),54.6,86,61 / ours left,26,41,29 for left = 90,194,404,508: SSIM 0.707/0.711/0.693/0.698 -> 0.951/0.946/0.937/0.935, colour diff ~37 -> 13-15 (room-trace-arch-1 -> room-trace-window-1). Kept; hand-drawn `windowShapes` deleted.
- Rejected: `--outline wood:1` (inside) 0.875-0.903 (room-trace-window-2).

### Wainscot module (`src/core/traced/wainscot.ts`, `tools/traces/wainscot.sh`)

- Ref panels sit at a pitch of about 16.4 native px (outlines at 79.5, 96.2, 112.4, 129.0, 145.2, 161.9, ...) and the right half mirrors the left about the room centre. So the module is two panels, 33 px wide (16 + 17), traced from the unlit stretch between the window 1 and 2 shafts.
- Box 300.7,123.9,69.3,67.2 (native 143.2,59, 33x32), keep `wood`, polygon `0,3 33,3 33,31 0,31` (keeps native rows 62..89: cap rail down to the dark line at the floor; the 28-row crop from a box starting at y 128.1 resamples softer, so the larger box plus polygon is used). Result 33x28.
- Wiring: every back-wall column from the wall's left edge to the room centre takes module column (x - left - 3) mod 33 (panel outline lands at x 63 like the ref), the right half is the mirror image. Side walls take column (depth + 1) mod 33, sheared down one row per column and one shade darker (shades <= 1 stay), as before. Hand-drawn panel/rail constants deleted.
- Scores (ref / ours boxes: left 126,128.1,441,58.8 / 60,61,210,28; right 777,128.1,441,58.8 / 370,61,210,28; unlit 294,128.1,84,58.8 / 140,61,40,28): SSIM 0.887 / 0.883 / 0.385 -> 0.940 / 0.933 / 0.540, colour diff 10.1 / 10.1 / 12.6 -> 5.7 / 6.0 / 6.6 (room-trace-window-1 -> room-trace-wainscot-1). compare.mjs wainscot busyness 2.3 -> 2.1 (ref 2.7), contrast 0.098 -> 0.093 (ref 0.091), coarse 7 -> 7. Kept: busyness drops 0.2 but contrast and every SSIM improve; no repeat seam visible (the module edge falls in the field between panels).
- Variant rows 61..88 (`--polygon '0,2 33,2 33,30 0,30'`, drops the dark floor line): 0.942 / 0.936 / 0.517, busyness 2.2 (room-trace-wainscot-2). Not kept: the small unlit box is worse and the wainscot loses its dark foot line against the floor.

### Parquet blocks (`src/core/traced/parquet-across.ts`, `parquet-down.ts`, `tools/traces/parquet-*.sh`)

- Ref floor grid measured with seam minima: blocks are 32 wide (vertical edges at 63.8, 95.7, 127.6, ... = multiples of 32) but about 30.4 tall (horizontal edges at 88.5, 119, 149.5, 179.5, 210, 240.5, 271, 301, 331), starting at the floor line. Across blocks have 4 planks of about 7.6 rows. So `PARQUET_BLOCK` is now 32x30 with origin (0, 29) (block edges at 89, 119, ..., 299, 329), same across/down parity as the ref ((bx + by) even = across).
- Traced from unlit floor left of the desk, between the crystal pool and the floor bench: across block (8,6) box 537.6,568.3,67.2,63 (native 256,270.6) and down block (9,6) box 604.8,568.3,67.2,63 (native 288,270.6), keep `parquet`, `--no-trim`. Both 32x30. Each carries the ref's soft 2 px block seam split over its first and last column, so tiling gives the same seam.
- Repeat control: each block picks flipX / flipY from a hash of its index; flipY keeps the seam row 0 in place and reverses rows 1..29 (so plank order changes but seams stay on the grid). The edge shadow darkens a whole block's legend by 1 (shades <= 1 kept). Hand-drawn plank/grain code deleted.
- compare.mjs (room-trace-wainscot-1 -> room-trace-parquet-1, ref): openFloor busyness 6.3 -> 5.9 (5.8), contrast 0.089 -> 0.088 (0.075), rgb 171,121,74 -> 165,115,70 (166,115,67); floorRight busyness 4.3 -> 4.3 (4.9), contrast 0.076 -> 0.071 (0.078); shaftFloor busyness 3.2 -> 2.3 (2.5); coarse 7 -> 6. Shafts and pools still read (golden light on the traced blocks, no visible repeat seam by eye).
- SSIM (native box, ref = box * 2.1): 256,240,96,60 0.487 -> 0.747; 150,92,40,40 0.781 -> 0.844; 60,240,60,60 0.565 -> 0.734; 240,92,30,120 0.323 -> 0.363. Kept. Best offsets of 1-2 rows remain because the ref pitch is 30.4, not 30.

### Rim profile

- Probe traces (not kept as files) across the left rim (box 29.4,378,33.6,21, keep `wood,ink`) and down the top rim (box 420,4.2,42,63). Left rim from the void inwards reads wood [2,4,4,4,4,4,5,6,2,3]: dark outer line, flat band, light bevel, then a dark-to-mid inner line (ours was [3,4,4,4,4,4,4,6,7,0]). The top rim reads [0,3,4,4,4,4,4,5,5] then a light line and starts at y 14 (ours 16); not matched because one profile serves all sides and room.top is a fixture constant.
- `RIM_PROFILE` set to the left-rim values. SSIM (native box, ref = box * 2.1; room-trace-parquet-1 -> room-trace-rim-1): left rim 14,120,20,100 0.864 -> 0.957; bottom 20,320,100,24 0.870 -> 0.901; corner 14,14,50,50 0.958 -> 0.962; top 100,10,100,20 0.869 -> 0.857. compare.mjs frame busyness 5.7 -> 5.5 (ref 5.3), coarse 6. Kept (net gain; top rim is the one loser).

### Room summary and tracer wishes

- All five kept; final shot `shots/room-trace-rim-1.png`, coarse difference 7 -> 6. architecture tests rewritten as worked examples from the traced rows (12 pass). `src/fixture-room.ts` unchanged.
- Wishes: (1) `crop.mjs` rejects fractional scales and `trace.mjs` boxes that are not 2.1-multiples resample softer; a `--native x,y,w,h` box option (native px, ref box = * 2.1) would make room parts line up without hand arithmetic. (2) Resampling depends on the box: the same rows come out softer from a box starting at y 128.1 than from y 123.9 (wainscot), so a fixed-grid downsample (whole image once, then crop) would make traces independent of the box. (3) A `--rows`/`--columns` crop of the result without a polygon. (4) A `--tile WxH` preview that tiles the result 3x3 to spot repeat seams before wiring. (5) A profile mode that prints one averaged row/column as shades (used here by hand for the rim).

## Avatar

Owner: trace-avatar agent (2026-12-14). Source: the blue-hoodie boy in the centre of STYLE-REF, standing, facing the viewer, pointing to the right.

### Front trace (`src/core/traced/avatar-front.ts`, `tools/traces/avatar-front.sh`)

- Box 731,407,84,105 (result 40x50, trimmed to 21x41: kept bbox 5,5). Keep `skin,hair,jacket,cloth,marble,ink`. Rows 5..45 untrimmed are hair top to shoe soles (41 rows, like the ref's 42); the ref's floor shadow (row 46) is left out because the Avatar draws its own ellipse.
- Polygon "12,5 22,5 24,7 25,9 26,11 26,15 25,16 25,20 24,21 24,36 23,36 23,46 18,46 18,41 16,41 16,46 10,46 10,38 6,38 6,29 7,29 7,27 8,27 8,21 7,20 6,20 5,19 5,9 7,7 9,6": cuts off the pointing arm at col 24 and the floor between the legs.
- Fills (untrimmed px): eyes `15,16,1,2` and `21,16,1,2` ink 1 (the 1px eyes snap to light ink/marble when downsampled), the grey halos around them to skin 6 (`14,16,1,3`, `15,18`, `20,16,1,2`, `22,16,1,2`, `22,15`), ear `8,18` skin 5, mouth `17,20,3,1` velvet 1 over `17,21,3,1` velvet 4 (the open red mouth otherwise snaps to dark skin), second drawstring `19,28,1,3` jacket 8 (only one survived the downsample).
- The hoodie snaps to `cloth` 4-8, not `jacket`: the ref hoodie (#5e8aa3) is much greyer than the jacket ramp. Jeans are `cloth` 2-5, shoes `marble` 0-1, outlines are soft `ink` 4-8 as in the ref.
- Placement: trace col 11 (between the shoes) over `AVATAR_FEET.x` 16, last row on `AVATAR_FEET.y` 48, so the trace's top-left is box (5, 8). Head rows 0..17 end at box row 25, as before.

### Poses (all in `src/core/avatar.ts`, cut from the one trace at runtime)

- Front idle: the trace as is, with its left arm (trace rows 22..32, cols 0..4) cut out and drawn as a limb, plus a mirrored copy of that arm on the other side (body cols 5..18, so the copy sits at trace col 19, box 24..28) in place of the pointing arm.
- Front walk: upper body (rows 0..32) bobs up to 2px; each leg (rows 33..40, split at col 11|12) is stretched or shortened by repeating or dropping jeans rows so its sole lands on 48 +- 2; each arm repeats or drops sleeve rows (from row 26) so the hand swings +-2 rows opposite the leg on its side. Same timing as the old walk.
- Back (up): same cuts; face cells (skin, mouth, eyes) in rows 0..15 take the hair cell 7 rows above them (hair 6 where that is not hair), chin rows keep skin as the nape, neck skin under the hood becomes cloth 6, drawstrings become cloth 8.
- Side (right; left is its exact mirror as before): face cells in rows 9..17 shifted 2 cols right with the far eye removed and the vacated cells filled from the hair band at row 8 (a 3/4 profile, ear behind the face); torso rows 18..32 narrowed by dropping cols 5..6 and without drawstrings; one sleeve (trace rows 25..32, cols 1..4, 2 shades darker with an ink 6 edge) swung +-2px across rows; near and far legs are the trace's right and left legs (rows 34..40) striding +-4px. Weakest pose: the sleeve barely separates from the torso. Kept over the hand-drawn side because the hand-drawn one uses a different palette (saturated jacket blue, black outline, white shoes) and would change the boy's look whenever he turned.
- Before: hand-drawn Avatar (iteration 4). Preview of all poses was rendered with a throwaway vite-ssr script (not committed).

### Scores

Ours box is the boy's body without the mirrored arm; ref box is the boy without the pointing arm. Shots `avatar-trace-0` (before, hand-drawn) and `avatar-trace-1` (trace).

| Box                                          | SSIM before -> after | Colour diff before -> after |
| -------------------------------------------- | -------------------- | --------------------------- |
| Body: ref 741,417,40,87 / ours 353,200,19,41 | 0.346 -> 0.873       | 44.4 -> 13.9                |
| Head: ref 741,417,40,40 / ours 353,200,19,19 | 0.477 -> 0.901       | 42.5 -> 12.1                |

Kept.

### Tests and follow-ups

- `src/core/avatar.test.ts` rewritten as worked examples from the trace (box row = untrimmed trace row + 3, box col = untrimmed col): hair row 8, soles on 48, eyes ink 1 at (15,19..20) and (21,19..20), mouth velvet 1/4 at cols 17..19 rows 23/24, drawstrings at cols 15 and 19 rows 31..33, jeans row 41, mirrored arm, back head without face, one eye from the side; walk contract kept (bob 2, soles 50/46 at contact, hands 42/38, side legs and hand columns). 147 tests, lint, typecheck green.
- e2e: `lit-fixture-room.png` snapshot includes the Avatar at (364,240), so it needs updating at integration; no journey depends on Avatar pixels otherwise.
- Tracer wishes: (1) per-region `--keep` (e.g. `--keep-in "x,y,w,h:jacket"`) so the hoodie can be forced onto `jacket` instead of greyer `cloth`; (2) `--mirror-region "x,y,w,h:dx"` to reflect a part (the hanging arm) onto the other side in the trace itself, not in code; (3) a minimum-darkness option for 1px features (eyes snap to light ink or marble when downsampled, fixed here with `--fill`); (4) an option to export several named regions from one trace (head, arm, legs) so poses can be cut without hard-coded row/column spans in `avatar.ts`.
