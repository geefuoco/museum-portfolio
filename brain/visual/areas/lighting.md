# Lighting area (iteration 2)

Owner: agent "lighting". Files: `src/core/lighting.ts`, `src/core/lighting.test.ts`, `src/render/webgl-renderer.ts`, and in `src/fixture-room.ts` only the `DAYLIGHT_*` / `WINDOW_PANES` constants and `fixtureRoomLighting()`.

## Goal

The light of STYLE-REF, made physically consistent:

- Sun straight behind the back wall (`sideways` about 0): each window throws a vertical shaft that widens downward (penumbra grows with distance), seen as a soft translucent cream overlay over wall, wainscot and floor, ending in a patch of panes on the floor near the display under it.
- Light brightens objects standing in it (displays, curiosities), without blowing them out.
- Warm elliptical pools with a soft brighter rim round each display, justified as ceiling spotlights (Lamps). Positions read from `PEDESTALS`.
- Softness: translucent overlay, more tint bands, Bayer dither at edges.

## Plan

1. Notes file (this).
2. Sunlight `spread`: shaft and floor patch widen with distance from the window; edge softness grows along the beam (`Beam.endSoftness`, shader `beamLook.w`).
3. `haze` on beams and lamps: in-scattered light in the air mixes every lit pixel toward a cream glow shade, independent of the surface ramp (that is what makes a shaft look like a translucent overlay). Quantized in dithered steps.
4. Lamp `ring`: brighter soft rim near the pool edge (spotlight hot ring).
5. Fixture: sideways 0, forwards chosen so patches land at the back display row; one floor lamp plus one dimmer all-ramps lamp per display.
6. Tests for each new contract, update old ones (sideways 0.5 examples are still valid geometry tests).
7. Iterate screenshots `iter2-lighting-<n>`.

## Log

### 2026-12-13, session 1

Implemented (all uncommitted):

- `src/core/lighting.ts`: `SunDirection.spread` (penumbra: shaft and floor patch widen by `spread` per pixel dropped, edge softness grows the same way, `Beam.endSoftness`); `Beam.sourceWidth` dims a beam by sourceWidth/width as it spreads (same light over a wider area); `haze` on Beam and Lamp plus `hazeAt()` (in-scattered light, mixes every lit pixel toward cream regardless of ramp; capped at 1); `Lamp.ring` (brighter band just inside the rim, rising over the rim width before it); `Sunlight.airHaze` / `floorHaze`. `sunShaft` now carries its own softness and fade.
- `src/render/webgl-renderer.ts`: shader mirrors the above. `lampShape` is vec4 (squash, rim, warmth, ring), new `lampHaze[]`, `beamHaze[]`, `beamLook.w` = end softness, `beamPanes` is vec3 (columns, rows, sourceWidth). `WARM_TINT_BANDS` 3 -> 6. Haze: `HAZE_STEPS` 8, band-edge dithered (same `ditheredBand` as shades), mixes toward `glow` shade `HAZE_LIGHT_SHADE` = 3.
- `src/fixture-room.ts` (lighting block only): sun `{ sideways: 0, forwards: 1, spread: 0.3 }`, air 1 on all ramps with haze 0.45, floor 3 on parquet. Per display (from `PEDESTALS`): a floor pool lamp (parquet only, centred 12 below the pedestal anchor, radius 24, squash 0.45, strength 1.5, rim 0.3, ring 1.25, warmth 3) and a dim all-ramps-but-parquet lamp on the display (radius 16, strength 0.5). 10 lamps, 8 beams (limits 16 / 12).
- Tests: spread geometry, softness growth, dimming with spread, lamp ring, `hazeAt`. 22 pass.

Shots (look at `-vs-ref`):

- `iter2-lighting-1`: haze 0.35 toward glow 4 plus pool haze: objects whitewashed. Too much.
- `-2`: haze 0.22 toward glow 2, pools without haze: clean but shafts faint.
- `-3`: spread 0.25, band-edge dithered haze (full ordered dither looked like noise on objects).
- `-4`/`-5`: sourceWidth dimming, haze toward glow 3. Shafts read on wainscot and floor.
- `-6`..`-9`: room agent shortened the wall (floorTop 51) and props moved displays under windows; retuned forwards 0.6 -> 1 so patches land at the display bases; spread 0.3. `-9` is the latest.

What worked: haze (mix toward cream, ramp-independent) is what makes shafts read as a translucent overlay; pools via warmth on parquet only (not haze) keep objects clean; spread + dimming gives the downward-widening fading shaft.

Left / differs from ref:

