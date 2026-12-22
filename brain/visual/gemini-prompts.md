# Gemini prompts for the sprite pipeline

Pipeline (2026-12-15): the user generates each asset in the Gemini app (free; image generation is not on the free API tier), saves it to `references/generated/<name>.png`, and the agent runs `brain/tools/pixelize.mjs` to turn it into a crisp pattern in `src/core/traced/<name>.ts`, snapped to our ramps.

## How to generate (user)

1. Open a new Gemini chat at gemini.google.com. Attach `references/STYLE-REF.jpeg` as the style reference.
2. Paste the shared style block below, then one asset prompt.
3. If it looks right (crisp square pixels, dark outline, flat magenta background, one object), download it at full size and save it as `references/generated/<name>.png`. If not, reply "regenerate, crisper pixels, fewer colours, flat #FF00FF background" or describe what is off.
4. Stay in the same chat for the remaining assets so the style holds; for the Avatar, generate `avatar-front` first and attach it when asking for the back and side.

## Shared style block (paste first, once per chat)

> You are a pixel artist making sprites for a cosy museum game in the style of the attached image. Rules for every image I ask for:
>
> - True pixel art on a strict square grid: every art pixel is a perfectly flat square of one colour, all the same size. No anti-aliasing, no gradients, no blur, no texture noise, no dithering.
> - At most 16 colours in the object. A clean 1-pixel dark brown outline (#2a1c16) around the whole object.
> - Light from the upper left, 2-3 flat shades per material.
> - One single object, centred, nothing else, no shadow on the ground, no text.
> - The background is one flat solid magenta #FF00FF filling the whole canvas.
> - Same camera as the attached image: slightly top-down three-quarter view.
>   Reply "ready" and wait for my first asset.

## Asset prompts (target size in art pixels; ask for that size so the grid is coarse)

Start with the first three to prove the pipeline, then the rest.

| File name          | Prompt                                                                                                                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `avatar-front.png` | A boy, about 22 pixels wide and 40 pixels tall: messy brown hair, big head, black dot eyes, happy open mouth, blue hoodie with white drawstrings, dark jeans, white sneakers. Standing, arms at his sides, facing the viewer. |
| `crown.png`        | A gold royal crown with a red gem on a red velvet cushion, about 42 x 39 pixels.                                                                                                                                              |
| `skull.png`        | A fossil T-rex skull in bone colour, side view facing right, jaw slightly open, about 50 x 50 pixels.                                                                                                                         |
| `avatar-back.png`  | The same boy from behind (attach `avatar-front.png`): back of the head all hair, hood on his back, same size.                                                                                                                 |
| `avatar-side.png`  | The same boy in profile facing right (attach `avatar-front.png`), arms at his sides, same size.                                                                                                                               |
| `armillary.png`    | A brass armillary sphere on a small stand, about 38 x 47 pixels.                                                                                                                                                              |
| `amphora.png`      | A terracotta Greek amphora with two handles and a dark band pattern, about 38 x 48 pixels.                                                                                                                                    |
| `crystal.png`      | A cluster of purple amethyst crystals, about 48 x 50 pixels.                                                                                                                                                                  |
| `pedestal.png`     | A square wooden museum pedestal with a small brass plaque, about 46 x 50 pixels.                                                                                                                                              |
| `stanchion.png`    | A brass rope-barrier post, about 13 x 31 pixels.                                                                                                                                                                              |
| `desk.png`         | A curved wooden reception desk with an open guest book and a small grey box, about 59 x 52 pixels.                                                                                                                            |
| `fern.png`         | A leafy green fern in a wooden barrel planter, about 55 x 62 pixels.                                                                                                                                                          |
| `bench.png`        | A plain wooden museum bench seen from the front, about 67 x 32 pixels.                                                                                                                                                        |
| `sign.png`         | A small information sign on a dark metal stand, about 27 x 39 pixels.                                                                                                                                                         |

## Run (agent)

`node brain/tools/pixelize.mjs <name> references/generated/<name>.png --keep <ramps> --bg #ff00ff --colours 16 [--outline ink:2]`, then view `brain/shots/pixelize-<name>.png`. If the grid is wrong, pass `--cell n` (image width / art width). Then wire it in like the current trace and check it in the room with `brain/tools/shoot.sh`.
