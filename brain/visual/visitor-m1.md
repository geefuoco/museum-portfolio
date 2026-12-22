# M1 · Up-left walk · 2026-12-21

**Text only since 2026-12-22.** The images, sources and scripts for this study were deleted, so file and command mentions below are history. See [known mistakes](known-mistakes.md).

**Rejected on 2026-12-21.** The user flagged a dark chin pixel, unconvincing left arm and stretching legs. The notes below describe the superseded first pass.

The user liked the [D2 turnaround](../../references/lamplight/visitor-d2.html) and requested this direction first. No other heading or production asset changed. Save feedback here and in the [plan](visitor-plan.md) before expanding.

## Design and timing

The guide is an original joint study in local forward, left and vertical coordinates. Orthographic projection uses a 45° heading and a camera elevation of arcsin(0.54), about 32.7°. Projecting one unit forward gives a displacement of (−0.707, −0.382). The same distance to the left gives (−0.707, +0.382). The [reference measurements](visitor-sources.md) suggested testing the timing and the head independently.

- The guide sets limb order and provides joint landmarks. Its two-link knee extends too suddenly near maximum reach. In the drawing procedure, the pelvis follows the projected hip. Separate knee paths ease the extension. The guide wrists and ankles inform explicit poses on the pixel grid. The guide is approximate. Clothing contours and shoes need their own checks.
- Start from frame 6 of D2, at 48×80 with the same (24, 76) pivot. Preserve the head pixels. Move the crown, ear, collar, jacket and pelvis together through vertical offsets 0, +1, +1, 0, −1, −1 per step. Lean one pixel left once on entry and release on exit. No recurring forward head movement. The comparison with a level crown changes the neck length during load, so the main version keeps the head with the collar.
- At 01 the right heel meets the floor and the left arm reaches forward. At 07 the left heel meets it while the left arm falls back across the jacket. The far hand has a full cel even under the coat. Visible skin counts across the twelve poses are 12, 12, 12, 12, 8, 4, 0, 0, 4, 9, 12, 12. The near hand remains visible. Check the cuff through this overlap if a wrist looks as if it pops.
- The control uses eight poses in about 643 ms, with shorter reaches tied to the existing 18-unit step. It skips the first toe release and gives the shoe less time to turn. I prefer twelve poses in 758 ms. The two passing poses each hold 64 ms and the others hold 63 ms. This makes room for a toe release, a bent-knee swing, a pass under the body and a toe-up approach. The GIF has 10 ms timing units and runs in 760 ms. The slow GIF runs in 1800 ms.
- Keep steps and cadence paired. At 56 units/s, a 15-pixel projected step horizontally would move 8.1 pixels vertically. The proof uses whole-pixel (15, 8) and runs at 55.63 floor units/s. Poses and travel advance together. Independent rounding of each foot or continuous root translation under a held cel would reintroduce small slides. The renderer's existing extra lift is disabled in this proof. Revisit phase, root interpolation and depth when integrating.
- The separate start tag is frames 1–6. Walk is 7–18. Stop is 19–25 and begins with the next right contact. The two endpoints match D2 exactly. Both feet settle before the upper body releases. This is one prescribed start and landing. Arbitrary key release, turns, and collisions still need testing in integration.

## Iterations

1. Block · Pixels. Steep shins left spikes at the cuffs, and the rear foot narrowed to a point. Put the rolled cuffs above the shin layers, soften the knee path, then draw each stage of the heel roll separately.
2. First pass · Pixels. The far hand tucked away too quickly. The near sleeve seam had stray edge pixels. Adjust wrist spacing around occlusion and reconnect the seam. Preserve the standing shoe contours while loading and settling.
3. Second pass · Source. The far flat toe ended three columns left of its ankle, but the roll pivot was five columns left. Draw a shorter far roll and push-off. Keep the near toe at five columns. The initial floor projection also rounded accumulated depth at a support switch, adding a one-row jump. Use a repeated eight-row step for this test.
4. Current strip. Contact checks examine the bottom row of each shoe layer in gallery coordinates, including through occlusion. The heel stays on the row through load and the toe holds from flat contact through push-off. All 56 sampled positions across eight steps passed. This tests support at pose boundaries. The user rejected this version.