- Objects at the top of a shaft (crown, skull, armillary) look a bit washed by the haze; the ref keeps them saturated. Knobs: lower `airHaze`, or give objects less haze (not physical).
- Shaft over plaster is subtle because plaster base shades are already near the top of the ramp (room area); a darker plaster would let the shaft read like the ref.
- Ref pools are a bit larger and creamier.
- Rule bends: haze mixes toward a glow colour on every ramp (not only warm ramps), so lit pixels can sit between ramp shades, like the existing warmth tint already did. Docs (ADR 0001, art-direction "Lighting") should mention haze, spread and spotlight pools, and drop "never aimed at a Display".

## Iteration 4 (agent "light", 2026-12-13)

Goal: shafts golden and smooth like STYLE-REF, floor patch soft, pools bold warm yellow, still physical (sun straight behind the back wall, shafts widening, pools from ceiling spotlights).

Done (uncommitted):

- `webgl-renderer.ts`: smooth light. No Bayer dither and no bands any more: lit shade is interpolated between ramp shades, warm tint is continuous (`FULL_WARM_TINT_LIGHT` 6), haze is a smooth screen blend toward `HAZE_GOLD` (255,200,100) instead of a dithered mix toward cream. Removed `WARM_TINT_BANDS`, `BAND_EDGE_DITHER_WIDTH`, `HAZE_LIGHT_SHADE`, `HAZE_STEPS`.
- `lighting.ts` (test-first): mullion shadows blur by the local edge softness (box blur: depth min(1, mullion / 2*penumbra)); `SunDirection.blur` sets edge softness growth separately from `spread` (defaults to spread); `Sunlight.floorFade` fades the floor patch toward its far end.
- Fixture lighting: spread 0.4, blur 0.06, airHaze 0.55, airFade 1 (shaft runs unfaded into the patch), floorStrength 0.6, floorHaze 0.5, floorFade 0.2; pools radius 52, squash 0.5, strength 1.5, rim 0.4, warmth 4, haze 0.35, no ring.

Shots and numbers (shaftAir L/S/busy, shaftFloor L/S/busy; ref 0.533/0.401/1.8, 0.504/0.539/12.4):

- `iter4-light-0` baseline: 0.689/0.47/4.8, 0.531/0.498/27.5.
- `-1` smooth screen haze: shafts smooth but ended on the wainscot.
- `-2` longer fade: floor part washed cream, edges blurry (softness grew with spread).
- `-3` blur 0.06, gold less blue: 0.549/0.436/1.7, 0.484/0.532/20. Patch read as a separate rectangle.
- `-4` no air fade, fading weak patch: 0.548/0.435/2.0, 0.482/0.561/27.5. The shaftFloor box now mostly holds the crown and its pedestal (props/room moved), so its busyness is not a lighting measure; a pure shaft-on-floor box (196,100,36,30) is 0.572/0.473/3.6 vs ref 0.542/0.419/2.5.

### Iteration 4, session 2 (2026-12-14, after a usage-limit break)

Note: in `-vs-ref.png` the reference is on the LEFT and our shot on the right.

- `-5`/`-6`: pools pushed bolder (radius 56, strength 2): too big and cream in the middle, openFloor L worse (0.493).
- `-7`: pools radius 50, squash 0.55, strength 1.5, rim 0.35, warmth 5, haze 0.2. pool2 L/S 0.549/0.528 vs ref 0.559/0.537. Size and placement look like the ref.
- `-8`: `HAZE_GOLD` 255,210,130 (less saturated): shaftAir S 0.404 matches, but L 0.567 too light.
- `-9` (final): airHaze 0.48. shaftAir 0.543/0.381/1.9 vs ref 0.533/0.401/1.8; pure shaft on floor (196,100,36,30) 0.568/0.437/3.2 vs 0.542/0.419/2.5; shaft on wainscot 0.527/0.361 vs 0.529/0.399; frame 0.42/0.408 vs 0.41/0.403; openFloor 0.481 vs 0.457 (baseline 0.477); coarse difference 7 (baseline 10).

The compare.mjs `shaftFloor` box (96,100,28,40) now mostly covers the crown pedestal, because the room and props moved, so it measures props, not light (L 0.451/0.504, busyness 24.6/12.4).

Left: the floor in the shafts is still a little light and saturated (about 5%). The ref pools have a slightly crisper oval edge. The pool centre is fixed at 20 below each pedestal anchor, so if the props agent moves the enclosures, the pools should be re-checked. The faint mullion shadow on the floor patch is almost gone (blurred by the penumbra), but a hint is still visible under window 2.
