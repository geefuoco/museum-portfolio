## Problem Statement

The author is underpaid for their level and wants more interviews for senior software roles. Being able to write code no longer sets anyone apart. What does is building something ambitious and creative without filling the codebase with slop. The author already has two strong projects (genetic-game-of-life and pixel-art-tutor), but nothing presents them in a way that is memorable to a casual Visitor and still fast and practical for recruiters and hiring managers.

## Solution

A static portfolio site on GitHub Pages at `geefuoco.github.io/museum-portfolio`, with two views over the same data:

- **The Museum**: a top-down, pixel-art world. A Visitor walks an Avatar through Rooms and finds each Exhibit on a Display. Interacting with a Display opens the Exhibit's Plaque. A Live Exhibit can run its real product inside the Plaque. Rooms with no Exhibits yet are visible but Under Construction, which signals the Museum will grow. A Founder Statue presents the author's short bio and email. A hidden Cornerstone describes how the Museum itself is built.
- **The Catalogue**: a fast, plain view of every Exhibit with its links, plus the author's bio and email. It works without JavaScript, and every Exhibit has its own shareable page with a proper link preview.

The work ships in three GitHub milestones, each ending in a deploy:

1. **Catalogue**
2. **Museum walking skeleton**
3. **Full museum**

Stretch work is filed as unmilestoned issues labelled `stretch`.

The museum repo is itself a code sample and is held to the same discipline as the author's other projects.

## User Stories

### Catalogue

1. As a recruiter, I want to see the author's name, short bio and email at the top of the Catalogue, so that I can tell who they are and contact them in seconds.
2. As a recruiter, I want every Exhibit listed with a title, tagline, description, tech used, a screenshot, and live and repo links, so that I can judge the work without playing a game.
3. As a Visitor, I want Exhibits listed in a deliberate order chosen by the author, so that the strongest work comes first.
4. As a Visitor with JavaScript disabled or a slow connection, I want the Catalogue content to be present in the page itself, so that it shows instantly and fully.
5. As a Visitor, I want each Exhibit's short looping video to load only when I get near it, so that the page stays fast.
6. As someone sharing a link on LinkedIn, Slack or email, I want an Exhibit's link to preview with that Exhibit's own title, description and screenshot, so that the link looks credible and specific.
7. As a hiring manager, I want each Exhibit to have its own stable URL under `/exhibit/<id>/`, so that I can open, bookmark or forward a single project.
8. As a curious engineer, I want a plain "Source" link in the Catalogue footer, so that I can read the museum's own code even if I never find the Cornerstone.
9. As a Visitor, I want the Catalogue to share the Museum's palette and pixel-font headings, so that it feels like the Museum's printed guidebook rather than a separate site.
10. As a Visitor with low vision, I want body text in a readable font with WCAG AA contrast, so that the Catalogue is comfortable to read.
11. As a Visitor using a screen reader, I want the Catalogue to be well-structured, semantic HTML, so that it is the fully accessible way through the portfolio.
12. As a mobile Visitor, I want the Catalogue to be a single responsive column, so that it reads well on a phone.

### Entering the Museum

13. As a Visitor arriving at the root URL, I want to land in the Museum, so that the first impression is the memorable one.
14. As a Visitor who cannot use the Museum (no keyboard, no JavaScript, or it fails to open), I want the root URL to show the author's name, bio and email with a link to the Catalogue, so that I am never stranded.
15. As a Visitor in the Museum, I want a Catalogue button that is always visible, so that I can leave the game at any moment.
16. As a keyboard or screen reader Visitor, I want a skip link from the Museum to the Catalogue, so that I am never trapped in the canvas.
17. As a Visitor opening an Exhibit's page, I want to see that Exhibit's content immediately, and then have the Museum open at that Exhibit, so that a deep link never makes me walk to find it.

### Moving around

18. As a keyboard Visitor, I want to move the Avatar with WASD or the arrow keys, so that movement feels natural.
19. As a new Visitor, I want to be shown the walking keys when I arrive, so that I know how to explore. The hint then fades away.
20. As a touch Visitor, I want to view the Museum and reach every Exhibit through the Catalogue, so that I miss nothing on a phone. Walking by touch is stretch work (D-pad).
21. As a Visitor, I want the Avatar to be blocked by walls and objects, so that the Museum feels solid.
22. As a Visitor, I want to move between Rooms, so that I can explore the whole Museum.
23. As a Visitor who prefers reduced motion, I want animation and transitions minimised, so that the Museum is comfortable to use.

### Exhibits, Displays and Plaques

