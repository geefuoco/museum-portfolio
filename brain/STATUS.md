# Status

Updated 2026-12-13.

## Current: iteration 3, redraw at 640x360 with 9-shade ramps

Foundation committed (see DECISIONS.md, iteration 3). Everything still renders through the bridge, so the app looks like iteration 2. Next: agents convert their areas to native 640 coordinates and 9 shades, drawing directly on the frame instead of through `fiveShadeLayer`, then redraw with reference-level detail.

| Area                 | Files                                                                   | State                     |
| -------------------- | ----------------------------------------------------------------------- | ------------------------- |
| Foundation           | palette, raster bridge, renderer grid, fixture constants                | done (iter3-foundation-1) |
| Room                 | architecture.ts, drawArchitecture                                       | pending                   |
| Props                | furniture.ts, curiosities.ts, drawShadows/drawFurniture/drawCuriosities | pending                   |
| Paintings and Avatar | paintings.ts, wall-hangings.ts, avatar.ts, drawHangings, drawAvatar     | pending                   |
| Lighting tune        | lighting block of fixture-room.ts, lighting.ts, renderer                | pending, after the others |

## Last finished: iteration 2 of the Museum visuals, branch `stylized-pixel-renderer`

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
