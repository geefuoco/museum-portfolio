# Decisions

Appended. Each entry: date, decision, why, who decided.

## 2026-12-13

- **Brain lives at `brain/` and is committed.** Why: sessions get interrupted by token limits; history and decisions must survive. User decided.
- **STYLE-REF is the only target reference.** `reference-photos/` is old comparison output from the previous agent (gitignored). User confirmed.
- **Match the art of STYLE-REF, but light physically.** The reference has bad examples; copy its materials, shapes, palette, outlines and mood, not its physics. User decided.
- **Iteration 2 scope is everything that differs**: lighting cones and pools, floor and outlines, prop proportions, painting size. User decided.
- **Iteration 2 runs as 3 parallel agents** (lighting, room shell and floor, props and layout), integrated and committed on `stylized-pixel-renderer` at the end. User decided.
- **Sunlight may land on Displays.** Drops the "never aimed at a Display" rule from ADR 0001: with the sun straight behind the back wall, displays placed below windows are lit, which matches the reference and is physically correct. ADR 0001 is updated in the same commit. Decided by the orchestrating agent from the user's "physically realistic" direction.
- **Sun direction is near straight behind the back wall** (`sideways` about 0), so shafts are vertical, widening with distance. Orchestrating agent, from the physics argument in `visual/diagnosis.md`.
- **Haze only falls on the ramps a light is limited to.** Air shafts haze plaster, wood and parquet, not the objects, so objects in the light keep their colour like the reference. Slightly less physical than haze over everything; chosen for readability. Orchestrator.
- **`brain/` is excluded from eslint.** It holds tooling scripts, not app code. Orchestrator.

## 2026-12-13 (iteration 3)

- **Why iteration 2 still looked way off: resolution and shade count.** Zooming the reference shows its smallest details (crown points, gem, outlines) are about 2 reference px, so its effective canvas is about 640x360, not 320x180. It also uses soft in-object gradients our 5-shade ramps cannot express. User asked whether resolution was the constraint; it was.
- **The world is drawn at 640x360, and light and dither run on that grid.** User approved. The old 320x180 world + 2x detail layer split goes away once every drawing function is converted.
- **Ramps have 9 shades.** User approved "about 8"; 9 was chosen because the old shade s maps exactly to 2s (old colours kept at even shades, in-betweens interpolated), so old art converts without colour change. Neutral shade is 4. Lighting strengths are in shade units, so they doubled.
- **Temporary bridge while converting:** `overlayFiveShadeWorld` (draw a 320x180, 5-shade layer and composite it onto the 640 frame) and `ninefoldShades` (double shades of shapes already at 640, used for the Avatar) in `src/core/raster.ts`. Delete both, plus `half`/`twice`/`fiveShadeLayer`/`shadow` in `src/fixture-room.ts`, once nothing uses them. Orchestrator.
- **Bridge removed; one pixel size everywhere.** The detail-layer exception in ADR 0001 is gone. Orchestrator.
- **Prop outlines use `ink` 5, not `wood` 0**, because haze lights `wood` and washed outlines out in the shafts. Props agent.
- **Open, for the user:** keep the Museum fully code-drawn, or allow hand-made or generated pixel-art sprites to match STYLE-REF more closely. Not decided. See `visual/iteration-3-review.md`.
- **ADRs removed.** `docs/adr/` (0001 own engine and code-drawn pixels, 0002 static pages per Exhibit) is deleted because the ADRs were constraining the visual work and "poisoning the context". Useful, non-binding facts are kept in `context/former-adrs.md`. References in CLAUDE.md, `docs/agents/domain.md`, spec.md, art-direction and the eslint message are removed. Decisions now live only here. User decided, 2026-12-13.
- **Art direction trimmed, not deleted.** Kept the world brief, reference workflow and lock rules (they describe the target look). Removed the prescriptive drawing rules (code-only, every pixel on a ramp, banded light, native resolution), now non-binding in `context/rendering-today.md`. Lock rule now: the reference wins, except light stays physically consistent. User: keep it if it makes sense; orchestrator judged which parts do. 2026-12-13.