24. As a Visitor, I want each Exhibit's Display to show a small looping pixel-art painting of the product, so that I can tell what it is from across the Room.
25. As a Visitor, I want a cue when the Avatar is close enough to a Display to interact, so that I know I can open it.
26. As a Visitor, I want to press E or Enter (or click or tap the Display) to open its Plaque, so that I can read about the Exhibit.
27. As a Visitor, I want a Plaque to show the Exhibit's description, tech used, screenshot, video, and live and repo links, so that I get the same detail as the Catalogue.
28. As a keyboard Visitor, I want focus to move into an open Plaque and back to the Museum when I close it, with Escape closing it, so that I never lose my place.
29. As a desktop Visitor viewing a Live Exhibit, I want "Run it here" to open the real product in a near-fullscreen overlay, so that I can try it without leaving the Museum.
30. As a desktop Visitor leaving a Live Exhibit, I want Escape or a close button to return me to the same spot in the Museum, so that I can keep exploring.
31. As a small-screen touch Visitor viewing a Live Exhibit, I want "Open live site" instead of an embedded overlay, so that I get the product full size.
32. As a Visitor, I want Displays with no Exhibit to be invisible, so that a partly filled Room never looks unfinished or cluttered.

### Rooms

33. As a Visitor, I want to start in the Main gallery, so that I see the work at once. (A separate Lobby was dropped from v1.)
34. As a Visitor, I want a link to the Catalogue always in view, so that the fast path is discoverable from inside the world.
35. As a Visitor, I want a Main gallery that holds the current Exhibits, so that the work is easy to find.
36. As a Visitor, I want to see a gallery that is Under Construction, roped off with construction signage, so that I understand the Museum is growing.
37. As a Visitor, I want to be unable to enter a Room that is Under Construction, so that I don't wander into an empty space.
38. As a Visitor, I want to find a Founder Statue that is easy to come across and shows the author's short bio and email, so that I can learn who built the Museum and get in touch.
39. As a curious Visitor, I want to find a hidden, unhighlighted Cornerstone off the main path, so that I am rewarded with a description of how the Museum itself is built and a link to its source.

### Author: maintaining the Museum

40. As the author, I want to add an Exhibit by adding an entry to the Exhibit data file, so that growing the portfolio never means editing engine code.
41. As the author, I want each Exhibit entry to name the Display it occupies, so that I choose placement while the Room Layout keeps the geometry.
42. As the author, I want a Room to open automatically the moment one Exhibit names one of its Displays, so that opening a new gallery is a pure data change.
43. As the author, I want to design a Room Layout once in Tiled and reuse it for several Rooms, so that new galleries are cheap and consistent.
44. As the author, I want the build to fail with a clear message when an Exhibit names a Display that doesn't exist, so that broken placements never deploy.
45. As the author, I want the build to fail when two Exhibits name the same Display, so that Exhibits never overlap.
46. As the author, I want the build to fail when an Exhibit entry is malformed or a referenced asset (screenshot, video, painting) is missing, so that the Catalogue and Museum never show broken content.
47. As the author, I want the build to fail when a Room Layout is invalid, so that map mistakes are caught before deploy.
48. As the author, I want one profile data source for my bio and email, used by both the Catalogue and the Founder Statue, so that the two never drift apart.
49. As the author, I want all art to follow a fixed art contract (tile size, sprite sheet layouts, frame counts, one asset manifest), so that I can replace placeholder art with my own by swapping files, with no code changes.
50. As the author, I want to start with a credited CC0 placeholder pack, so that the Museum can be built before my own art is ready.
51. As the author, I want every merge to `main` that passes all checks to deploy, and nothing else, so that the live site is always green.

### Privacy

52. As the author, I want the only personal details on the site to be a short bio and an email address, so that I don't expose myself to bad actors.

## Implementation Decisions

### Delivery

- Three GitHub milestones, each ending in a deploy:
  1. **Catalogue**: repo tooling and CI, the Exhibit and profile data with validation, the generated Catalogue and Exhibit pages with share previews, and media for the two current Exhibits.
  2. **Museum walking skeleton**: starts with the room-model prototype (see below), then the core, renderer and input needed for one Room holding one Exhibit, with a working Plaque. Reachable from the Catalogue as a preview.
  3. **Full museum**: the remaining v1 scope:
     - The Main gallery and one Under Construction gallery.
     - Moving between Rooms.
     - Live Exhibits.
     - The Founder Statue and the Cornerstone.
     - Reduced motion.
     - Replacing every placeholder with the author's own art.
     - Switching the root URL to land in the Museum.
- Stretch issues (unmilestoned, labelled `stretch`): wings by category, ambient sound (off by default, with a toggle), day/night lighting, a D-pad for touchscreens, and GoatCounter analytics.

### Room model prototype (open decision)

