# Art direction

The Museum ships no image assets for its world. Everything a Visitor sees in the Museum is drawn by the engine, in code, at a low native resolution and scaled up with hard square pixels (ADR 0001). Generated images are **references**: they set the theme, the palette, the lighting and the shape of each thing, and the code is written to match them. A reference is never copied into the build.

Exhibit paintings, screenshots and videos are the exception: they are Exhibit data, not world art.

## The workflow

1. Write the world brief and generate several style explorations.
2. Pick one and **lock** it as `STYLE-REF`. Attach it to every later prompt.
3. Generate the Rooms, lighting environments, Avatar, props and paintings, each with `STYLE-REF` attached. Lock the best result in each group and attach it too when generating anything related to it.
4. Read the locked set into code: the colour ramps, the shape of each object, the light bands. Code is the shipped art; the references are the spec it is checked against.

`STYLE-REF` is locked: `references/STYLE-REF.jpeg`. Locked references live outside the build, in `references/` at the repo root, named after what they lock (`STYLE-REF.png`, `LIGHT-REF.png`, `AVATAR-REF.png`, `PROPS-REF.png`, `room-gallery.png`, ...). Rejected explorations are not kept.

### Lock rules

- A reference is locked only if it fits the world brief and still reads at 640×360.
- Every generation after `STYLE-REF` attaches `STYLE-REF`, plus the locked reference of the thing it relates to (the Avatar sheet for Avatar poses, a Room for its lighting variants).
- A locked reference is replaced, never edited around. If a new one replaces it, everything generated from the old one is checked again.
- When a reference and the code disagree, the reference wins unless it would break the native resolution or the colour ramps.

## Step 0: World brief

Paste this at the top of every prompt. Change it only by changing it everywhere.

```
World: "The Lamplight Museum", a small museum of curiosities after closing time.
Warm wooden halls by daylight: oak parquet in alternating plank blocks, cream
plaster walls above panelled wood wainscot, brass stanchions with red velvet
ropes, wooden pedestals. Quiet, cosy, slightly magical. Soft shafts of window
light and warm pools around the displays.
Look: stylized pixel art, as if rendered at 640x360 and scaled up with hard
square pixels. Limited palette of colour ramps, light shown as banded
colour steps and ordered dithering, not smooth gradients. No text, no UI,
no watermark.
Camera: top-down three-quarter view like classic 16-bit RPGs; floors seen
from above, walls show their front face.
```

## Step 1: Style exploration

Make 4 to 6, lock one as `STYLE-REF`.

> [World brief] A wide establishing view of the museum's entrance hall: a stone floor, two gold-framed paintings on the back wall, a marble pedestal in the centre, brass floor lamps casting warm circles of light, a small visitor character standing near the door for scale. 16:9.

Variations: `…cooler and more moonlit`, `…warmer, more lamps, more wood`, `…more saturated, toy-like`. Choose the one that will still read at 640×360.

## Step 2: Locked-guide generations

Attach `STYLE-REF` to each.

### Rooms

Each is a reference for one Room Layout.

- `[World brief] Match the attached reference exactly in palette, pixel size and lighting. A long gallery hall with four wall frames on the back wall and two pedestals, a doorway on each side. 16:9.`
- `…A small square side wing with one large frame and a bench, one doorway.`
- `…A Room that is Under Construction: Displays covered in cloth, scaffolding, a striped barrier across the doorway, dusty and dim.`
- `…The lobby: entrance doors, a reception desk, the Founder Statue on a plinth in the centre, signposts to the wings.`

### Lighting environments

The same Room, only the lighting changes. Lock one as `LIGHT-REF`: it sets how many light bands there are and where dithering appears.

- `…Same room as the attached image, identical layout. Change only the lighting: late-afternoon sun through tall windows, long warm light shapes on the floor.`
- `…Same room, night: only the brass lamps are lit, deep blue shadows, visible light falloff in 3 to 4 colour bands.`
- `…Same room, moonlight through a skylight, cool and pale, one warm lamp.`

