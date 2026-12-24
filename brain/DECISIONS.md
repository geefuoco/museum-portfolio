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

## 2026-12-15

- **The target look is clean and crisp pixel art, for all the art.** A solid dark outline, a few flat shades per part and no colour bleeding past edges. Traces that stay soft or muddy are not good enough even when their SSIM is high. User decided.
- **The Avatar is hand-drawn, not traced.** The trace could not be made crisp, and deriving poses from one trace detached the arm and distorted the face. User asked for crisp; orchestrator chose to hand-draw.
- **Art comes from an image model plus deterministic cleanup, not from an LLM placing pixels or tracing STYLE-REF.** The user generates assets in the Gemini app (free), and `pixelize.mjs` converts them to patterns on our ramps, so lighting keeps working. This answers open question 4 (sprite images allowed): yes, as generated images converted to patterns. User approved ("go for it") after the research summary.

## 2026-12-20

- **Visitor art and motion.** The user chose [irbrandonl’s combat example](https://www.reddit.com/r/ClaudeGameDev/comments/1ynjpuw/feedback_for_my_in_game_visuals/) as the stronger quality reference. Use the [Heron demo](https://www.spriterelay.com/play/heron/) for pose construction and registration. The user rejected the current visitor and reopened the choice of art tools. The [iteration plan](visual/visitor-plan.md) keeps technical verification separate from visual acceptance.

- **Visitor proportions.** The user liked the [ochre jacket concept](../references/lamplight/sprites/visitor-d1-concept.png) and prioritized a faithful likeness over keeping any specific grid. The [D1 sizes](visual/visitor-d1.md) are experiments. No final size, design or eye treatment is approved.

- **A selected for the museum.** The user liked both D1 designs and chose the taller A. Keep the [archived pair](visual/visitor-d1.md) intact and work from a copy of A. Eye treatment and motion remain open.

- **D2 to M1.** The user liked the [turnaround](../references/lamplight/visitor-d2.html) and asked to proceed with the up-left walk. Keep A's proportions and D2 likeness through the movement study.

## 2026-12-22

- The user retired diagonal walk artwork after M1C. Show four walks and idle. Any horizontal movement uses the corresponding profile, including diagonals. Preserve travel on both axes. See [four-direction notes](visual/visitor-four.md).

- **Rejected art is deleted, not kept as bad examples.** A model that opens an outdated image may copy it. Lessons are kept as text in [known mistakes](visual/known-mistakes.md). This covers design B, the archived D1 pair, all retired walks and the old screenshots, and replaces the earlier note to keep the D1 pair. User decided.

- **Keyboard walking only.** Clicks and taps no longer move the Avatar, and a WASD hint greets the Visitor and fades. The Museum is view-only on touchscreens until a D-pad is added (stretch issue 38, not a priority). User decided.

- **Exhibit copy and media published as drafted.** The entries in `data/exhibits.json` were drafted from the public repos and live sites. User approved.
- **The Catalogue is the Museum's printed guidebook.** Parchment pages, midnight panels, the gallery floor's compass and band, and Jersey 15 (OFL, self-hosted) for headings. Colours and fonts live in `src/styles/tokens.css`, shared with the Museum page. Orchestrator.
- **Browser tests that need special content use a second build.** `SITE_CONTENT=e2e/fixture-site` swaps the data and public folders. Orchestrator.
- **Obstacles in a Room Layout must overlap, not just touch.** The Avatar can stand on an obstacle's edge, so two that only touch leave a seam to walk through. Validation does not catch this. Orchestrator.
- **Displays are the two pedestals**, `west-pedestal` and `east-pedestal` in Room `main-gallery`. The wall paintings are decoration. Orchestrator.
- **Pixel art is extremely crisp or it is not used.** This covers page decoration such as logos, borders and thumbnails, as well as the Museum. Exact grid, clean symmetry, whole-number display scale. The user likes the Catalogue design but rejected its first compass as sloppy. User decided.
- **Exhibit styles live in `src/styles/exhibit.css`**, shared by the Plaque and the guidebook. Page styles stay in `guidebook.css`. Orchestrator.
- **The balcony stays soft.** It is out of focus on purpose and is the one exception to the crispness rule. User decided.
- **The Avatar walks at 70 units per second**, 1.25 times the first pace. Frames advance by distance, so the feet stay planted at any speed. User decided.
- **The dish and apple loop on their pedestals.** The dish runs eight real Game of Life generations, then cuts back to the approved still. User approved.
- **No 16x16 tiles and no CC0 placeholder pack.** The Museum has its own approved art. `src/render/art.ts` names every image, and the build checks each one. Orchestrator.
- **An Exhibit page opens the Museum over itself**, unless the Visitor has started reading or uses a small touch screen. Orchestrator.
- **Escape inside a running Live Exhibit belongs to the product.** Close always works. Orchestrator.
- **No Lobby in v1.** The Visitor starts in the main gallery, and the Founder Statue stands there. A Lobby can come later as another Room. User decided.
- **The Founder Statue is the marble draft reading a book**, right of the arch. User chose it over a bronze with a giant pencil. The Cornerstone moves to the pillar left of the arch, because the statue would cover its first spot.
- **The generated art is the final art.** The author will not draw replacements, so issue 26 is closed and the spec no longer plans for placeholders. New art still needs the user's approval and must be crisp. User decided.
- **The Museum is the site's main address**, with a short introduction for touch devices and for browsers where it cannot open. User approved.
- **Rooms are separate single screens joined by doors**, not one scrolling map. The side-by-side prototype was skipped. Issues 1, 9 and 10 are closed. User confirmed.

## 2026-12-23

- **The Avatar may walk wherever the floor is open.** The user outlined the bounds in red on a screenshot. Obstacles follow the furniture instead of one wide block, and furniture covers the Avatar behind it. User decided the bounds; walking behind the Founder Statue was read from the outline.
- **No depth blur on the back wall.** It smeared the clock and window. The balcony and the lower foreground keep theirs. Orchestrator.
- **The clock and windows are painted after the lighting**, in flat shades with a dark outline like the style reference. User approved the art.
- **The main gallery is timber and plaster, not marble.** The user gave a new reference, `references/GALLERY-REF.webp`: plank floor, braided rug, side rugs, panelled wainscot, oak-and-acorn banners and wooden pedestals. No stars on the pedestals or banners. It wins over STYLE-REF for this Room. User decided, and approved the drawn result.
- **The balcony is crisp.** This replaces the 2026-12-22 decision to keep it soft, because the new reference shows it in focus. The lower foreground is no longer blurred either. The user approved it.
- **The balcony stands still.** It no longer shifts as the Avatar walks. User decided.
- **The Catalogue matches the wooden gallery.** Timber replaces midnight in `tokens.css`, which also colours the Plaques. An oak-and-acorn medallion replaces the compass and the gallery's carved frieze replaces the star band. This updates the 2026-12-22 guidebook entry. User asked for the restyle and approved the result.
- **Oak leaves are drawn from the leaf's anatomy**, in `brain/tools/station/oak.mjs`: rounded lobes, deep notches and veins. The user rejected the first leaves and chose design D of four: two fanned leaves behind one acorn on the medallion, and one upright leaf over an acorn on the banners.
- **Outlines show what matters.** Exhibits, the statue, the sign, the ropes and the Avatar have a near-black outline (`bark`). Furniture has a softer one in its own colour. Walls, posts, windows and the arch have none, only light and shade (`groove`). The balcony has none either and is darker, as the nearest layer. The user pointed out the problem; the exact split is the orchestrator's.
- **The arch is plain and the posts have no brackets.** User decided. The narrow post by each window is gone too, so the Cornerstone's lozenge now sits in the skirting board, in the same place.
- **The WebGL demo at `/?fixture` is removed**, with its art code, its tests and the tracing and image-generation tools that only served it. It shipped to every Visitor and no longer matched the Museum. Its notes, which older entries here name (`visual/diagnosis.md`, `visual/iteration-3-review.md`, `visual/areas/`, `context/rendering-today.md`), are condensed in [the first look](visual/first-look.md). User approved.