- Whether the Museum is one continuous scrolling map or separate Rooms joined by doors is **not yet decided**. The author leans towards a continuous map.
- The first issue of the walking skeleton milestone is a throwaway prototype that builds both variants. Each has two small Rooms with 2 or 3 Displays using placeholder art, an Avatar walking between them, and one Room Under Construction.
- The question it answers: does a continuous map feel enough better to justify the cost of composing Rooms (doorway sockets, walls meeting, a shared grid)?
- The outcome is recorded in `brain/DECISIONS.md`. It blocks the issues for Room Layout composition and map loading, which are written against the winning model.
- The exact positions of the Founder Statue and the Cornerstone are decided after the prototype. The Founder Statue must be easy to find. The Cornerstone sits off the main path and is not highlighted the way Displays are.

### Architecture

- TypeScript and Vite, with **no game framework and no UI framework**, and no runtime dependencies unless one is justified later.
- **Core**: a framework-free, DOM-free module that owns the world:
  - Rooms built from Room Layouts.
  - Avatar movement and collision.
  - Proximity and interaction triggers.
  - Resolving each Exhibit to its Display.
  - Deriving Under Construction.
  - Validating the Exhibit, profile and Room Layout data.

  It is driven by input commands and a time step, and exposes the resulting state. Lint rejects DOM and framework imports in it.
- **Renderer**: split into a pure step and a thin canvas step:
  - The pure step turns world state into an ordered draw list: what to draw and where, including layering such as the Avatar above the floor and below walls in front of it.
  - The thin step paints that draw list to a canvas.
- **DOM layer**: plain TypeScript and DOM for Plaques, the Live Exhibit overlay, the Catalogue button and the skip link. It handles focus management and Escape to close.
- **Input**: keyboard (WASD or arrows, E or Enter), and mouse and touch (click or tap a Display to interact), translated into core commands.
- **Site generation**: the Museum is at the root and the Catalogue at `/catalogue/`. `/museum/`, where the Museum used to be, sends the Visitor to the root with a meta refresh. At build time, generate the Catalogue and one static page per Exhibit at `/exhibit/<id>/`. Each Exhibit page carries its own title, description and preview image in its meta tags, plus that Exhibit's content as plain HTML. The Museum loads on top and reads its starting Exhibit from the path. Hash routes are not used.
- **Share previews**: the root and the Catalogue name the author, from the profile data. Their image is `public/museum.png`, a capture of the gallery. Every page names its canonical URL.
- All asset paths are relative, so the site works under the `/museum-portfolio/` project path.

### Data contracts

- **Exhibit data**: one JSON file. Exhibits appear in the Catalogue in file order. Each entry has:
  - `id`: a slug used in the Exhibit page path.
  - `title`, `tagline`, `description`.
  - `tech`: a list of technologies.
  - `links`: `repo`, plus an optional `live`.
  - `media`: `screenshot`, plus an optional `video` (short, muted, looping WebM or MP4).
  - `painting`: the looping pixel-art sprite shown on its Display, which follows the art contract. It is one 1512x160 PNG: 8 frames of 168x160 in a row, the first being the still, then one cell with the light the piece casts, which is added to the Room behind it.
  - `display`: a Display address made of a Room id and a Display name.
  - `embed`: an optional URL. Having one is what makes the Exhibit a Live Exhibit.

  Exhibits never carry raw coordinates.
- **Profile data**: one JSON file holding the author's name, short bio and email. It feeds the Catalogue header, the Founder Statue, the introduction at the root and the share previews.
- **Validation** is hand-written in the core, with no schema library. It is run by the build, and any failure stops the build. It checks that:
  - Entries match the schema.
  - `id`s are unique.
  - Every `display` resolves to an existing Display.
  - No Display is claimed twice.
  - Every referenced asset exists.
  - Room Layouts are well formed.

### Rooms and Displays

- Every Room is an instance of a Room Layout and has its own id. A Room Layout may be used by many Rooms or by just one. Gallery layouts come in a small set, for example 2 and 3 Displays.
- `data/rooms.json` lists the Rooms: each names its Room Layout and which door of another Room each of its doors leads to.
- Room Layouts are authored in Tiled and exported as JSON. Collision, doors or openings, and named Displays are object layers. Test fixtures may be hand-written.
- A Room with Displays but no Exhibits is Under Construction. That state is derived from the data and never flagged by hand. A Room without Displays is never Under Construction.
- A Display with no Exhibit is not drawn and cannot be interacted with.
- v1 Rooms:
  - **Main gallery**: where the Visitor starts. A 2-Display layout holding the two current Exhibits, and the Founder Statue.
  - **One gallery Under Construction**, visible from the Main gallery.
- There is no About room. The Founder Statue replaces it, and also replaces a separate contact desk.

### Exhibits in v1

