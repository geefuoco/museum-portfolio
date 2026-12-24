# Known mistakes

What the user rejected or flagged, in words. The images were deleted on purpose: a model that opens a bad sprite tends to copy it. Do not save rejected art as an example. Add a line here instead: what was wrong, and what to do about it.

For what good looks like, use `src/render/walk.png` (visitor), `src/render/station-gallery.png` (room), `references/GALLERY-REF.webp` (room target) and `references/STYLE-REF.jpeg` (style target).

## Look

- **Soft, muddy sprites.** Downsampled traces had about 30 colours, half-tone outlines and colour leaking past edges. Use a solid dark outline and a few flat shades per part. A high similarity score did not make them look good.
- **Redrawing an approved design freehand.** The 30×48 redraw lost the concept's face and proportions. Fit the approved concept to a grid, then correct individual pixels.
- **Swapping the character.** Do not bring back the blue hoodie, blue coat, courier or short, big-headed designs. The visitor is the taller guy in the ochre jacket.
- **A diagonal streak in the left-facing hair.** Extra strokes painted a hair parting over the mirrored head and read as stray pixels. Keep hair in connected clumps, and compare the left and right heads side by side.
- **Lone pixels in the hair.** One dark pixel touching no other dark pixel looks like an error. Fill it with the colour around it.
- **A vertical seam down the trouser leg.** A dark line through the middle of the side-view leg split it in two. Shade under the hand and at the knee with short folds instead.
- **Lopsided stars and tangled ornament.** Stars built from rotated triangles came out uneven at small sizes, and the blur then smeared them. Draw small ornament pixel by pixel with exact symmetry, and do not blur the wall.
- **Bare geometry in place of ornament.** The first tidy clock had square blocks, thin hands and hanging bars, and the window had a small flat star. Being symmetric did not make them good. Give metal light and dark sides, use real numerals, and compare with the style reference.
- **Lighting over fine detail.** Grain mottled the clock dial, and shafts and bloom turned the glass green and washed out the bars. Paint such pieces after the lighting.
- **Leaves that are not leaves.** The first oak leaves were a wavy strip turned 45 degrees, and came out as jagged stair-steps with no lobes. Build a plant from its real parts, keep small ones upright, and judge it enlarged before showing it.
- **A dark outline on everything.** When walls, posts and the railing had the same near-black outline as the exhibits, nothing stood out and the room looked like mixed art styles. Outline only what matters: see the outline rule in DECISIONS.
- **Ornament for its own sake.** Carving on the arch and curved brackets on the posts looked sloppy, and the brackets ran into the windows. Keep architecture plain and let nothing overlap a window.
- **Stray ink on the face.** A second dark row under the jaw read as a mark on the chin.

## Movement

- **Legs that change length.** Straight legs moved like pistons, and knees snapped straight in one frame. Keep thigh and shin lengths fixed and spread the extension over several poses.
- **Arms detached from the shoulder.** Swing the sleeve from the shoulder and let the elbow lead the wrist. Moving the hand alone looks disconnected.
- **Hands popping in and out.** Move the wrist gradually behind the body. Do not show both hands outside the coat on every pose.
- **A second arm sticking out in profile.** Hide the far arm behind the jacket at rest.
- **Flat airborne boots and pointed knees.** Draw knee, shin, cuff and shoe together, and pitch the shoe through the swing.
- **A different shoe in every pose.** Separately drawn shoes changed size, so the foot seemed to melt at peak stride. Rotate one shoe of fixed size and keep it locked to the floor while planted.
- **Trouser cuffs as tilted rectangles.** Shape the cuff to the ankle angle in each pose.
- **Floating or birdlike heads.** Keep the head registered to the collar. One sprite pixel of sideways drift is visible at game size.
- **Diagonal walk drawings.** Three attempts looked artificial and the user retired them. Diagonal travel uses the left or right walk.

## Process

- **Trusting passing checks.** Rejected walks passed contact, outline and bone-length tests. Watch the walk at normal speed in the gallery before calling it good.
- **Building a full sheet before feedback.** Get the user's verdict on one small sample first.
