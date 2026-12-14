# Why the render is off from STYLE-REF

Written 2026-12-13 at the start of iteration 2, comparing `shots/baseline.png` (commit 3435848) with `references/STYLE-REF.jpeg`. The reference is about 1344x756, so one native pixel (320x180) is about 4.2 reference pixels. Coordinates below are native pixels.

What the user wants: the **art** of the reference (materials, palette, shapes, outlines, mood), but with **physically consistent light**. The reference has mistakes; copy its look, not its physics.

## 1. Lighting is the biggest gap

- Reference: each high window throws a soft, nearly vertical, downward-widening shaft of warm light that is visible in the air over the wall and floor, and ends on a display, which sits in a warm elliptical pool with a soft bright rim. Light reads as a translucent cream overlay: it brightens and warms everything under it, objects included.
- Ours: one sun direction with `sideways: 0.5`, so every window throws a diagonal stripe that lands on empty floor between displays. Floor patches only light `parquet`, so objects in the light stay dark. No pools at all. Light can only move a pixel 1 to 2 steps up a 5-shade ramp, so shafts look like hard banded stripes, not glow.
- Physics that matches the look: windows are in the back wall, the sun is behind and above it, so light travels toward the camera and down. With the sun straight behind the wall (`sideways` near 0) the shafts are vertical trapezoids, which is the reference look and is correct. Shafts widen with distance because the sun is not a point and skylight scatters (penumbra grows with distance). Place each display where its window's floor patch lands, and the patch lights it. The extra warm pool around a display can be a ceiling spotlight (a real museum has these), which also makes the rim physical.
- Shadows should fall away from the light (toward the viewer, so down the screen), short because the sun is high.

## 2. Floor reads as noise

- Reference: large parquet blocks (about 13 to 14 px) alternating horizontal and vertical planks, low contrast between planks, each plank with a faint light top edge and a dark seam. Calm, so props read on top of it.
- Ours: busy grain, high-contrast seams, blocks visually fragmented.

## 3. Outlines are missing

- Reference: everything has a 1px dark warm-brown outline (not black): every prop, the room shell, the wainscot, the arch. The room shell has a thick dark outer border with a lighter inner bevel and an outer dark void.
- Ours: most props have none, so they melt into the floor.

## 4. Proportions and composition

- Reference stanchions are slim (about 2 px wide, 11 to 12 px tall, ball top, small round foot). Ours are thick and tall with big plates.
- Reference pedestals are squat wooden cubes with a darker top lip and a small brass plaque. Ours are tall boxes.
- Reference: displays sit directly below windows (windows at about x 55, 107, 212, 264; displays under them), the arch is at about x 137 to 182. Lots of open floor.
- Our Exhibit paintings are large and saturated and pull focus. They are Exhibits, so they stay, but should sit in the wall composition.

## 5. Pipeline constraints that cause this

- 5 shades per ramp plus band quantization limits how soft light can look. The warm overlay (`warmth`, mixing toward `glow`) is the existing tool for a translucent look; use it more, and dithering at band edges.
- "Never aimed at a Display" in ADR 0001 forced light to avoid the displays. That rule is dropped this iteration (see DECISIONS.md).
