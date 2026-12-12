# Own engine without a game framework

The Museum runs on a small engine of our own: a framework-free, DOM-free TypeScript core (world, movement, collision, interaction, Under Construction state) with a thin WebGL renderer and a plain DOM layer for Plaques and the Catalogue. We chose this over Phaser, Kaplay or PixiJS because the scope is small (top-down walking, tile collision, proximity triggers), a headless core is testable without a browser, and the repo is itself a code sample where engine code reads better than framework glue. The cost is that tilemap loading, camera, animation and input are ours to build and maintain, and a framework's features (physics, particles, audio) are not free if the stretch work wants them.

## The Museum is drawn in code, as stylized pixels

The world has no sprite sheets. The core turns world state into shapes (rectangles, ellipses, lines, pixels), each with a colour ramp and a shade, and rasterizes them into a 320×180 frame of materials. The renderer uploads that frame to WebGL, where a fragment shader lights it: it moves each pixel along its ramp by the ambient level and the lamps, cuts the result into bands, dithers the band edges with a Bayer pattern and looks up the final colour. The frame is scaled to the screen by a whole number with nearest filtering. Generated images are references only, never shipped (`docs/art-direction.md`).

We chose this over hand-drawn or generated sprite sheets because drawing in code keeps one consistent pixel size and palette everywhere, lets lighting, day and night and animation be data instead of more art, and does not need pixel art to be drawn by hand before the Museum can be built. We chose WebGL over a 2D canvas because lighting runs per pixel every frame, and a shader leaves room for many lamps and for shadows without moving that work onto the main thread.

### Consequences

- The shapes and the material frame are core output and are unit tested. The lighting shader is not; it is covered by a Playwright screenshot of a fixture Room.
- This replaces the art contract and sprite sheets in the spec (16×16 sprite sheets, an asset manifest, a CC0 placeholder pack and the author redrawing them). Exhibit paintings stay image files, as Exhibit data.
- The Museum needs WebGL. A Visitor without it gets the Catalogue.
