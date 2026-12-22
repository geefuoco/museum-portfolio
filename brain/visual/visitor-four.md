# Four walks and idle · 2026-12-22

**Integrated.** The user liked the four-direction pass and flagged the side-view trouser cuffs. The revised cuffs follow the shin through heel strike, weight transfer, roll and swing. The profile walks are the only frames that changed. The user found the M1C up-left study still looked artificial and asked to retire diagonal artwork. Preserve the approved taller A design and D2 turnaround. Leave the museum, light, camera and floor bounds alone. No further diagonal drawings are planned.

[Gallery recording](../shots/visitor-four-gallery.webm) · [Walk loops](../shots/visitor-four-walk.gif) · [Idle loops](../shots/visitor-four-idle.gif) · [All cels](../shots/station-walk.png) · [Editable Aseprite source](../../references/lamplight/sprites/visitor-four.aseprite)

## Foot and ankle deformation at peak stride

The user reports that the foot and ankle visibly deform at peak stride in both the left and right walks. The cuff overhang was corrected in the previous pass. The exact frames and cause of this remaining distortion are unconfirmed.

In the [walk viewer](../../references/lamplight/walk.html), disable Travel and step through both profiles with onion skin. Compare the poses before, during and after each peak, including the loop boundary. Track the heel, toe and ankle against the shin on both legs. Check whether the shoe changes shape or the ankle shifts away from the shin as the foot rotates. Confirm any correction at normal speed in the gallery.

## Motion

I inspected the public WALK and IDLE previews on the right of [ZeggyGames’ template page](https://zegley.itch.io/2d-pixel-art-top-down-character-template). The useful cues were the separation of the legs at contact, the shorter swing leg at passing and the contrast between the walk and a small idle. The page lists eight walk and twelve idle frames. Those counts informed the timeline. The drawings, clothing and palette come from this project. No template assets are imported.

- The four resting views match D2 columns 1, 3, 5 and 7 exactly. The head keeps its asymmetry when switching profiles. Cells are 48×80, with feet at (24, 76) and 2× display scale. Idle is a 4.4 second sequence of timed holds, including repeats. Shoulders rise first, the head follows by one native pixel, then a short blink on the way back to rest. The rear view has no eye changes. The shoes stay fixed. Reduced motion uses the first pose.
- The walking rows share right-foot contact, load, pass and reach, then repeat with the other foot. One stride covers 48 ground units at 56 units per second. The gallery advances by distance. Aseprite rounds to 107 ms per drawing and GIFs round to 110 ms. The gallery recording shows the actual game cadence.
- The first side pass cramped the recovering shin between knee and cuff. Moved the knee higher, redrew the cuff angle and gave the heel, planted sole, roll and toe their own shapes. The sleeve starts under the shoulder and the elbow leads the wrist. Front and rear have separate shoe depths, palms and sleeve overlap. A single pixel of lateral shift carries the upper body toward the planted leg. The renderer adds no bounce. Offset the left and up rows by half a cycle so turns keep the same leading foot.
- Horizontal displacement always wins for facing. This includes steep click paths with only a little horizontal travel. The original normalized keyboard and waypoint movement still uses both coordinates. The profile is a visual convention on diagonals, so it cannot depict exact foot contact along the depth axis. Watch that tradeoff at ordinary speed before revisiting it.

## Reproduction and review

1. Use Node 24 and Steam Aseprite. Edit the saved **visitor-four** document and run `node brain/tools/walk.mjs` for the live PNG and proof. Run `node brain/tools/aseprite/check.mjs` for a second export and byte comparison. The [Aseprite guide](aseprite.md) covers the MCP.
2. To reconstruct the current revision in a temporary folder, run `node brain/tools/visitor/cardinal-build.cjs`. The [drawing recipes](../tools/visitor/cardinal.cjs) use the D2 grid and palette. The builder checks the rest poses, foot stability and silhouettes. The optional `--publish` is only for a fresh set of filenames and will refuse to overwrite an existing document. Keep later Aseprite edits intact.
3. Run `npm run dev` and visit `/museum/`. At `/references/lamplight/walk.html`, choose a view and step with arrows. Idle plays the breathing loop. Blink and Inhale select individual frames. For a live route, run `node brain/tools/walk-review.mjs` with Vite at port 5173 or set MUSEUM_URL to its root URL including the trailing slash. The output is `/tmp/museum-walk.webm`.
4. Compare the profile during travel, wrist overlap at passing, the contact change when turning, and the transition to idle. Browser checks cover the sheet, movement and pixel presentation. Visual judgment is still open.
