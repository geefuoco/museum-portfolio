# Visitor research · 2026-12-20

The user chose **the first post** as the quality target for both art and motion. Use the second for its production method. Both are references for original work. The [iteration plan](visitor-plan.md) tracks what remains.

## 1. Art direction and acting

[irbrandonl's combat post](https://www.reddit.com/r/ClaudeGameDev/comments/1ynjpuw/feedback_for_my_in_game_visuals/) describes pixel characters in a 3D setting with anime-inspired attacks. The comments single out the potion sequence, but also flag inconsistent pixel density, flat faces, rapid camera moves and weak hit reactions. Those are viewer reports. The [observations below](#close-read-of-the-supplied-footage) come from direct inspection of the user’s upload.

The same creator gave considerably more detail elsewhere about **GodScar**. These are first-person accounts of the project. The exact production steps for the linked cut remain unconfirmed.

- In the [sprite workflow reply](https://www.reddit.com/r/aigamedev/comments/1xv9pdc/comment/19sl57p20yj7k/), the creator describes using complete animation sheets as references, detailed direction and repeated corrections with Claude Opus 5.5 and Ultracode. They report more than ten attempts and less reliable results with people than monsters. Treat this as a caution about iteration cost. The PixelLab API mention elsewhere in the thread comes from a different commenter.
- In the [longer development discussion](https://www.reddit.com/r/aigamedev/comments/1xv9pdc/my_game_is_really_starting_to_come_together/) search for “small working example”. They describe using concepts for proportion and material, testing the design separately from movement, reviewing footage and only then building out effects. Their 3D work includes complex bosses. There is no evidence here that the humans used the Heron rig technique.
- [Their other alpha post](https://www.reddit.com/r/IndieDev/comments/1xx6rqv/my_25d_turnbased_rpg_game_godscar/) explains why they deliberately mix sprite and 3D scale. The [Acquire interview about Octopath Traveler II](https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style) separately describes reducing relative head size to make room for action. That gives us a proportion test for our chibi visitor.

### Close read of the supplied footage

The user supplied `Video Project (1).mp4` after Reddit playback failed. SHA-256 starts with `0e11645bbd03`. The recording is 1280×720 at 30 fps, 30.07 seconds long. Times below refer to the upload, with zero-based frames. The player, cuts, scale changes and compression are baked in. We can measure **screen positions**. We cannot recover the original cel count, grid, palette or game frame rate. Use the upload for review only. Keep the source characters and their pixels out of the museum.

#### What makes the face read

At **0.00** the leftmost figure is approximately 105 screen pixels tall from crown to sole. The head occupies roughly 40–45 px. At **4.00** the partially obscured side view gives a second estimate of about two and a half heads in height. At **5.00** the face is large enough to see why it works.

- The dark hair wraps around the back of the jaw as one mass. Most changes in value sit near the crown. A stepped hairline leaves a broad, uninterrupted warm plane above the eye. The darker cheek turns into the chin. The lower face barely needs a mark.
- One short dark horizontal over a slim light strip and a dark vertical gives the eye a direction. The light strip sits **behind** the dark mark relative to the gaze. In the close-up each vertical is roughly one visible block wide and two high. The light is part of the eye shape. A catchlight placed in the middle of a round dot would give a different expression.
- The blue sleeve comes forward against the purple shoulder. A narrow yellow band gives the torso a level reference. At **19.50** the frontal view still has distinct face, shoulder and waist shapes at a small scale. The softened shelves and the bright flask help in the close-up. Judge any new design against the sharper, unchanged museum floor as well.

The rejected [right idle](../shots/station-walk.png) is 42 source pixels tall. Its crown through chin fills about half the figure. The brightest hair streaks and white shoes compete with the small dark eye, and the projecting ear takes up much of the profile. This is a visual diagnosis. The **first trial** should give the face more space within a slightly smaller head, quiet the hair contrast and test a directional eye. A larger canvas can wait.

#### What actually moved

| Upload time                     | Visible action                                                                                                                                                                                                                  | What the shot lets us conclude                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.50–5.00 s                     | The view closes in on the table. The orange bottle goes from the worktop to eye level, then tips into the receiving flask.                                                                                                      | The camera and foreground pipe change the silhouette. Use the close view for facial structure. The table hides the stride.                                                              |
| 5.60–5.70 s · frames 168–171    | The bent arm holds against the chest across three samples. The blue bottle rises. At 171 the sleeve opens into a diagonal, the hand is higher and the head rises with the reach.                                                | The waist and receiving flask remain nearly level. This is a useful two-pose comparison. The bottle already moves before the hand reaches it, so contact is imperfect.                  |
| 5.80–6.20 s                     | The raised arm holds while the bottle tips and the stream begins.                                                                                                                                                               | One readable silhouette can carry a sustained task. Follow the cuff relative to the face while the view changes.                                                                        |
| 7.50–9.00 s                     | The large flask is held up as its contents brighten. Background posts move across the screen.                                                                                                                                   | The held profile gives the eye a stable target while the prop and viewpoint change. Counting changing video frames would overstate the number of drawings.                              |
| 9.267–9.833 s · frames 278–295  | Flask beside the head, then overhead for six samples (279–284, about 200 ms), forward at 285–286, low beside the table at 287. At 291 it is visibly clear of the figure. The body is still pitched forward as the flask climbs. | A long preparation, brief change of pose and clear separation sell the throw. The camera follows the prop. The table obscures the feet, and the return to standing is off camera.       |
| 10.50–15.00 s                   | The bottle fills the view, then light and particles cover the targets.                                                                                                                                                          | A poor window for measuring human movement.                                                                                                                                             |
| 18.50–20.00 s and 26.80–28.73 s | Music cues and afterimages accompany travel. On the last return the figure is airborne at 28.20, turns through front at 28.33, faces right at the starting spot by 28.47 and holds there through 28.73.                         | Use the rail lamp and compass as fixed landmarks. The gap to the shadow closes on return. The recovery is readable in the wide shot. No clean, repeated human walking cycle is visible. |

#### Recheck the lift after a reset

Compare frames **170 and 171** at full resolution. For each patch below, search integer offsets of ±6 horizontally and ±24 vertically for the smallest mean absolute RGB difference. Coordinates start at the top left. Values describe the best local match in the recording, with a couple of pixels of uncertainty.

| Patch on frame 170  | x, y, width, height | Shift right, down in screen px |
| ------------------- | ------------------- | ------------------------------ |
| Crown               | 290, 70, 151, 91    | 0, −19                         |
| Eye                 | 376, 220, 96, 95    | 0, −18                         |
| Purple trim         | 340, 354, 60, 28    | 0, +1                          |
| Waist band          | 353, 389, 83, 32    | 0, +1                          |
| Receiving flask rim | 679, 313, 95, 61    | 0, 0                           |

A visible block is about 19 screen pixels here. The face and crown move up together by about one block as the sleeve changes shape. There is no comparable forward thrust of the face. The lower band scarcely moves. This is evidence for a coordinated change on a **specific effort**. It gives no basis for adding a one-pixel head offset on every footfall.

### Translate both examples to the gallery

Use the first example to decide **which shapes carry the action**. Use [Heron's walk](#2-pose-construction-and-registration) to decide **how to check a repeating step**. A held expression can coexist with an active shoulder and changing sleeve overlap. In Heron's north walk even a level crown has changing shapes underneath. Neither observation requires moving the head independently to satisfy a pixel count.

Test this at a fixed camera. First compare a right profile and a three-quarter view at rest, including a dark plinth and the bright floor. Then try two drawings of the visitor arriving at a painting. In the first the weight is still coming forward. In the second the shoe stays planted, the shoulder settles, and the gaze has a distinct destination. Compare brow, collar, wrist, belt and foot against a floor seam. If the face slides forward on its own or a hand vanishes without an overlap, revise those drawings before interpolating. Keep this as a study. There is no request to change gallery interaction or lighting.

## 2. Pose construction and registration

The [second post](https://www.reddit.com/r/ClaudeGameDev/comments/1ypas27/building_a_304frame_8direction_pixelart_character/) is from the tool vendor. Its [build log](https://www.spriterelay.com/builds/eight-directions/) describes posing a 3D shape rig and rendering native pixels **before** assembling the layered Aseprite file. The 304 frames include five actions across eight angles. The authors kept asymmetric details on the same anatomical side, split a prop by depth and checked each export against the prepared design. Their [player](https://www.spriterelay.com/play/heron/) displays the active pose, pivot, frame strip and velocity. The rig software is unspecified. Buying the editing bridge alone would leave design and posing unresolved.

### Measured in Chromium

I used the public player's directional controls after the introductory attack, enabled Pivot and checked the visible walk strips for all eight headings. Each had eight thumbnails and the active frame read 95 ms in every direction. I also followed full loops for north, northwest, south and east. A full loop at that hold is 760 ms. Velocities below use the player's displayed units. The museum column uses source sprite pixels, before the 3× display scale.

| Travel    | Heron px/s       | Museum px/s          | Museum travel per pose |
| --------- | ---------------- | -------------------- | ---------------------- |
| East      | 36.9             | 37.33                | 3 right                |
| North     | 21.2             | 20.16                | 1.62 up                |
| Northwest | 26.1 left, 15 up | 26.40 left, 14.26 up | 2.12 left, 1.15 up     |

The museum's [stride constants](../../src/core/stride.ts) give 36 floor units per cycle at 56 units/s, about 643 ms per loop. Multiply room travel by 2/3 for native sprite travel, and by 0.54 for depth. With almost the same horizontal speed, Heron covers about 3.51 px per drawing to our 3. Changing only the hold risks sliding. Keep our cadence for the first experiment.

I compared the eight visible 64×64 thumbnails under “This tag's frames” with the eight walking cells per row in [walk.png](../../src/render/walk.png). For each row, take the union of fully opaque bounds, take its upper third rounded down, and compare RGBA values at fixed coordinates between consecutive drawings including the wrap. Counts include clothing and accessories. This is a diagnostic, never a quality score.

| Observation                                     | Heron                  | Rejected visitor |
| ----------------------------------------------- | ---------------------- | ---------------- |
| Visible height across walks                     | 40–53 px               | 41–45 px         |
| Adjacent pairs with a change in the upper third | 64 of 64               | 0 of 64          |
| North topmost opaque row, zero-based            | 4 throughout           | 1 throughout     |
| Northwest topmost row across eight poses        | 5, 4, 3, 4, 5, 5, 5, 5 | 1 throughout     |

In the north view, the Heron's hat and upper silhouette articulate even with a level top edge. I saw large connected areas of light and shadow separating the legs, a compact bright accent across the back and a consistent ground pivot. The hat, scarf and weapon make the silhouette unusually easy to track. We need our own landmarks. A hair mass, collar and visible wrist can do that job for a casually dressed person.

For our 30×48 cells the first row with any changed pixel within a walk is 22 or 23. In the three opposing pairs E/W, SE/SW and NE/NW, all 24 westward walking frames exactly match horizontally flipped eastward counterparts shifted by four poses. The [renderer](../../src/render/visitor.ts) uses whole cels and [stride](../../src/core/stride.ts) adds a whole-body lift. This explains how the figure can move without changing the upper drawing. Test shoulder overlap and compressed folds with the crown steady first.

**Repeat the observation.** The measured [museum PNG](../../src/render/walk.png) has SHA-256 prefix `7f365dc91909`. Use the eight walk columns 1–8, zero-based. In the Heron demo, wait for the automatic attack to finish, turn on Pivot and hold an arrow or arrow pair until the label reads walk. Count the eight tag thumbnails, excluding the scene and large preview. Compare north with northwest. In north the upper-third changed pixel counts around the loop were 174, 116, 61, 158, 191, 140, 66 and 161. Different area, subject matter and depth cues rule out a direct target count. Judge one coherent motion at a time.

## Tool choice for the trial

Use the installed [Aseprite bridge](aseprite.md) for editable pixels and playback. It already supports layers, tags and exports. Its [editor](../tools/aseprite/editor.lua) fixes cells at 30×48. The [gallery checks](../../e2e/museum.spec.ts) also expect a single border color and the current sheet dimensions. Keep exploratory sizes separate. A 64×64 cell can include substantial transparent padding.

For a motion reference, try an original jointed mannequin with a fixed [orthographic camera](https://docs.blender.org/manual/en/latest/render/cameras.html?highlight=lens+type) and [saved poses](https://docs.blender.org/manual/en/3.0/animation/armatures/posing/editing/pose_library.html). Blender was absent from the checked WSL PATH and default Windows program directory. A small offline WebGL scene with the same joints and projection is another option. No purchase or engine migration is needed to test the hypothesis. An original human-drawn turnaround is the alternative if face design remains the bottleneck.
