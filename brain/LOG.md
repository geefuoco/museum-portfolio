# Log

Newest at the bottom. Date, who, what.

## 2026-12-13

- orchestrator: started iteration 2 of the visual work. Created `brain/`. Wrote `visual/diagnosis.md` from `shots/baseline.png` vs STYLE-REF.
- orchestrator: headless Chromium needed libnspr4, libnss3, libasound2; unpacked them into `.local-libs/` (gitignored) and wired `tools/shoot.sh` to use them.
- orchestrator: launching 3 agents: lighting, room, props.

- lighting agent: done. Vertical widening shafts (sun sideways 0, spread 0.3), haze overlay toward glow on all ramps, spotlight pools with rim per display. Last shot iter2-lighting-9. Notes in visual/areas/lighting.md. Left: objects slightly washed by haze; plaster too bright for shaft to read (room area).
- orchestrator: paused room and props agents (stopped) so the user could switch to bypass permissions. Their edits are uncommitted on disk; relaunch each with "resume from brain/visual/areas/<area>.md and the current diff".
- orchestrator: user switched to bypass permissions; relaunched room and props agents from their notes.
- room agent: done. Parquet calmer, outlined shell/windows/side walls, windows at x 55/107/212/264, arch 137-183, paintings 24x16 between window pairs, parquet ramp shades 2-3 nudged to ref samples. Last shot iter2-room-4. Left: wall 6px taller than ref, arch mouldings lighter, plaster shafts faint.
- props agent: done. Brown outlines, slim stanchions, squat pedestals with framed plaques, crown/skull/armillary redrawn, positions from WINDOW_CENTRES. Last shot iter2-props-10.
- orchestrator: integrated. Pedestals showed a checker from a 0.5-strength display spotlight (between shades) and air shafts dimmed fractionally everywhere; set display spotlight to 1 and air shaft shade strength to 0 so the shaft is haze only. Haze washed objects out, so made haze respect a light's ramp limits (core `hazeAt(lighting, point, ramp)` + shader) and limited air haze to plaster/wood/parquet at 0.75. Shots iter2-integrate-1..5.
- orchestrator: excluded `brain/` from eslint (tooling scripts). Updated ADR 0001 and art-direction lighting text. All checks green, e2e snapshot updated, committed.
- orchestrator: user said iteration 2 was still way off and asked about resolution. Measured the reference: effective 640x360 with soft gradients. User approved both 640x360 and more shades.
- orchestrator: iteration 3 foundation: palette 9 shades (`ramp()` expands 5 keys to 9), fixture constants in 640 units, renderer lights on native grid (WARM_LIGHT_SHADE 2, HAZE_LIGHT_SHADE 6), lighting strengths/radii doubled, bridge helpers for unconverted drawing. Shot iter3-foundation-1 looks the same as iter2 with finer light. Committed as a checkpoint.
- orchestrator: launched iteration 3 agents room, props, figures (paintings + Avatar). Each converts its files to 640/9-shade, then redraws at ref detail.
- room agent (iter3): done. Architecture native 640/9-shade, drawn directly; 32px parquet blocks with 4 planks, 10px rim, wainscot panels, detailed windows and arch. Shot iter3-room-8. Left: back wall taller than ref (paintings hang there), arch ring stair-stepped.
- figures agent (iter3): done. Gilt frames with bevel/beads/plaque, Life painting reseeded (8, 10 gens), tutor painting redrawn, paintings centred between window pairs from WINDOW_CENTRES/BACK_WALL, Avatar redrawn in 9 shades (2.3 heads). ninefoldShades unused. Shot iter3-figures-4. Left: Avatar 46px tall vs ref ~37px.
- props agent (iter3): done. Wrote props straight at 640 (skipped the literal 2x step), added `src/core/sculpt.ts`, removed `half`/`twice`/`fiveShadeLayer` from fixture-room, outlines now `ink` 5. Shot iter3-props-8.
- orchestrator: integrated iteration 3. Added `airFade` to Sunlight (test first) so shafts fade from the window down, set airHaze 0.8, airFade 0.15, floorHaze 0.3. Deleted the bridge (`overlayFiveShadeWorld`, `ninefoldShades`, `enlargeFrame`, `DETAIL_SCALE`, WORLD_* in the renderer). Updated ADR 0001 and art-direction to 640x360 and nine shades. All checks green, committed. Shots iter3-integrate-1..2.
- user: iteration 3 is "still way, way off". Usage likely to run out this session; asked that everything be tracked in brain.
- orchestrator: wrote `visual/iteration-3-review.md` (why it is still off, how to start iteration 4) and pointed STATUS.md at it.
- orchestrator: removed docs/adr at the user's request; kept useful facts in context/former-adrs.md; removed ADR references across docs, CLAUDE.md, spec.md and eslint message.
- orchestrator: trimmed docs/art-direction.md to the target look and reference workflow; moved the drawing rules to context/rendering-today.md as non-binding.
- orchestrator: started iteration 4 (see STATUS.md plan).
- orchestrator: built tools/compare.mjs. Iter3 measures: colour matches ref, but floor/wainscot ~2x busier and shafts too cream. Written to visual/measurements.md. This overturns the colour hypothesis in iteration-3-review.md.
- orchestrator: launched iteration 4 agents light (shafts, pools, palette, renderer), props (chunkier props, Avatar size), room (calmer texture, back wall, paintings placement). Uncommitted work during this step is theirs; notes in visual/areas/{lighting,props,room}.md.
- 2026-12-14 orchestrator: all three iteration 4 agents hit the usage limit mid-work (edits kept, uncommitted). Lighting had reached iter4-light-4 (smooth screen haze, no dither; shaftAir 0.548/0.435/2.0 vs ref 0.533/0.401/1.8). Props and room had barely started. Resumed all three.
- room agent (iter4): done. Wainscot busyness 6.9->2.3 (ref 2.7), openFloor 11->7.2 (ref 5.8), coarse diff 10->7. Back wall {26,61,89}, paintings 36x26 between window pairs, block vignette near rim, smoothed arch ring. Shot iter4-room-4.
- light agent (iter4): done. Smooth light (no dither/bands), golden screen haze HAZE_GOLD, blurred pane shadows, SunDirection.blur, Sunlight.floorFade. shaftAir 0.689/0.47/4.8 -> 0.543/0.381/1.9 (ref 0.533/0.401/1.8). Coarse diff 7. Shot iter4-light-9. Note: compare.mjs shaftFloor box now covers the crown pedestal; better shaft-on-floor box is (196,100,36,30).
- 2026-12-14 orchestrator: user approved building the trace and per-object score tools. Built `tools/trace.mjs` (crop, downsample, Lab nearest ramp, edge flood fill, speck filter, polygon mask, emits a pattern Shape) and `tools/score.mjs` (SSIM + colour diff with shift search). Trial: crown traced from ref box 196,218,88,82 with polygon "8,13 14,9 21,6 28,9 34,12 35,20 39,22 39,37 3,37 3,22 7,20" and keep brass,velvet,ink,rose,glow,hair gives a faithful 42x39 crown+cushion (`src/core/traced/crown.ts`, untracked, not wired yet because the props agent is editing curiosities). Our hand-drawn crown scores SSIM 0.372 (box 92,100,40,37 in trace-check-1); floor baseline 0.055.
- props agent (iter4): done. Crown rebuilt from ref outline (25x21), T-rex skull with real openings, armillary with even rings, amphora 30x39 with darker band, L-shaped desk, fern with separated fronds, Avatar 42 tall (measured ref boy at 42, not 37). Shot iter4-props-6.
- orchestrator: integrated iteration 4. 139 tests, typecheck, lint, e2e green (snapshot updated). Measures (ours/ref): wainscot busy 2.3/2.7, openFloor 7.2/5.8, shaftAir L 0.543/0.533 busy 1.9/1.8, coarse diff 10 -> 7. Shot iter4-integrate-1. By eye clearly the closest yet.
