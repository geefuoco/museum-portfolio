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
