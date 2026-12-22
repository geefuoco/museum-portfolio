# M1C · Up-left walk with a joint overlay · 2026-12-21

**Text only since 2026-12-22.** The images, sources and scripts for this study were deleted, so file and command mentions below are history. See [known mistakes](known-mistakes.md).

**Retired.** The user found it still artificial. The user rejected [M1B](visitor-m1b.md) because the arms and legs still looked wrong, especially the bend in the arm. They asked for a closer look at the tutorial from 21:50 and the bone structure. Keep the accepted D2 character, other directions and live room unchanged.

## What the research changed

I inspected temporary, video-only clips obtained with yt-dlp in Video Understanding. These observations refer to the pictures and timeline. I did not review the narration. The sprite, poses and colors in this project are original.

- In [AdamCYounis at 21:50](https://youtu.be/aios4kDJZsc?t=1310) the artist is working on a simplified side view against a tile. The arm is hidden during individual leg edits. At [24:09](https://youtu.be/aios4kDJZsc?t=1449) the isolated leg passes between support and swing. At [34:32](https://youtu.be/aios4kDJZsc?t=2072) both legs are visible with separate colors. That sequence prompted the separate views in the reviewer.
- At [36:55–37:27](https://youtu.be/aios4kDJZsc?t=2215) the sketch shows a direction arrow and opposite bends above and below the waist. At [42:48–42:50](https://youtu.be/aios4kDJZsc?t=2568) watch the colored shoulder block and the direction of the forearm against the body. At [43:39](https://youtu.be/aios4kDJZsc?t=2619) the artist checks playback at small size. [Part 2](https://youtu.be/jUaytU-XJ-U?t=110) also uses separate colors and neighboring poses to reason about depth. Use the drawings to understand motion. Do not transfer their exact silhouettes to the taller visitor.
- [Kang and colleagues](https://pmc.ncbi.nlm.nih.gov/articles/PMC10277704/) measured shoulder and elbow motion separately. [Romkes and Bracht-Schweizer](https://www.sciencedirect.com/science/article/pii/S096663621730098X) found that speed affects both amplitude and timing. For animation, this suggested testing the relative timing of upper and lower arm and the overall pace together.
- The CMU site timed out. I measured [the MASS research project's walk.bvh](https://github.com/lsw9021/MASS/blob/master/data/motion/walk.bvh) instead. This is one reference motion. Its recording provenance was not independently verified. The measurement script reconstructs positions via the ZXY hierarchy, takes 12 samples from 132 frames at about 120 Hz, and aligns the opposite side by half a cycle. Frame 101 near maximum forward ankle reach is the approximate origin. Run `node brain/tools/visitor/measure-bvh.cjs /path/to/walk.bvh` on the original file. SHA-256 starts with `be220794094d`. No BVH data is required or bundled for playback or rebuilding.

Some measured segment pitches in degrees from downward vertical, positive forward, rounded after averaging left and right positions relative to the hips. These are sagittal projections. They are not clinical joint angles. Phase is zero-based for **one** side, starting at that foot's approach to contact.

| Phase | Upper arm | Forearm | Thigh | Shin |
| ----- | --------: | ------: | ----: | ---: |
| 0     |       −12 |       0 |    22 |   21 |
| 3     |        −1 |      12 |     7 |    0 |
| 6     |         3 |      45 |    −9 |  −23 |
| 8     |        −1 |      20 |    10 |  −41 |
| 9     |        −3 |       9 |    25 |  −38 |
| 11    |       −12 |       2 |    26 |    7 |

The thigh already points forward at phase 8 while the shin still trails. The upper arm barely changes from phase 5 to 7 while the forearm peaks and starts back. That was more useful than imposing a single regular arc on the whole arm.

## Applying it to this visitor

1. M1B's fixed bone lengths were insufficient. The sleeve could still kink or a cuff stay level as the forearm turned. The old test only sampled the elbow, knee, ankle and hand. The revised skeleton has opposing rotations of the shoulder and hip axes, lateral weight transfer, a separate elbow angle curve, and lateral arm movement. The elbow flexion input ranges from 7° to 26° for this character. The knee bends in the opposite direction. Segment lengths are checked before projection.
2. The new pixel drawings use seven near-sleeve shapes plus turning hands. Draw the tucked sleeve on the far side even when it will be covered. The first overlay showed the shoulder sitting above its sleeve. I tried extending the sleeve, which put a bump beside the neck. I moved the shoulder centers inward and lower to fit D2 and let the arms hang out slightly from the body. The visible far-hand counts now run 14, 14, 10, 5, 0, 0, 0, 0, 0, 5, 10, 14.
3. Move maximum knee flexion later, around passing. Change the angle of the cuff and pitch the shoe independently. Draw the trouser contours as whole-pixel runs around the projected bones. Smoothing the guide alone left a one-row reversal that made an extra bend. Check the seams at 04–06 and the boot on the far side at 08–10.
4. One stride now takes 960 ms, up from 840 ms. The step still travels 11 columns and six rows in the cell at 2×. That gives about 32.6 floor units/s. I chose a quieter pace for the museum. This is slower than the app. The proof holds position for each exposure. It uses the revised M1B chin with D2 preserved separately.
