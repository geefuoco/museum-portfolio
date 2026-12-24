# Status

Updated 2026-12-23. **v1 is live and feature complete.** The wooden gallery (PR 72) and the matching Catalogue (PR 73) are approved, merged and live.

The audit cleanup (PR 74) is approved: two small bug fixes, the old WebGL demo removed, shared validation code, and these notes shortened. Nothing is in review.

## What is left

Read the open GitHub issues for the live list.

- Stretch work: wings by category (28), ambient sound (29), day/night lighting (30), analytics (31) and a D-pad for touchscreens (38).
- Hosting on Cloudflare so the repo can be private (68).
- A second real Room needs new art that the user approves.
- The user expects to change the wall paintings later, or to drop them in favour of another Room with more Exhibits.

## How the Museum works today

- The root opens the Museum and `/catalogue/` the Catalogue. `/museum/` sends the Visitor to the root.
- The Visitor walks with the arrow keys or WASD. Clicks and taps open Displays but do not walk.
- Rooms are separate single screens of 640x360, drawn at 2x and joined by doors. `data/rooms.json` lists them, and `data/room-layouts/main-gallery.json` (Tiled format) holds the floor bounds, doors and Displays.
- The back arch leads to a Room that is Under Construction.
- What each image must be, and how to replace one or add a Room, is in [the art contract](../docs/art-contract.md).

## Changing the art

| What                                                          | Source                                                     | Rebuild                          |
| ------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------- |
| Room, pedestals, Founder Statue, furniture, Exhibit paintings | `brain/tools/station/`                                     | `node brain/tools/station.mjs`   |
| Catalogue medallion, carved band and boards                   | `brain/tools/guidebook.mjs`                                | `node brain/tools/guidebook.mjs` |
| Avatar                                                        | `references/lamplight/sprites/visitor-four.aseprite`       | `node brain/tools/walk.mjs`      |
| Share image                                                   | `public/museum.png`, captured again after a visible change | by hand                          |

- The tools need Node 24, and the Avatar also needs Steam Aseprite. See the [Aseprite workflow](visual/aseprite.md) and the [walk notes](visual/visitor-four.md).
- `node brain/tools/aseprite/check.mjs` checks that the live Avatar sheet matches its Aseprite source.
- `node brain/tools/walk-review.mjs` records a walk through the gallery, with the dev server on port 5173, and prints where it saved the video.
- Read [known mistakes](visual/known-mistakes.md) before drawing or animating.

## Checking a change

`npm run typecheck`, `npm run lint`, `npm test` and `npm run e2e`. In a sandboxed session:

- Use `git ls-files -z | xargs -0 npx prettier --check --ignore-unknown`, because plain `format:check` trips on the sandbox's placeholder dotfiles.
- Put `LD_LIBRARY_PATH=$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu` before browser tests.
