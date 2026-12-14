# Status

Updated 2026-12-13.

## Last finished: iteration 3, 640x360 with 9-shade ramps

Committed. Final shot: `shots/iter3-integrate-2.png`. All checks green: typecheck, lint, 131 unit tests, 4 e2e (snapshot updated). The temporary five-shade bridge is deleted; everything draws natively at 640x360.

- Room (`visual/areas/room.md`): 32px parquet blocks of 4 planks, 10px rim with bevel, panelled wainscot, framed windows, moulded arch with keystone and capitals.
- Props (`visual/areas/props.md`): new `src/core/sculpt.ts` helpers (auto outline, round shading, polygons, sparkles); every prop and curiosity redrawn at ref size; prop outlines use `ink` 5 so haze on `wood` does not wash them out.
- Figures (`visual/areas/figures.md`): gilt frames with bevel and plaque, crisper Exhibit paintings centred between window pairs, Avatar redrawn in 9 shades.
- Lighting: shafts now fade from the window down (`airFade`), floor patches get a little haze (`floorHaze`).

## Open questions for the user (asked 2026-12-14, unanswered)

1. What specifically reads as "way off" (an annotated screenshot or a sentence per area)? Guesses have missed twice.
2. How do they view it (local dev, preview, GitHub Pages from main which lacks this branch) and at what window size?
3. Can they generate close-up locked references (PROPS-REF sheet, AVATAR-REF sheet, LIGHT-REF) per `docs/art-direction.md`?
4. Code-drawn only, or allow pixel-art sprite images for props and characters?

## Done: all props traced from STYLE-REF (committed 2026-12-14, shot trace-integrate-1)

Every curiosity and furniture piece is a trace (`src/core/traced/`), each kept only because its SSIM beat the hand-drawn version (table in `visual/areas/traced.md`; crown 0.42->0.84, desk 0.61->0.88, bench 0.45->0.91, skull 0.42->0.88, ...).

## Next candidates

1. **Tracer upgrades (done 2026-12-14, uncommitted, tracer agent)**: new `trace.mjs` flags (holes, patch, mirror, fringe, outline, fill, auto-trim, save-config), a reproducible script per trace in `tools/traces/`, re-traced stanchion, armillary, pedestal, fern. Results and rejected variants in `visual/areas/traced.md`; final shot `shots/tracer-3.png`.
2. **Trace more of the room (done 2026-12-14: arch, window, wainscot, parquet, rim, Avatar front pose; coarse diff 6)**: arch, windows, wainscot panel, parquet block, room rim; and the Avatar from the reference's blue-hoodie boy (keep walk animation in mind).
3. **Baked light**: traced objects carry the reference's light; check they still look right if lighting changes (night, other rooms).
4. Open user questions above still stand (what reads off, how they view it, close-up references, sprites).

## Done: iteration 4 (committed 2026-12-14, shot iter4-integrate-1, coarse diff 7)

User: "start the next iteration, get as far as you can". Orchestrator proceeds without asking what reads most off (user is low on usage). Still code-drawn (sprites question open), but the old drawing rules are no longer binding (ADRs removed), so colours outside the ramps and smooth light are allowed.

Plan:

1. `tools/compare.mjs`: region colour/value/saturation difference vs STYLE-REF (objective score). Orchestrator.
2. Agents in parallel: "colour-light" (palette, lighting, renderer, fixture lighting: global colour, contrast, bold golden shafts and pools), "props" (bigger, chunkier props, thicker outlines, crown/skull/armillary/desk/fern fixes, Avatar size), "room" (back wall height to ref, floor seam contrast, vignette, arch ring).
3. Integrate, measure with compare.mjs, commit.

State: step 1 done (`tools/compare.mjs`, results in `visual/measurements.md`: colour matches, texture is ~2x too busy, shafts too cream). Step 2 agents launched with those targets.

## User verdict: still "way, way off" (2026-12-13)

Read `visual/iteration-3-review.md` FIRST. It explains the likely reasons (global colour and value, timid light, prop scale, painterly reference vs procedural drawing, no objective measure) and how to start iteration 4: ask the user what reads most off, build an objective comparison tool, give one owner global colour and value, make the light bold, and raise the code-drawn vs sprites question.

Smaller per-area gaps noted at the end of iteration 3: back wall taller than the ref; crown small and flat; skull holes read as beads; armillary busy; desk boxy; Avatar 46px vs about 37px; arch ring stair-stepped; sunlit floor patches are hard rectangles.

## Earlier: iteration 2 of the Museum visuals, branch `stylized-pixel-renderer`

Committed. Final shot: `shots/iter2-integrate-5.png` (side-by-side via `tools/shoot.sh`). All checks green: typecheck, lint, format, 116 unit tests, 4 e2e (snapshot updated).

What iteration 2 did, per area (details in `visual/areas/<area>.md`):

- Lighting: sun straight behind the back wall, vertical shafts widening with distance, haze overlay limited to room materials (plaster, wood, parquet) so objects keep their colour, spotlight pools with a brighter rim under each Display.
- Room: calmer parquet, outlined shell/windows/side walls, windows at x 55/107/212/264, arch 137-183, Exhibit paintings 24x16 between window pairs.
- Props: dark warm-brown outlines, slim stanchions, squat pedestals with framed plaques, redrawn crown, T-rex skull, armillary; Displays derived from `WINDOW_CENTRES`.

## Next: iteration 3 candidates (not started)

Biggest remaining gaps vs STYLE-REF, most visible first:

1. Floor: ref parquet blocks are larger and cleaner (3 planks per block, alternating); ours is still busier.
2. Shafts and floor patches are fainter than the ref, and the haze dither shows as a 1px checker on the wainscot. More haze steps or a finer dither at low haze would help.
3. Armillary reads as a flat yellow disc in the light; skull, crown, armillary are 20-30% smaller than the ref.
4. Back wall is about 6px taller than the ref; paintings sit about 2px from the windows.
5. Arch mouldings and capitals are lighter than the ref; desk is boxier than the ref's curved counter; fern is less feathery.

## If you are resuming

- Read `DECISIONS.md` and this file, then run `brain/tools/shoot.sh resume-check` and compare with STYLE-REF.
- Pick from the list above with the user. The 3-agent split (lighting / room / props, each owning disjoint files) worked; see `LOG.md`.
- Integrate with: `npm run typecheck && npm run lint && npm test`, `npx prettier --check $(git ls-files)` (plain `format:check` trips on sandbox placeholder dotfiles in this environment), and `LD_LIBRARY_PATH=$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu npx playwright test --update-snapshots`.
