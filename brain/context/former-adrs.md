# Former ADRs (removed 2026-12-13)

The user removed `docs/adr/` because the ADRs were steering agents too hard and "poisoning the context" for the visual work. This file keeps only facts that are still useful. **None of this is binding.** It describes how the code is today, not how it must stay. Change any of it if the work calls for it, and record the change in `DECISIONS.md`.

## How the Museum is built today (was ADR 0001)

- Own small engine, no game framework (no Phaser, Kaplay or PixiJS). `src/core/` holds the logic and drawing as plain TypeScript; `src/render/webgl-renderer.ts` draws it with WebGL2.
- `src/core/` has no DOM or framework imports. This is still **enforced by lint** (`eslint.config.js`), so a change that needs the DOM goes outside `src/core/`.
- Everything in the Museum is currently drawn in code as shapes on a 640x360 frame with 9-shade colour ramps, lit per pixel in a shader. Whether to keep it fully code-drawn or allow sprites is an **open question for the user** (see `DECISIONS.md`).
- Without WebGL2 the Museum page shows a link to the Catalogue.

## Static pages per Exhibit (was ADR 0002, not built yet)

- Plan: generate the Catalogue and one static page per Exhibit at build time (`/exhibit/<id>/index.html`), each with its own title, description and preview image in meta tags, with the Museum loading on top.
- Why: link previews (LinkedIn, Slack, email) are built from the fetched page and never see a `#fragment`, so hash routes would all preview as the same card. Static pages also show content without JavaScript and can be indexed.
- Cost: a build step rendering pages from Exhibit data, and the Museum reads its starting Exhibit from the path.
