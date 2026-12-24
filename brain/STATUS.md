# Status

Updated 2026-12-23. **In review · Wooden gallery**, branch `wooden-museum`: the marble room is redrawn in timber and plaster from `references/GALLERY-REF.webp`. The user approved the art, and the balcony no longer moves. The Catalogue still has its compass and floor band from the old marble floor.

Before that: The user approved the new floor bounds and the redrawn clock and windows, and both are live. An orchestrating session is working through the open GitHub issues with one agent and one PR per issue. Read the open PRs and issues for live progress.

**Where the issues stand**

- Merged: Exhibit pages (6), Catalogue look (7), real Exhibit entries (8), art manifest (11), Room Layout core (12), Display resolution (13), occupied Displays only (14), Plaques (15), Museum entrance (16), Exhibit deep links (17), Live Exhibits (22).
- Merged: Rooms joined by doors (18, PR 56) and reduced motion (25, PR 60).
- Approved by the user and merged together in PR 64: the rope and construction sign (19), the Cornerstone (24) and the marble Founder Statue (23).
- The Avatar walks 1.25 times faster (PR 54), as the user asked.
- No Lobby in v1 (20): the user decided to start Visitors in the main gallery.
- Merged: the root opens the Museum and the Catalogue lives at `/catalogue/` (27, PR 65). `/museum/` sends the Visitor to the root.
- The generated art is the final art, so the issue about the author drawing replacements (26) is closed as not planned.
- v1 is feature complete. What remains is stretch work (28 to 31, 38).
- Room model (9, 10, closed): the user confirmed separate single-screen Rooms joined by doors. A second real Room needs new art that the user approves.

**Approved · Exhibit art.** The pedestals and wall frames now show the author's two projects. The user approved it on 2026-12-22, and expects to change the wall paintings later or drop them in favour of another room with more Exhibits.

- Genetic Game of Life: a brass culture dish of glowing cells (`life-fixture.mjs`) and a glider painting (`life-painting.mjs`).
- Pixel Art Tutor: a half-built apple of pixel blocks (`tutor-fixture.mjs`) and a half-drawn potion painting (`tutor-painting.mjs`).
- All four are in `brain/tools/station/`. Rebuild with `node brain/tools/station.mjs`. The two pedestal pieces are drawn from each Exhibit's `painting` in `data/exhibits.json`, with an eight-frame loop the user approved on 2026-12-22. The wall paintings stay baked into the room image.

## Walkable station gallery

