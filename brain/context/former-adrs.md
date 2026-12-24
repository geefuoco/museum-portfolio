# Former ADRs (removed 2026-12-13)

The user removed `docs/adr/` because the ADRs were steering agents too hard. This file keeps the facts that are still useful. **None of this is binding.** Change any of it if the work calls for it, and record the change in `DECISIONS.md`.

## How the Museum is built (was ADR 0001)

- A small engine of our own, with no game framework (no Phaser, Kaplay or PixiJS) and no runtime dependencies.
- `src/core/` holds the logic as plain TypeScript, with no DOM or framework imports. **Lint enforces this** (`eslint.config.js`), so a change that needs the DOM goes outside `src/core/`.
- `src/core/draw-list.ts` decides what to draw and in which order. `src/render/station.ts` paints that list on a 2D canvas from the images named in `src/render/art.ts`.
- When the Museum cannot open, the page shows an introduction with a link to the Catalogue.

## Static pages per Exhibit (was ADR 0002)

- The build writes the Catalogue and one page per Exhibit (`/exhibit/<id>/`), each with its own title, description and preview image, and the Museum opens on top.
- Why: link previews (LinkedIn, Slack, email) come from the fetched page and never see a `#fragment`, so hash routes would all preview as the same card. Static pages also show their content without JavaScript and can be indexed.
