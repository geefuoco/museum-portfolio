# Front, rear and diagonal walks

**Text only since 2026-12-22.** The images, sources and scripts for this study were deleted, so file and command mentions below are history. See [known mistakes](known-mistakes.md).

The user approved the two profiles and rejected the first twelve-pose redraw of the other directions. That version passed every generator check. Its straight legs changed length like pistons and its hands spread to either side of the body on one diagonal contact. The hands came together again on the opposite contact. Watching the shoulder line and both boots together makes this easy to see.

## Examples used for the redraw

- [Final Boss Blues, Walk Cycles Part 2](https://finalbossblues.com/walk-cycles-part-2/) builds a front walk with visibly different arms. The nearer hand gains size and light. In the museum this is particularly useful where a hand passes the leather bag. The retreating sleeve darkens and the advancing cuff turns toward the viewer.
- [Raymond Schlitter, Top Down Character Sprites](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites) shows a small walk beside a run on the same grid. The walk leaves out the longest reach. Check that the museum's trailing foot rolls up behind the knee instead of extending flat out to the side.
- [Schlitter, Top Down Character Animation](https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation) compares aligned poses around a circle. The illustrated movement is a run. Use the synchronized comparison to judge shoulder rotation, head movement and limb thickness. The stride length and tempo here come from the approved museum profiles.
- [Brendon Bancer's 32-pixel eight-direction character](https://brendon-bancer.itch.io/top-down-character-base-8-directions-6-frames-32x32) and [banado's isometric walk](https://banado.itch.io/isometic) show how a three-quarter view changes between steps. In banado's animated preview, follow the upper-right figure through the rear three-quarter and front three-quarter views. At one contact the legs overlap. Six museum poses later the boots are apart. Keeping a full hand outside both sides of the coat throughout the swing made the shoulders look too wide.

## How to review

Open the [walk viewer](../../references/lamplight/walk.html) and choose Before redraw for the first twelve-pose pass or Before head fix for the most recent timing change. Use Travel across grid at normal speed first. Then step with the arrow keys at the same phase in all directions. Check the [museum](../../museum/) with keyboard turns and click travel, including stopping on a wide stance. The recording covers the diagonal and depth walks from approximately 11 to 20 seconds.

| View                     | What to follow                                                                                                                                                                                                       |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Down and up              | Watch one knee, then one boot for the entire cycle. The knee changes shape while taking weight. The advancing toe and raised heel expose different parts of the boot. Both hands should read beside or over the bag. |
| Down-right and down-left | Compare 01 and 07. The leading leg crosses the other in one contact. Watch 04 through 06 for the far boot swinging through and 09 through 12 for the near leg passing.                                               |
| Up-right and up-left     | Check the far wrist at both ends of its swing and the near wrist over the bag. The far arm can pass behind the coat. Check the rear sole as the heel rises.                                                          |
| Turning                  | Hold the frame and switch headings. Follow the same anatomical foot. The strap and satchel stay on the visitor's right hip.                                                                                          |

The leg drawings are pairs anchored twelve pixels above the ground. Each row of pixels describes the combined shape of both legs, including their overlaps. The two diagonal contacts have independent drawings. The sleeves and coat handle depth, shoulder turn, hood folds and follow-through. The [compiler](../tools/walk.mjs) checks solid outlines, connectivity, palm visibility and large jumps. It cannot judge weight transfer, rhythm or appeal. Review movement at the size of the character in the gallery.