### Avatar

Lock the sheet as `AVATAR-REF`.

- `[World brief] Match the attached reference. Character sheet of the visitor character: front, back, left side, right side, standing idle, on a plain flat background. Chunky proportions with a large head, about 2.5 heads tall. Simple readable shapes: hair, jacket, trousers, shoes, two-dot eyes.`
- `…Using the attached character sheet, same character: walk key poses facing front, a row of 4 frames: contact, passing, contact (other leg), passing. Plain background.` Repeat for the side and back views.

The key poses are not frames. The walk is procedural: read the leg swing, the body bob and the arm swing off the poses and put those numbers into the Avatar's animation.

### Founder Statue

- `[World brief] Match the attached references. A bronze statue on a stone plinth of [short description of the author: hair, glasses, clothing, a pose such as holding a laptop or sketchbook]. Lit by a lamp from the front-left, with a green-brown bronze palette.`

A photo of the author may be attached for likeness; keep the result stylized.

### Props and Displays

Lock the sheet as `PROPS-REF`.

- `[World brief] Match the attached references. A sheet of museum props on a plain flat background, evenly spaced: empty gold wall frame (small and large), marble pedestal, glass display case, red velvet rope with brass posts, bench, potted fern, brass floor lamp (lit), wall sconce (lit), information plaque stand, closed and open doors.`

### Exhibit paintings

One per Exhibit.

- `[World brief] Match the attached palette. A painting to hang in a gold frame, depicting [one line about the project as a scene, e.g. "a glowing quest map where each landmark is a daily habit"]. Pixel art, about 64x64 pixels of detail, hard edges. Square.`

### Cornerstone

- `…A forgotten corner behind a curtain: a small brass plaque set into a foundation stone, faint light catching it, a hint of a secret.`

## Step 3: Reading the references into code

- **Native resolution.** Everything is drawn into one 640×360 frame (ADR 0001), which matches the reference, where one native pixel is about two reference pixels. The frame is scaled to the screen by a whole number, never smoothed.
- **Colour ramps.** The palette is a set of named ramps (stone, plaster, wood, brass, velvet, skin, ...), each nine shades from deep shadow to highlight (five key colours with an interpolated shade between each pair). Ramps stay warm: shadows lean red-brown, highlights lean cream and yellow, so lighting stays in the world's colours. Every pixel is a ramp and a shade; nothing outside the ramps is ever drawn. The ramps in `src/core/palette.ts` are sampled from `STYLE-REF`.
- **Shapes.** Each prop, Room part and the Avatar is a function that returns a list of shapes (rectangles, ellipses, lines, pixels) at native pixel size, each with a ramp and a shade. The shapes are copied from the locked reference by eye; the image itself is never imported.
- **Lighting.** Shades are authored for neutral light. Lighting moves each pixel up or down its ramp: an ambient level for the Room, lamps (elliptical pools with a position, radii and strength) and sunlight (one sun direction per Room; each window gives a shaft in the air and a patch of panes on the floor where the sun lands, both widening and softening with distance). The shaft is drawn as haze: a dithered mix toward the light colour, so it reads as translucent light rather than a hard band. Light is physically consistent: the reference sets the look, not the physics. Lamps and beams can be limited to some ramps, so light brightens the floor and walls but not the objects in it, and lit floor and plaster also warm toward the light colour. The result is cut into bands, and band edges are dithered with a 4×4 Bayer pattern. Day, dusk and night are lighting data, not separate art. The band count and the dither look come from `LIGHT-REF`.
- **Avatar.** Built from parts (head, hair, torso, arms, legs, shoes), drawn per facing, animated by a walk phase using the swing and bob read off the key poses.
- **Checking.** A Playwright screenshot of a fixture Room is compared by eye with its locked reference when the look changes, and kept as the regression baseline.
