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