- genetic-game-of-life and pixel-art-tutor. Both are Live Exhibits, since both build with relative asset paths and deploy to the same origin (`geefuoco.github.io`), so they embed cleanly in an iframe. One side effect: work saved inside an embedded pixel-art-tutor shares storage with the standalone site, which is acceptable.
- The museum itself is not an Exhibit. The Cornerstone (Museum) and the footer Source link (Catalogue) cover it.

### Live Exhibits

- On desktop, "Run it here" expands the Plaque into a near-fullscreen overlay holding the product in an iframe. Escape or a close button returns the Visitor to the same spot.
- On small touch screens, the Plaque offers "Open live site" instead.

### Art

- **Art contract**: 16x16 tiles, fixed sprite sheet layouts and frame counts, and one asset manifest. Swapping art means replacing files.
- **Placeholders**: one CC0 top-down pack (for example Kenney), credited in the repo. No AI-generated art at any stage.
- **Final art**: original, drawn by the author in pixel-art-tutor. Anything the tutor can't yet do that the Museum needs becomes an issue on the pixel-art-tutor repo.
- Displays show stylised painting sprites, because canvas draws only the first frame of an animated GIF. Real screenshots and video appear only in Plaques and the Catalogue.

### Accessibility

- Keyboard-complete Museum: movement, interaction, Plaques and the overlay.
- `prefers-reduced-motion` is honoured.
- A skip link and an always-visible Catalogue button.
- On a touch device the root shows the gallery to look at, with the author's name, bio, email and a link to the Catalogue below it. Tapping an Exhibit opens its Plaque.
- The Catalogue is the screen-reader path and meets WCAG AA contrast.

### Conventions carried over from pixel-art-tutor

- Strict TypeScript, ESLint, Prettier, Vitest and Playwright.
- The no-comments lint rule.
- An import rule that keeps the core framework-free and DOM-free.
- CI runs typecheck, lint, format check, unit tests, build (including data validation) and e2e. It deploys to GitHub Pages only from `main`, and only after every check passes.
- CLAUDE.md, GitHub Issues with the six triage labels, and `GLOSSARY.md` plus `brain/`.

## Testing Decisions

- A good test drives a public interface and asserts on observable output: world state, a draw list, a validation result, or what a person sees in the built site. Expected values come from worked examples or this spec, never recomputed the way the code computes them. Tests must survive behaviour-preserving refactors.
- **Seam 1: core public API (Vitest).** Covers:
  - Movement and collision against small hand-written Room Layout fixtures.
  - Interaction triggers by proximity.
  - Display resolution.
  - The derived Under Construction state, including a Room opening when its first Exhibit is added.
  - Data validation: every failure case in the data contracts, each with a clear message.
  - The renderer's pure draw-list step, for example layering order and that a Display with no Exhibit draws nothing.
- **Seam 2: running site (Playwright against the production build).** A handful of journeys:
  - The root opens the Museum, and `/museum/` leads there.
  - The root introduces the author and links to the Catalogue on a phone, without JavaScript, and when the Museum fails to open.
  - The Catalogue renders with JavaScript disabled.
  - Each Exhibit page carries its own share preview meta tags.
  - An Exhibit deep link opens that Exhibit.
  - Opening and closing a Plaque by keyboard, with focus returned.
  - Mouse clicks and taps do not walk.
  - The Live Exhibit overlay opens and closes.
  - The skip link reaches the Catalogue.
  - One screenshot test of a small fixture Room covers the canvas-painting step.
- Anything that can be checked at Seam 1 is checked there. There are no unit tests for the DOM layer and no tests that only verify mocks.
- **Prior art**: pixel-art-tutor's testing approach (a core public API seam with Vitest, plus Playwright smoke journeys against the built site) and genetic-game-of-life's headless core. This spec uses two seams instead of three, because there is no persistence layer.

## Out of Scope

- Custom domain. The site stays at `geefuoco.github.io/museum-portfolio`.
- Showing how each project was built (ADRs, process, AI workflow) on Exhibits. Exhibits show the product only.
- An About room, a contact desk, a resume PDF, LinkedIn, phone, location or any personal detail beyond a short bio and email.
- A contact form, or any backend or third-party service, in v1.
- Exhibits that place themselves by coordinates, and Rooms generated to fit the number of Exhibits.
- An embedded Live Exhibit overlay on small touch screens.
- Hash-based routing.
- Game or UI frameworks.
- AI-generated art.
- Stretch work, which is tracked separately with the `stretch` label: wings by category, ambient sound, day/night lighting, a touchscreen D-pad, and analytics.

## Further Notes

- Domain language is defined in `GLOSSARY.md`. Decisions and working notes are in `brain/` (`brain/DECISIONS.md`, `brain/context/former-adrs.md`).
- The room-model decision is pending the prototype.
- The museum repo is the code sample a hiring manager is most likely to open, so code quality and history matter as much as features.