**Approved · Both side walks.** The legs were redrawn on 2026-12-22 to fix the foot and ankle deforming at peak stride. [What changed](visual/visitor-four.md#foot-and-ankle-deformation-at-peak-stride).

**Four-direction visitor is in the gallery with the side-walk cuffs revised.** [Recording](shots/visitor-four-gallery.webm) · [Walks](shots/visitor-four-walk.gif) · [Idle](shots/visitor-four-idle.gif) · [Current notes](visual/visitor-four.md) · [Iteration plan](visual/visitor-plan.md). The user retired the eight-direction animation plan after M1C. Keep diagonal travel with left or right artwork.

The [current source](../references/lamplight/sprites/visitor-four.aseprite), [walk viewer](../references/lamplight/walk.html) and [Aseprite workflow](visual/aseprite.md) use four rows. Each starts with twelve timed idle frames followed by eight walking poses. The visitor and room use 2× scale. The 48×80 anchor is (24, 76).

- **What the visitor looks like now:** `src/render/walk.png`, and nothing else. Older characters, rooms, walk studies and their scripts were deleted on 2026-12-22. What was wrong with them is in [known mistakes](visual/known-mistakes.md).
- Open the root for the Canvas 2D diorama. Walk with arrows or WASD. Clicks and taps do not walk, and a touchscreen D-pad is stretch issue 38. A WASD hint shows on entry and fades after the first step or 8 seconds. The earlier WebGL scene remains at /?fixture.
- Run node brain/tools/station.mjs with Node 24 to rebuild the lit gallery, the unlit floor strip and the foreground balcony in src/render/. The architecture, perspective floor, exhibits and lighting are in brain/tools/station/. Both sunlight passes share the pane geometry from src/core/sunlight.ts. The renderer projects the current pose into the unlit strip to cast a moving shadow.
- Edit the layered source, save, then use `node brain/tools/walk.mjs` with Node 24 and Steam Aseprite to update src/render/walk.png and [the pose sheet](shots/station-walk.png).
- Run `node brain/tools/aseprite/check.mjs` to check that the live PNG and proof match the Aseprite source. Run `node brain/tools/walk-review.mjs` with the dev server on port 5173 to record /tmp/museum-walk.webm. The [new recording](shots/visitor-four-gallery.webm) shows all four walks and diagonal travel.
- `data/room-layouts/main-gallery.json` (Tiled format) holds the floor bounds, the door and the Displays in 640×360 coordinates. `src/core/room.ts` loads it and `src/core/walk.ts` moves the Avatar. Canvas output is 1280×720. The room uses integer scaling when at least 2× fits. Smaller displays fit the viewport. Reduced motion keeps the lighting, idle pose and foreground still. Obstacles follow the furniture, and an obstacle's `piece` or `door` property lets the Avatar stand behind furniture or closes a roped-off door. Displays open Plaques. Working exits are deferred.
- Verified with 371 unit tests, 79 browser tests, lint, typecheck and production build.

## Earlier (2026-12-15): user says the hand-drawn Avatar "isn't working"

The renders are not improving. The user asked for research on free methods for high-quality, non-slop art with LLMs (findings in `visual/research-ai-art.md`), then said "go for it" on the Gemini pipeline.

Pipeline state:

- `brain/tools/pixelize.mjs`: turns a fake-pixel image (AI render, magenta background) into a crisp pattern snapped to our ramps. It detects the art-pixel grid, takes a majority vote per cell over a k-means palette, drops the background and can add an optional outline. `brain/tools/pixelize-selftest.mjs` blurs and JPEG-compresses a ~24x upscale of the Avatar and checks it is recovered: 21x40 exact grid, 615/615 on the right ramp, 569/615 on the exact shade. On STYLE-REF itself the grid has to be given (`--cell 2.1`) and the result is weak (hair merges into the parquet), which is why we need clean generated sources.
- Prompts and steps for the user: `visual/gemini-prompts.md`. The free Gemini API has no image quota (2026), so the user generates in the Gemini app and saves the PNGs to `references/generated/<name>.png`.
- The user then said they prefer the agent to work without their input. Local generation is set up (`visual/local-generation.md`): stable-diffusion.cpp on the CPU, with SDXL, the Pixel Art XL LoRA and the LCM LoRA, driven by `brain/tools/regen.mjs` (image to image from the current sprite at 8x, then pixelize). Results: not better than what we have (`shots/regen-before-after.png`). Next autonomous candidate: FLUX.2-klein-4B with a pixel-art LoRA. The Gemini-app route (`visual/gemini-prompts.md`) still stands if the user is willing.

## Goal from the user (2026-12-15): clean, crisp art everywhere

The user wants a clean, crisp pixel-art look for all the art, not just the Avatar: a solid dark outline, few flat shades per part, no colour leaking past edges, nothing soft or muddy. The traced props and room parts have the same soft, many-colour, half-tone-outline look the Avatar trace had. Start with the Avatar (done), then do the same cleanup on the other traced art.

## Last finished: crisp hand-drawn Avatar (2026-12-15)

The traced Avatar is replaced by hand-drawn pixel art in `src/core/avatar-art.ts` (17 materials, outline `ink` 2, blue `jacket` hoodie). There is a new test that every pose is closed in outline. Details are in the Avatar section of `visual/areas/traced.md`; the preview tool is `brain/tools/sprite.mjs`. Checks: typecheck, lint, 148 unit tests and 4 e2e pass (snapshot refreshed). Shots `avatar-crisp-2`, `avatar-crisp-room`.

Next: apply the same approach to the traced props and room parts (`src/core/traced/`). Either hand-clean each trace into a few flat shades with a closed outline, or add a tracer pass that posterises to 2-3 shades per ramp and closes the outline.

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

1. **Tracer upgrades (done 2026-12-14, tracer agent)**: new `trace.mjs` flags (holes, patch, mirror, fringe, outline, fill, auto-trim, save-config), a reproducible script per trace in `tools/traces/`, re-traced stanchion, armillary, pedestal, fern. Results and rejected variants in `visual/areas/traced.md`; final shot `shots/tracer-3.png`.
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
