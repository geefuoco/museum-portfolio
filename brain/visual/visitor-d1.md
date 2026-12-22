# D1 · Ochre jacket

**Text only for design B and the trials since 2026-12-22.** Their files and the comparison page were deleted. Design A and the concept remain. See [known mistakes](known-mistakes.md).

**A selected · 2026-12-20.** The user liked the [original concept](../../references/lamplight/sprites/visitor-d1-concept.png) and found the first redraw far from it. They explicitly prefer fidelity over a particular grid size. They liked both studies and chose the taller A for this museum.

## Current studies

| Design      | Editable source                                                      | Native strip                                               | Cell and pivot    | Display               |
| ----------- | -------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------- | --------------------- |
| A · Taller  | [Aseprite](../../references/lamplight/sprites/visitor-d1-a.aseprite) | [PNG](../../references/lamplight/sprites/visitor-d1-a.png) | 48×80 at (24, 76) | 72 visible rows at 2× |
| B · Compact | Removed                                                              | Removed                                                    | 36×54 at (18, 51) | 48 visible rows at 3× |

Both stand 144 output pixels tall, 18 more than the rejected right idle. Their feet share a floor position. The top and bottom designs on the concept sheet differ considerably in head size and limb length. Preserving that difference mattered more than the earlier target of 42 source pixels. Each drawing uses a shared 15-color palette plus transparency. Frames 1 and 2 are the down-right and right views. Frames 3 and 4 repeat those poses with the light part of the eye removed. These are four stills. The nine layers separate visible areas, including the eye light. Hidden surfaces behind limbs still need to be drawn for movement.

A leaves more room for foot roll and matches the 2× room grid. Keep the light eye area as the preview default. The user selected the proportions and left the eye treatment open.

## Iterations

1. Initial 30×48 study. The draft compressed both faces, squared off the jaws and left the compact design with long sleeves and hands. The user called out the difference from the concept.
2. First fitted pair. Fit the four concept crops independently. The crops in the viewer give the original bounding boxes. Count color boundaries along each axis and fit grid lines near those peaks, penalizing uneven spacing. Choose a palette color by center-weighted area in each cell. Repair broken contours, eyes and folds with discrete pixel strokes. Initial sampling swallowed the far eye and parts of the outline. The first repaired version still had an uneven arm edge and stray colors in the hair.
3. Second fitted pair. Tidied sleeves and hair. Comparing with the original at equal height showed B's eyes and chin sitting low, with a longer neck and different cuffs.
4. Current pair. Raised the compact three-quarter eye line, shortened the exposed neck, adjusted collar, cheek, hair tips, wrists and cuffs. The Aseprite sources above are authoritative. Continue from them for the turnaround. Use the approved concept for landmarks and spacing. Avoid regenerating the character for every frame.

## Verification and next session

- Steam Aseprite 1.3.18.7 saved and reopened both studies in batch mode. Each native strip matched the prepared pixels and alpha on all four frames. No exposed fill on the four-connected outer edge or isolated transparent holes in the base drawings. Export as four horizontal cells in original size, retaining padding.
- The production [renderer](../../src/render/station.ts) was adapted only inside a temporary browser session to accept these strips, use each pivot and provide 112×168 sprite and mask buffers with a common pivot of (56, 152). The original 96×144 buffers would crop the heads. Keep the projection origin aligned at (−28, −76) on the half-size shadow mask. Time and travel were zero and camera drift disabled. The floor points were (320, 224), (90, 225) and (175, 190). The last sample had 42 of 54 direct-light samples. All four live PNG hashes were unchanged.
- The review page combines the full B capture with a sheet of eight scene crops. Each crop covers (560, 280) through (719, 487) inclusive, including the shadow. Row A precedes B. Columns follow the native strips. Reconstructed views matched each full capture byte for byte in RGBA. Chromium checks exercised both designs, headings and eye treatments at desktop size and checked the narrow layout at 375 px. After any edit, refresh the captures as well as the native strip.
- The current gallery MCP and exporter assume 30×48 and the live format. Keep D1 files separate. Use Steam Aseprite directly for these dimensions until the tools support them. The room is unchanged. Continue the [turnaround](visitor-plan.md#d2--check-the-turn) in a new document copied from A. No walk has been tested for either candidate.

## Concept generation prompt

Built-in image generation, original concept sheet on pale mint.

> Draw an original professional pixel artist's character model sheet for a modern day Japanese indie RPG museum. Portrait orientation, four fully visible tiny pixel sprites in a perfectly spaced 2 by 2 arrangement on uniform pale mint background, no shadow, no labels, no grid lines. These are four closely matched studies of ONE same guy. TOP ROW: 2.5 heads tall small adventurous everyday young adult chibi male. Left is facing down-right at 45 degrees, we see BOTH eyes in three quarter view, right is right-facing true side profile, we see one eye. BOTTOM ROW: the same two views at exactly the same total height but super compact, 2 heads tall, bigger head and smaller body. He stands relaxed on both feet studying something at eye level just off to the right with quiet curiosity. Hands naturally hanging loose beside thighs. No walking. Mildly elevated orthographic RPG camera. Both rows very consistent. Original good-looking dark tousled espresso brown hair with distinctive side-swept fringe and one little upturned tuft, deliberate highlight planes mostly in shadow, warm medium peach skin with copper shadows, broad clear cheek, tiny confident kind eyes with horizontal upper eyelid and a narrow off-white sliver to show gaze, no sparkle, no smile. Wears a cropped ochre yellow open casual work jacket with a turned down collar over an ivory T-shirt, dark petrol indigo cuffed jeans, low oxblood sneakers with muted gum soles. No props or accessories. Strong dark aubergine pixel outlines, expressive classic JRPG character sprite design. Restrained highly controlled palette with rich cool shadows and honey highlights. Ultra low resolution 16-bit sprite at about 20 by 42 pixels per character blown up huge with nearest-neighbour display, deliberate chunky pixel clusters, extremely crisp square edges, dark one pixel outline, no dithering, no smoothed curves, no gradients, no texture, no blur. Elegant, readable silhouettes and a thoughtfully crafted appealing human character.
