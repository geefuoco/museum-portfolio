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

# Iteration 3 (640x360, 9 shades)

Owner: agent "props". Same files as iteration 2, plus a new helper module `src/core/sculpt.ts` (outlined pixel masks, lathe/sphere shading, polygons) used by furniture and curiosities.

## Measurements from the ref at 640 scale (1 native = 2.1 ref px)

- Pedestal 43 wide, 52 tall: top face about 18 rows, lip 4, body 21 with recessed panel and framed plaque (about 17x7), base 6.
- Stanchion 30 tall: ball 7 wide, post 3 wide, foot 13 wide (incl. outline). Posts 66 apart; back feet 30 below the pedestal top, front feet 60 below. Rope 3 rows, attaches just below the ball, front sag about 7.
- Crown about 25x20 on a 34x14 cushion; crystal cluster about 36x44; skull about 44x34 on a rod; armillary about 34x42 incl. stand; amphora about 28x38.
- Floor bench about 62x26; side bench about 22x58; sign card about 22x16 on a post; barrel about 22x18 with a fern about 46x36; desk about 58x50.

## Plan

Skip a literal 2x conversion and write each piece directly at 640 with 9 shades (it would be thrown away in step 2). Draw directly on the frame in `fixtureRoomFrame` (no `fiveShadeLayer` for props). Pedestal anchor `at` keeps the same meaning (lighting reads it). Then iterate visually.

## Log

### 2026-12-13, iteration 3 session 1

- New `src/core/sculpt.ts`: pixel cell maps with an automatic 1px outline (`outlined`), `lathe` (round objects shaded across their width, per-row bias), `ellipseCells`, `polygonCells`, `rounded`/`lit` (light from upper-left front), `star`. Furniture and curiosities are now drawn at 640 with 9 shades directly on the frame. `half`, `twice`, `fiveShadeLayer` removed from fixture-room.ts (props were the last users). `shadow()` replaced by `softShadow` (two nested `castShadow` ellipses, depth 1 each).
- Outline is now `ink` 5 (not `wood` 0): the haze lights `wood`, which washed object outlines in the shafts. Skull holes/mouth and crown interior use `hair` for the same reason.
- `iter3-props-1`: first native pass. Stanchion feet read as cones, armillary mush (hazed outlines), fern a solid bush.
- `iter3-props-2`: ink outlines, stanchion with ball, collar, post, small dome and flat disc foot. Armillary readable.
- `iter3-props-3`: narrower crown points so the dark interior shows, bigger skull openings.
- `iter3-props-4`: fern rebuilt as tapered leaves with notched edges, light upper side, dark midrib. Reads as a fern now.
- `iter3-props-5`: crystal cluster narrowed (side crystals lean 22-24 degrees) and armillary pointer shortened to match ref sizes. Tests rewritten (furniture, curiosities, new sculpt test): sizes checked against ref measurements within 15%, worked pixel positions for pedestal/stanchion/enclosure.
- `iter3-props-6`: reception desk rebuilt: rounded hutch at back left with a leaning paper, counter top with grain and a rounded front-left corner, front face with a curved-side highlight and recessed panel, register on the right.
- `iter3-props-7`/`-8`: fern fronds arch up and droop at the tips; centre frond removed. All 133 unit tests pass, lint/tsc clean for my files.

Left / differs from ref (end of session 1):

- Crown reads smaller and flatter than the ref's; the dark interior between points barely shows.
- Skull openings read as a row of beads; ref has irregular, larger openings and a more sculpted cranium.
- Armillary is still busy where rings cross; ref shows fewer, cleaner rings.
- Amphora painted band is low contrast at 2x screen scale; handles could rise higher from the rim.
- Desk is still more boxy than the ref's curved L counter; fern leaflets less separated than the ref.
- Lighting (not props): haze still pales the curiosities in the shafts, checker dither at band edges on pedestal tops.

# Iteration 4

Owner: agent "props". Same files as iteration 3, plus `src/core/avatar.ts` and its test.

## Ref measurements (native px, from 8x crops of STYLE-REF)

- Crown 24 wide, 21 tall: front face is a W (corner points at the sides 16 above the bottom, V notches 7-8.5, centre point 14), back rim zigzag (centre tip 21, side tips 18.5) with a broad dark-brown interior between. Oval rose gem 6 above the bottom. Cushion about 34 wide, 18 tall, crown bottom 8 rows above the cushion bottom.
- Avatar-like boy (blue hoodie): about 42 tall, head about 20 wide x 19.5 tall. The brief's "about 37" did not hold up; ours is 46 (within 10%), head 24 wide is the bigger mismatch.
- Skull 44x41 incl. open jaw; armillary sphere 33x30 plus stand, total about 37x42; amphora 30x40; desk 54x48; fern 46x35 over a 24x20 barrel.

## Log

- `iter4-props-1`: crown rebuilt from two profiles (W front face, zigzag back rim, dark interior), cushion 36x18 in four reds, rose gem plus two small side gems. Gold still reads pale under the on-display spotlight (lighting, not props).

Scratch tool: `$TMPDIR/p/pair.mjs <shot> <ref> <out> x y w h scale` crops the same native region from ref (smooth) and shot side by side (needs a `node_modules` symlink next to it).

- `iter4-props-2`: skull redrawn from ref-traced polygons (tall rounded cranium, 5 dark openings incl. big orbit and antorbital, wide dark mouth wedge, 2px teeth every 3px top and bottom, lifted 3px on a longer rod 8px left of centre). Armillary: rings now have constant pixel thickness (old ring was 11px wide at the sides of the flat ellipse), meridian 31x33, bold horizon ring 37 wide, two thin diagonal rings outlined in brass 1, diamond pointer tip, stem plus wide disc base. Amphora 30x39: wide rim with dark mouth, short neck, belly band of ring motifs in 4-shade-darker lines, thicker loop handles.
- `iter4-props-3`: reception desk rebuilt as an L-shaped top (polygon with chamfered back-left and front-left corners, light rim), dark hutch face in the inner corner, front face with bevel row and recessed panel in 4 tones, larger leaning paper on a grey stand, register. Fern: 7 broad fronds (2 back-up, centre, 2 sideways, 2 drooping) with a flat top/bottom two-tone fill and a notch every 3rd step so leaflets separate; barrel 24x20 tapering, two iron bands.
- `iter4-props-4`: Avatar scaled to the ref boy: 42 rows tall (was 46), head 22x19 (was 24x20), torso 14 wide, same 32x52 box and feet at (16, 48) so the walk contract and fixture anchor hold. Done by dropping two interior columns from every head/torso sprite and one hair row, TOP_ROW 3 -> 7. Tests still to update.
- `iter4-props-5`/`-6`: tests updated (avatar rows for the 42-row figure; new worked-example tests for the crown notches, skull mouth/teeth/orbit, armillary background gaps and 37-wide horizon ring, desk L shape). Crown interior lifted to hair 2-4 (read as black at 1x). Stanchion foot is now a flat disc (post 13 rows, foot 13 wide) instead of a bell; same 28-row height.

Left / differs from ref (end of iteration 4 props):

- Gold and terracotta still read paler than the ref under the on-display spotlight and shaft haze (lighting scope).
- Amphora lower body still a little conical; ref belly is rounder and its foot smaller.
- Avatar is a straight front view with a helmet-like hair cap; the ref boy has fluffier hair poking past the head and a 3/4 pose. Hair could get volume next.
- Fern leaflets separate but edges are blocky; desk paper does not lean as much as the ref's.
- Pedestal and benches not revisited this iteration.
