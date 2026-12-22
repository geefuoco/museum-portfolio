# M1B · Up-left walk revision · 2026-12-21

**Text only since 2026-12-22.** The images, sources and scripts for this study were deleted, so file and command mentions below are history. See [known mistakes](known-mistakes.md).

**Rejected for arm and leg movement.** [M1C](visitor-m1c.md) is the next study. This is one direction for Visitor A, using the accepted [turnaround](visitor-process.md). The museum still uses the old character. Keep all other headings on hold.

## What failed in the first attempt

The user spotted a dark mark below the chin, an arm that seemed to move independently of the shoulder and legs that stretched. The [first pass](visitor-m1.md) inherited a second row of ink below the jaw. The first guide and final cels also used different wrist and knee paths. A shoe can stay registered while the leg above it changes length. The old contact test passed and missed this.

The [reference studies](visitor-sources.md) inform character consistency and how to check a movement. The combat clip does not show a walk loop. For this pass I used the shoulder and elbow timing described in [Kinesiology of Walking](https://clinicalgate.com/2015/03/18/kinesiology-of-walking/) and the stance, swing and double support phases in [AAPM&R's overview](https://now.aapmr.org/biomechanics-normal-gait/). The angles, proportions and timing below are choices for this particular sprite.

## Drawing and motion

- Keep the D2 source intact. On a copy of frame 6, using zero-based coordinates on the padded 48×80 sheet, put ink at (18,28), clear (16–18,29) and use skin shadow at (20,29). This keeps a continuous jaw and tapers into the neck. Apply the edit to both resting endpoints too. Carry head and collar together, down one pixel on contact and loading, with no separate horizontal movement.
- The joint model works in forward, left and up coordinates. Project at 45° with a vertical floor scale of 0.54 after posing. The rib cage turns against the pelvis. The upper arm swings from the shoulder through roughly −18° to +6°. Add 10–18° of elbow flexion relative to it. Link lengths are 8 and 7.4 units. The left arm is forward as the right heel lands.
- Solve the knee between the hip and ankle with two 12.35-unit segments and a forward bend. Fail if the ankle is out of reach. Reduce the projected step from (15,8) to (11,6) native pixels. The revised knee flexes about 7–60°. An intermediate version extended from 37° to 6° in one exposure. Changing the late swing to roughly 34°, 20°, 7° distributes the extension across the approach.
- First fit showed rough cuffs and a sharp bend. Draw the denim around the projected knee and ease its outline into the cuff. Author the soles separately for heel, flat, roll, toe, air and pass. The new cel recipe uses each elbow and wrist for the sleeves. Remove the doubled edge at the coat. A trial far cuff extended three rows below the projected wrist. Bring it back up in the cycle and blend to D2's lower resting cuff at the ends. The far hand shows 14, 14, 9, 4, 0, 0, 0, 0, 0, 4, 9, 14 skin pixels. The torso hides it on the forward swing.
- At 2× the proof travels about 37.2 gallery units/s, down from 55.6. The 12 poses hold 70 ms each, or 840 ms per stride. Start uses frames 1–6, walk 7–18, stop 19–25. The 5.5 s route holds the world position for each exposure and includes four cycles. The lift is already in the drawings. Do not add the live renderer's extra bob.
