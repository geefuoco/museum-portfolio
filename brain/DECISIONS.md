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
