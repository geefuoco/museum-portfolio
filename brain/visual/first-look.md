# The first look (retired)

Until 2026-12-15 the Museum was a top-down hall lit per pixel in WebGL2 and matched to `references/STYLE-REF.jpeg`. A painted gallery replaced it on 2026-12-15, and the user locked `references/GALLERY-REF.webp` as its target on 2026-12-23. The old code was removed on 2026-12-23.

These are the lessons that still apply. The full notes (`brain/visual/areas/`, `diagnosis.md`, `iteration-3-review.md`, `measurements.md`, `research-ai-art.md`, `gemini-prompts.md`, `local-generation.md`), the tools and the code are in git at commit `1631a1a`, for example `git show 1631a1a:brain/visual/areas/lighting.md`.

## Matching a reference

- Give one owner the overall colour, value and contrast. Four rounds split by area each improved a part, and the user still found the whole "way, way off".
- Measure before guessing. By eye the gap looked like colour. `brain/tools/compare.mjs` showed that colour already matched and that the floor and panelling were about twice as busy as the reference.
- Calm surfaces let objects stand out: low contrast between planks, sparse grain, thin seams.
- Find the reference's real pixel size first. The details of STYLE-REF are about 2 image pixels, so its true canvas is 640x360, not the 320x180 first assumed.
- A similarity score is not a verdict. Traces with a high SSIM still looked soft and muddy to the user.

## Light

- With the sun behind the back wall, each window throws a shaft that falls towards the viewer and widens with distance.
- Shafts look right as a smooth golden overlay. Banding and dithering read as noise on objects.
- Haze over everything washes out objects and outlines. Keep it off the things that matter.
- The reference sets the look, not the physics. Copy its materials and mood, and keep one sun direction.

## Making the art

- Tracing a painterly image cannot give crisp pixels: outlines become half-tones and the background leaks into the edges.
- Drawing by script works when shapes are built from the thing's real parts and then judged enlarged. See [known mistakes](known-mistakes.md).
- Generated images need cleaning by code: find the pixel grid, take a majority vote per cell, reduce the palette and key out a flat magenta background. Ask the image model for flat squares, at most 16 colours, one object, no shadow and no text.
- The free Gemini API had no image quota in December 2026, so that route needs the user to generate images in the app.
- SDXL with the Pixel Art XL LoRA ran on this machine's CPU in 3 to 7 minutes per image and was no better than the art we had. Its models go in `.local-models/` (gitignored, 7.4 GB) and can be downloaded again. FLUX.2-klein-4B with a pixel-art LoRA was the next candidate and was never tried.
