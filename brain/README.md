# Brain

Working memory for agents on this repo, so work survives interrupted sessions. Committed.

## Resume here

1. Read `STATUS.md`. It says what is in flight, what is done and what to do next. If it points at a review file, read that next.
2. Read `DECISIONS.md` before changing direction. Do not re-litigate a decision there without a new reason from the user.
3. For visual work, read `visual/known-mistakes.md` first, then the sources listed in `STATUS.md`. `visual/first-look.md` holds the lessons from the retired WebGL look.
4. There are no ADRs. `context/former-adrs.md` keeps the useful facts from the old ones; none of it is binding.
5. Append to `LOG.md` as you work (newest at the bottom, dated). Update `STATUS.md` whenever a step starts or finishes, not only at the end.

## Layout

- `STATUS.md`: the current state. Short. Rewritten, not appended.
- `DECISIONS.md`: dated decisions with the reason. Appended.
- `LOG.md`: dated work log. Appended.
- `visual/visitor-*.md`, `visual/side-walk.md`, `visual/directional-walk.md`: how the Avatar and its walks were made, with their sources.
- `tools/shoot.sh <name>`: builds to a temp dir, serves it, screenshots the Museum canvas to `shots/<name>.png` and a side-by-side with STYLE-REF to `shots/<name>-vs-ref.png` (the side-by-side is gitignored). Safe to run in parallel (random port, own build dir).
- `tools/compare.mjs <shot> <ref>`: region colour, contrast and busyness vs STYLE-REF. Its regions are laid out for STYLE-REF, not for the current gallery.
- `tools/score.mjs <shot> refX,refY,refW,refH oursX,oursY,oursW,oursH`: per-object SSIM (structure) and colour difference vs the reference, aligned within 4px.
- `tools/crop.mjs <src> <out> x y w h scale`: zoomed crop for eyeballing.
- `visual/known-mistakes.md`: what the user rejected and why, in words. Read it before drawing or animating.
- `shots/`: screenshots of the current visitor and room only. Delete superseded and rejected shots. Older notes name shots that were removed on 2026-12-22.

## Environment notes

- Headless Chromium on this machine lacks system libraries. `shoot.sh` points `LD_LIBRARY_PATH` at `.local-libs/` (gitignored). If it is missing, recreate it:
  `mkdir -p .local-libs/debs && cd .local-libs/debs && apt-get download libnspr4 libnss3 libasound2t64 && for f in *.deb; do dpkg -x "$f" ../root; done`
- `npm run e2e` needs the same `LD_LIBRARY_PATH`.
