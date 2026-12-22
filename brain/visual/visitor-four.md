# Four walks and idle · 2026-12-22

**Integrated.** The user liked the four-direction pass and flagged the side-view trouser cuffs. The revised cuffs follow the shin through heel strike, weight transfer, roll and swing. The profile walks are the only frames that changed. The user found the M1C up-left study still looked artificial and asked to retire diagonal artwork. Preserve the approved taller A design and D2 turnaround. Leave the museum, light, camera and floor bounds alone. No further diagonal drawings are planned.

[Gallery recording](../shots/visitor-four-gallery.webm) · [Walk loops](../shots/visitor-four-walk.gif) · [Idle loops](../shots/visitor-four-idle.gif) · [All cels](../shots/station-walk.png) · [Editable Aseprite source](../../references/lamplight/sprites/visitor-four.aseprite)

## Foot and ankle deformation at peak stride

**Fixed on 2026-12-22 and approved by the user.** Each pose used a separately drawn shoe. It was 12 pixels long when planted and 8 or 9 at push-off, and the cuff and shin shrank with it. The rear ankle also stayed at the same column for two drawings, then jumped eight.

- The side leg in [cardinal.cjs](../tools/visitor/cardinal.cjs) is now one thigh, one shin and one shoe of fixed size. Only the joints turn. The shoe outline follows the standing D2 shoe. `steps` holds the shoe pitch and floor point for each pose, and the build fails if a leg would have to stretch.
- The heel, sole and toe hold their floor position from heel strike to push-off. The toes stay flat as the heel starts to rise.
- A nearly upright shin has a level cuff. A leaning shin turns the cuff with it. The far hand stays partly in view as it clears the front thigh.
- To adjust the walk, change the numbers in `steps` rather than painting a new shoe. Front, back and idle drawings did not change.

## Motion

I inspected the public WALK and IDLE previews on the right of [ZeggyGames’ template page](https://zegley.itch.io/2d-pixel-art-top-down-character-template). The useful cues were the separation of the legs at contact, the shorter swing leg at passing and the contrast between the walk and a small idle. The page lists eight walk and twelve idle frames. Those counts informed the timeline. The drawings, clothing and palette come from this project. No template assets are imported.

- The four resting views match D2 columns 1, 3, 5 and 7 exactly. The head keeps its asymmetry when switching profiles. Cells are 48×80, with feet at (24, 76) and 2× display scale. Idle is a 4.4 second sequence of timed holds, including repeats. Shoulders rise first, the head follows by one native pixel, then a short blink on the way back to rest. The rear view has no eye changes. The shoes stay fixed. Reduced motion uses the first pose.
- The walking rows share right-foot contact, load, pass and reach, then repeat with the other foot. One stride covers 48 ground units at 70 units per second. The gallery advances by distance, so each drawing shows for about 86 ms. The Aseprite source and the GIFs still play at the earlier pace of 56 units per second, 107 and 110 ms per drawing. The gallery recording shows the actual game cadence.
- The sleeve starts under the shoulder and the elbow leads the wrist. Front and rear have separate shoe depths, palms and sleeve overlap. A single pixel of lateral shift carries the upper body toward the planted leg. The renderer adds no bounce. Offset the left and up rows by half a cycle so turns keep the same leading foot.
- Horizontal displacement always wins for facing. This includes steep click paths with only a little horizontal travel. The original normalized keyboard and waypoint movement still uses both coordinates. The profile is a visual convention on diagonals, so it cannot depict exact foot contact along the depth axis. Watch that tradeoff at ordinary speed before revisiting it.

## Reproduction and review

1. Use Node 24 and Steam Aseprite. Edit the saved **visitor-four** document and run `node brain/tools/walk.mjs` for the live PNG and proof. Run `node brain/tools/aseprite/check.mjs` for a second export and byte comparison. The [Aseprite guide](aseprite.md) covers the MCP.
2. To reconstruct the current revision in a temporary folder, run `node brain/tools/visitor/cardinal-build.cjs`. The [drawing recipes](../tools/visitor/cardinal.cjs) use the D2 grid and palette. The builder checks the rest poses, foot stability and silhouettes. The optional `--publish` is only for a fresh set of filenames and will refuse to overwrite an existing document. Keep later Aseprite edits intact.
3. Run `npm run dev` and visit `/museum/`. At `/references/lamplight/walk.html`, choose a view and step with arrows. Idle plays the breathing loop. Blink and Inhale select individual frames. For a live route, run `node brain/tools/walk-review.mjs` with Vite at port 5173 or set MUSEUM_URL to its root URL including the trailing slash. The output is `/tmp/museum-walk.webm`.
4. Compare the profile during travel, wrist overlap at passing, the contact change when turning, and the transition to idle. Browser checks cover the sheet, movement and pixel presentation. Visual judgment is still open.
