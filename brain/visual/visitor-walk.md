# Archived twelve-pose visitor study

**Text only since 2026-12-22.** The images, sources and scripts for this study were deleted, so file and command mentions below are history. See [known mistakes](known-mistakes.md).

The gallery now uses [a fresh Aseprite sheet](aseprite.md). The viewer, export and recording links below now point to the live guide.

The user asked for a full pass on the character and all eight walks with the station gallery unchanged. The previous timing moved the head sideways on the rear diagonals. At 3× magnification, one sprite pixel meant a three-pixel jump against the floor. The earlier [profile](side-walk.md) and [directional](directional-walk.md) studies cover foot placement and arm overlap.

## References

- Acquire explains that a smaller head relative to the body gave the team more space to show action while retaining a simple face. See [the developer interview about Octopath Traveler II](https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style). The museum visitor has a 16-row head, a short triangular chin and a distinct neck wrap. The copper hair, blue coat and right-hip satchel carry over from the earlier designs.
- Acquire describes the original game's sprite and flipbook workflow in [its Unreal Fest East talk](https://www.docswell.com/s/EpicGamesJapan/KXPWY5-UE4_UFE2018_ACQUIRE_OCTOPATHTRAVELER#p27). The museum builds complete poses into one sheet. The renderer selects a cell with nearest-neighbor sampling.
- In the [official field clip](https://www.jp.square-enix.com/octopathtraveler2/assets/mp4/top_system_field.mp4), watch the first side passage at 0.22–0.7 seconds. The traveler crosses the ground while a shape holds over multiple samples. In the [indoor footage](https://www.jp.square-enix.com/octopathtraveler2/assets/mp4/system08.mp4) around 0.65–2.1 seconds, the turn reads through the hair silhouette, the shoulders and which sleeve overlaps the coat. The [village clip](https://www.jp.square-enix.com/octopathtraveler2/assets/mp4/system05.mp4) around 3.2 seconds shows bright collars separating the face from the darker body. These are visual observations. The drawings and timings below are specific to the museum.

## What moves

The art compiler holds five sleeve positions across twelve lower-body poses. The arm slows at each end of the arc. The lower folds of the scarf turn over the shoulders and the satchel settles after contact. The hand nearest the camera stays visible. The far arm can pass behind the torso. The profile keeps the earlier heel and toe contact positions.

The [stride calculation](../../src/core/stride.ts) preserves fractional floor coordinates until the character reaches the 1280×720 canvas. A single rise and fall of one output pixel each way moves the complete figure once per step. The head and the top of the scarf stay together. The [sheet checks](../tools/walk.mjs) compare those pixels to the resting pose in every direction. They also check outlines, gaps, hand visibility, wrist jumps, silhouettes and profile sole contact.

## Review

Open the [comparison](../../references/lamplight/walk.html) in the dev server. Start with up-left, enable Travel across grid, then watch up and up-right. At quarter speed, follow the highlight in the hair against a fixed grid line. The body should continue forward through both foot contacts. Move through the frames with the arrow keys to inspect the cuffs at the bag and the raised heels. Check the [full sheet](../shots/station-walk.png) and the gallery recording for turns and stops.

In Chromium, I tracked the first gold hair highlight on the rendered canvas at 121 positions per direction over two seconds of travel at 60 Hz. All eight directions kept the same horizontal offset from the projected feet. The vertical range was two canvas pixels, and there were no reversals along the direction of travel. This checks the previous head problem. Timing and the appeal of the poses still need a visual review.
