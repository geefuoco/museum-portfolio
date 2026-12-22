# Area: paintings, wall hangings and Avatar (agent "figures", iteration 3)

## Goal

Convert the Exhibit paintings, their gilt frames and the Avatar to the native 640x360 grid and 9-shade ramps, drawn directly (no `fiveShadeLayer`, no `ninefoldShades`), then add reference-level detail with the in-between shades.

## Files I own

`src/core/paintings.ts`, `src/core/wall-hangings.ts`, `src/core/avatar.ts` (+tests). In `src/fixture-room.ts` only PAINTING_CANVAS, HUNG_PAINTINGS, drawHangings, drawAvatar and their lines in fixtureRoomFrame.

## Ref notes

- STYLE-REF has no paintings; frames follow the ref's gilt/brass look (stanchions, plaques): dark warm-brown outline, brass bevel light top-left, dark bottom-right.
- Ref boy (closest to our Avatar): about 37 native px tall, head about 2/5 of the height, dark-brown outline (#2a1406 to #6b3e1d, not black), skin #efc499, hoodie #5e8aa3 with white drawstrings, eyes 1x2 dark, small open mouth.
- Baseline shot: `shots/iter3-figures-0.png` (paintings 48x32 canvas through the bridge, Avatar 5-shade through `ninefoldShades`).

## Plan

1. Convert shades s -> 2s in paintings.ts, wall-hangings.ts, avatar.ts; draw hangings at 640 directly; update tests.
2. Frame: 1 px dark outline, 2 px gilt bevel with in-between shades and corner highlights, 1 px inner dark lip; brass plaque with dark rim and engraved line.
3. Paintings centred between window pairs, derived from WINDOW_CENTRES and BACK_WALL so they follow room changes.
4. Avatar: soft shading with odd shades, about 2.5 heads tall, readable face.

## Log

- iter3-figures-0: baseline.
- Step 1 done: paintings, frames and Avatar at 640 and 9 shades, drawn directly. `drawHangings` no longer uses `fiveShadeLayer`/`half`; `drawAvatar` no longer uses `ninefoldShades`. Hangings are centred between window pairs 0-1 and 2-3 and vertically in the plaster band (from WINDOW_CENTRES and BACK_WALL).
- iter3-figures-1: canvas 40x26, frame border 4 (outline, 3 gilt rings), plaque 14x5. Life seed 93/6 gens left the right band empty; searched seeds, now seed 8, 10 gens (15 teal, 11 rose, 11 glow live cells on a 13x8 grid).
- iter3-figures-2: Avatar redrawn: head 24x20 (2.3 heads tall), hair with strand lines and a sheen arc, outlined tufts, 2x3 eyes with a highlight, blush, open mouth; hoodie 12 rows with 6 jacket shades, drawstrings, pocket; soft shoes. Walk contract and AVATAR_FEET unchanged. Dead Life cells ink 2 on ink 3 so the grid is calm.
- Preview tool (not committed): a throwaway vitest that writes the Avatar poses as JSON, rendered by a playwright script, was handy for sprite iteration.
- iter3-figures-3: gilt beads every 4 px on the middle ring (light top/left, darker bottom/right).
- iter3-figures-4 (latest): Avatar outline softened to ink 2 (eyes stay ink 0, soles ink 4), hood rim around the neck. All my tests green (35), lint, prettier, both tsc configs clean.

## Left / differs from ref

- Ref chibis are smaller (boy about 37 px tall vs our 46) and their hair silhouettes are more jagged; ours is a smoother helmet with strand lines.
- Ref eyes are 1x2 dark dots; ours are 2x3 with a highlight (kept for readability).
- Side view: ear sits far back and the near arm outline reads as a V over the drawstring.
- Life painting: fading cells of the glow lineage look close to live cells (glow ramp is light at every shade).
- `ninefoldShades` is now used only by its own test in raster.test.ts.
