# Iteration 3 review: still "way, way off"

User verdict on 2026-12-13 after iteration 3 (commit c3e9f2d, shot `shots/iter3-integrate-2.png`): "its still way, way off". Iterations 1 to 3 each improved parts, and none closed the gap. Read this before starting iteration 4.

## Likely reasons it still reads as off (orchestrator's read, unverified with the user)

1. **Global colour and value, not shapes.** Every agent worked on its own area, and nobody owned the overall picture. The reference is a saturated orange-honey brown with deep dark seams and a dark vignette toward the room edges. Ours is paler, greyer beige with low contrast everywhere. This alone makes a whole frame read as "different" even when the shapes match.
2. **Light is the hero in the reference and timid in ours.** The reference has bright, golden, clearly bounded cones from each window and strong saturated yellow pools around displays. Ours are faint haze. Physically consistent light was the user's request; it can still be bold.
3. **Scale and density.** The reference props are bigger and chunkier relative to the room, with thick dark outlines. Ours are still a bit small and thin-lined, so the room feels empty and flat.
4. **The reference is a painterly illustration.** It has anti-aliased edges, painted gradients and hand-placed highlights. Procedural shapes with 9-shade ramps can get close, but each object needs hand-tuned pixel art, not geometry. This could be a ceiling on the code-drawn approach (ADR 0001).
5. **No objective measure.** "Closer" has been judged by eye per area. There is no number that says how far the whole frame is from the reference.

## Recommended start for iteration 4

1. **Ask the user first** what reads as most off to them (colour? light? props? the whole style?). Three iterations of guessing have not landed. Show `shots/iter3-integrate-2-vs-ref.png` (regenerate with `tools/shoot.sh`) and ask them to point at it.
2. **Add an objective comparison tool** in `brain/tools/`: downsample STYLE-REF to 640x360 and report per-region mean colour, value and saturation differences (floor, wall, shafts, pools, props) plus a whole-frame difference. Use it as the target for every change.
3. **One owner for global colour and value** (palette ramps for parquet, wood, plaster, glow; overall contrast; vignette) before any more per-area detail work.
4. **Make the light bold**: brighter golden shafts and saturated pools, still physically placed.
5. **Open question for the user (one-way door):** keep everything code-drawn (ADR 0001), or allow hand-made or generated pixel-art sprites for props and characters. If matching the reference closely is the goal, sprites may be the only realistic route. Do not decide this without the user.
