# Side-view walk study

**Text only since 2026-12-22.** The images, sources and scripts for this study were deleted, so file and command mentions below are history. See [known mistakes](known-mistakes.md).

## What the six-pose walk missed

In the previous sheet, the lifted ankle jumped from −3 to +3 sprite pixels in one change of pose. There was no drawing of the bent leg passing under the body. The near hand also moved from hanging down to a full forward reach in one change.

I sampled the bottom row of the right-facing boots at each pose center and added the distance traveled. In sprite pixels, one planted sole covered 5–8 at heel strike, 5–10 and 5–10 while flat, then 6–8 at push-off. The toe retreated two pixels as the heel lifted. Checking the ankle alone missed this.

## Drawing a step

| Pose           | What should read at game size                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| Contact        | Front heel and rear toe meet the ground. The arm nearest the forward leg trails.                              |
| Down           | The leading boot rolls flat. The knee bends to take the weight as the trailing toe leaves the ground.         |
| Passing        | The planted leg supports the hips. The free knee leads its boot past the standing leg with visible clearance. |
| Rise and swing | The planted heel lifts around the toe. The free shin swings through before the next heel strike.              |

[Raymond Schlitter’s pixel study](https://www.slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle) isolates four drawings per step from live footage. [Manning Krull’s eight-frame example](https://manningkrull.com/__pixel-art/walking.php) plots the boot path first, rolls the foot from heel to toe and offsets the darker far leg by half a cycle. [Jason Martinsen’s demonstration](https://www.animationmentor.com/blog/tutorial-animating-human-walk-cycle/) shows how the torso counters the hips and the wrist follows the shoulder. For this small visitor, keep the face stable and let the sleeve, hood and satchel carry those secondary changes.

The [American Academy of Physical Medicine and Rehabilitation’s description of gait](https://now.aapmr.org/biomechanics-normal-gait/) describes how the foot rolls from heel to sole to forefoot. The supporting knee bends as it takes weight. In the profile drawings, the rear toe is still down as the lead boot lands. Two frames later, the toe clears the floor. The hip drops a pixel under load and then rises. The satchel follows a frame later.

## Timing and review

The [stride settings](../../src/core/stride.ts) and [renderer](../../src/render/station.ts) give 18 room pixels per step × 2 canvas pixels per room pixel ÷ 3 canvas pixels per sprite pixel = 12 sprite pixels. An eight-pose loop would move the supporting foot three sprite pixels at a time. The twelve-pose loop moves it two pixels at a time and has extra drawings for weight transfer and toe-off. At 56 room pixels per second, a complete two-step loop still takes about 643 ms. The [other six directions](directional-walk.md) now use the same twelve-pose cadence.

The [sheet compiler](../tools/walk.mjs) checks the footprint at the center of each drawing in both directions. Relative to the initial position, the leading heel lands at 5, the flat sole spans 5–10 and the toe remains at 10 while the heel rises. The next step repeats 12 pixels farther along the floor. Between drawings, the character continues moving continuously, so a held pose can drift by up to one sprite pixel from its center.

In the [walk viewer](../../references/lamplight/walk.html), follow one floor mark from heel strike through toe-off. At pose centers the heel should stay put as the sole flattens, then the toe should stay put as the heel lifts. Check both directions at normal speed and quarter speed, especially the crossover, loop seam and the arm passing the satchel.

## Profile corrections · 2026-12-16

The user liked the timing of the first twelve-pose cycle. Their screenshots identified two hands alongside the resting torso, a flat boot swinging forward and a pointed knee. The first twelve-pose sheet is available under Before swing in the walk viewer. The older six-pose version remains available.

| View in the inspector                  | What to check                                                                                                    |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Right or left, Idle, Blink and Relaxed | The far arm stays behind the jacket. The visible sleeve hangs over the hip.                                      |
| Right, 04–06 of 12                     | The far shin swings through under the knee. The lifted toe trails, then rises as the heel comes forward.         |
| Right, 09–12 of 12                     | The near knee has a rounded bend. The boot clears the floor under the bag and rolls toward heel strike.          |
| Left                                   | The near and far legs exchange roles six drawings apart. Check the silhouettes with the satchel on the far side. |

The swing uses four complete leg drawings in brain/tools/visitor-profile.mjs. Drawing the knee, shin, cuff and shoe together lets the knee narrow through the bend and the boot change pitch. The first eight phases keep the existing ground contacts. Stable ground contacts alone cannot detect a problem in the airborne boot. Review the silhouette in motion and compare the neighboring poses at quarter speed.
