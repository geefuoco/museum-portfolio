# Reproducing the museum visitor

Working notes for a possible future skill. Keep the procedure in this project while the turnaround and gait are being tested.

Start with the [two reference studies](visitor-sources.md), the [exact concept prompt](visitor-d1.md#concept-generation-prompt), and the [accepted concept sheet](../../references/lamplight/sprites/visitor-d1-concept.png). The [D1 record](visitor-d1.md) contains the first rejection, successive repairs, both source files and screenshots. The [plan](visitor-plan.md) identifies the latest open step.

## What mattered

- The first reference established the visual target. Look at the 5.00 s profile, the reach in frames 170–171 and the recovery at 28.47 s. An eye with a trailing light area, connected hair mass, clear cheek, contrasting sleeve and stable waist can communicate the action. Use original artwork throughout.
- The second reference established a way to inspect movement. Check each direction on the ground with a constant pivot and separate the body motion from the head, hair and clothing. The first clip has no clear walking loop. Heron's timing is specific to its velocity.
- Get a concept with two angles before picking a grid. The user liked this concept and rejected a freehand reinterpretation at 30×48. A and B both worked once they followed the concept proportions. The user chose taller A and kept B.
- Keep the actual input. Repeating an image prompt can yield a different subject. The original 887×1774 mint sheet has SHA-256 `c8a19a72f21c865b522b37503e4dd28f3d69ad287d2cc36cfbf146267feb4590`.

## Fitting the drawing to its own grid

The source has large, soft-edged painted squares of variable width. Work from the original PNG. Compare the character against the whole composition at the intended display size before choosing the resolution. For A, the head takes about 26 of the 72 visible rows. The three-quarter and side views each use 29 columns. B uses 32 columns and 48 visible rows. At 2× and 3× respectively these have the same apparent height.

1. Pick a small set of representative flat colors. Reserve the mint swatch for empty space. Use the same ink, hair, skin, sleeve and denim colors across views.
2. Crop each view tightly. Count horizontal and vertical color transitions separately. Find the strongest grid close to the expected pitch, allowing for locally uneven cells. Vote within each cell, favoring its center. Compare the first reduction to the concept before correcting anything.
3. Inspect every silhouette break, split cluster, eye, wrist, collar and sole. A single missing pupil or one pixel of neck length can change the likeness. Record the corrections separately. They are specific to the drawing.
4. Check native and display sizes in the actual gallery. Lock the floor contact, exposure and camera. The unlit comparison catches contrast lost under sunlight. Use a separate silhouette and grayscale check. Save the layered Aseprite file, reopen, export and compare decoded RGBA against the target pixels.

## Turnaround concept prompt

Built-in image generation with the original mint concept as the sole image reference. [Save this second input sheet](../../references/lamplight/sprites/visitor-d2-concept.png) alongside the first. SHA-256 `d5da10f1f0a5ebd53d267eadc32f4c7bfa2701fd9161c68f662ccf53b7a42d63`. The middle drawing came back facing up-right. Use the actual orientation when labelling the crops.

> Create the missing views on an original game sprite turnaround for the TALLER boy on the TOP ROW of this reference. Use ONLY the design of the two TOP sprites. Keep this exact character design, proportions, posture and colors. No short big-head versions from the bottom. New single landscape model sheet, three FULL BODY drawings side by side on flat pale mint. No text, captions, grid marks, shadows or reflections. Same scale and baseline for all three; fully visible head tuft down to soles. LEFT sprite faces precisely straight FRONT towards us, both eyes visible, feet apart. MIDDLE sprite faces diagonally AWAY from us looking to screen LEFT, back three quarter at 135 degrees, we see his jacket BACK and a little left-facing cheek and ear but no eye, near sleeve on screen right. RIGHT sprite faces directly away, pure BACK, his two heels and ochre jacket back visible, no face. Same pose, relaxed straight standing with loose arms down near his hips. He is roughly 2.7 heads tall, head width 40 percent of height; slim, longish straight legs in indigo cuffed jeans, deep red sneakers with warm beige soles. Tousled dark espresso brown side-swept bangs, sparse warm brown chunky highlights and a single little tuft, warm peach skin with copper shadows, calm gaze, short upper lid over tiny vertical dark eyes with ivory sliver, no mouth, short ochre casual jacket with folded collar over ivory T-shirt. Match the chunky low-resolution crisp pixel art of the reference TOP row exactly, coherent clusters, heavy one-pixel dark aubergine outlines, two-tone flat shading. No accessories, no extra seams, no fine detail, no extra drawings. Each sprite should look like a 29x72 original sprite enlarged with nearest neighbor.

## Rebuild and verify

Run these commands at the repository root with Node 24, dependencies from `npm ci`, and Steam Aseprite. Tested on WSL with Aseprite 1.3.18.7. Override `ASEPRITE_BIN` if installed elsewhere. The browser proof requires the Playwright Chromium version installed for this checkout.

```sh
node brain/tools/visitor/replay.cjs
LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu" node brain/tools/visitor/proof.cjs
```

1. [Replay](../tools/visitor/replay.cjs) checks both input hashes. It creates a new scratch directory and prints its path. [fit.cjs](../tools/visitor/fit.cjs) holds the palette, pixel voting method and D1 crop bounds. It uses the PNG reader bundled with the locked Playwright version. Confirm that import if upgrading Playwright.
2. [D1 corrections](../tools/visitor/d1-edits.json) store changed pixels as runs of `[row, firstColumn, lastColumnInclusive, colorIndex]` from the upper left of each crop. The four D1 views required 214, 102, 154 and 97 changed pixels. [d1.lua](../tools/visitor/d1.lua) builds and reopens both nine-layer sources. The four-frame PNGs must match the saved D1 strips in decoded RGBA.
3. [turn.cjs](../tools/visitor/turn.cjs) keeps the two open-eye A drawings and fits three more views from the second input. [D2 corrections](../tools/visitor/d2-edits.json) repair the front, up-right and back crops with 492, 322 and 370 changed pixels. Check the brow, central fringe, space between trouser legs and cuff height. The starting eight-angle block uses mirrored left views. [Angle corrections](../tools/visitor/angles.json) use full 48-column coordinates before adding four rows of top padding. The left view keeps its own tuft, and the rest of its hair mirrors the right view. These strokes change the tuft, sleeve overlaps, cuffs and sneakers. After editing a drawing, use `corrections(raw, edited)` with two independent arrays of objects containing palette-index rows to record new runs. Reusing these runs on a different drawing will corrupt it.
4. [d2.lua](../tools/visitor/d2.lua) takes the dimensions, palette and layer names from the rebuilt A. It builds a separate source, reopens it, then exports the sheet and turn GIF. Replay verifies padding, solid outlines, single-pixel holes, both original poses and fixed lower-body pixels in the arrival study. It compares all 26 exported frames with the intended artwork and the saved sheet. Use `--candidate` only when comparing an intentional revision against the previous file by eye. It skips the last D2 comparison. Replay leaves the originals intact.
5. [proof.cjs](../tools/visitor/proof.cjs) reads the **saved** D2 PNG. It runs the station renderer in a browser with a temporary sheet and buffer substitution. It refreshes the six D2 PNG captures in `brain/shots`. Geometry, lighting, time, travel and anchors match the [D1 check](visitor-d1.md#verification-and-next-session). Add the painting at floor position (267, 194). The script checks for renderer changes before substitution. The live source tree stays untouched.
6. Review the [turnaround](../../references/lamplight/visitor-d2.html). Select a heading, compare its gaze in both lighting conditions, use the registration guides, play the turn, then check the painting poses. Preserve prior versions when making revisions. The archived prompt, inputs and repairs reproduce this particular result. The transferable method is to fit each new design, correct it at native scale, then compare it in context.

## D2 · ready for visual review on 2026-12-21

[Editable Aseprite](../../references/lamplight/sprites/visitor-d2.aseprite) · [Native PNG](../../references/lamplight/sprites/visitor-d2.png) · [Turn GIF](../shots/visitor-d2-turn.gif) · [Enlarged](../shots/visitor-d2-detail.png) · [Gallery](../shots/visitor-d2-proof.png) · [Direct sun](../shots/visitor-d2-light.png) · [Lids](../shots/visitor-d2-eyes.png) · [Painting](../shots/visitor-d2-painting.png)

- A uses 48×80 cells at pivot (24, 76), drawn at 2×. The open-eye light is a working choice. The nine layers separate visible colors and regions, with skin underneath the eyes. The limbs still need individual drawings for motion.
- Read the first three rows clockwise from right, down-right, down, down-left, left, up-left, up, up-right. Aseprite frames 1–8 show open eyes, 9–16 show half lids and 17–24 show closed lids. Facing away holds the pose. The viewer uses 40, 70 and 40 ms through a blink. Its guides are fixed comparison lines, independent of the pixels.
- Frames 25 and 26 occupy the first two cells of the last row. The gaze changes from left to up-left as the rear shoulder settles. Everything from the waist down stays registered. The turn is a direction test. The two painting poses test a stop. Walking remains untested.
- First revision. The rear diagonals had a continuous dark stripe in the lower leg, merged calves and no visible laces. The second revision divides the calves, gives the near shoe a toe and laces, and connects the sleeve seam.
- Checked the saved PNGs against a fresh replay, the D1 backups against their checksums, and the four live textures before and after. Chromium exercised all eight headings, stepping, autoplay, blink, arrival, guides and narrow layouts from 320 px. The GIF decoded as 12 looping frames. Visual feedback is pending.

The next step at D2 was to record feedback in the [plan](visitor-plan.md) and use up-left for a single start, loop and stop study. Keep the implementation here until the workflow proves useful for animation and the user asks for a skill.

## Motion follow-up · 2026-12-21

The user liked D2 and requested the first walk. [M1 records the up-left study](visitor-m1.md), timing comparison, heel and toe checks, editable files and replay commands. Keep the original drawings and research here as inputs. The skill idea remains deferred.
