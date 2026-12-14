# Brain

Working memory for agents on this repo, so work survives interrupted sessions. Committed.

## Resume here

1. Read `STATUS.md`. It says what is in flight, what is done and what to do next. If it points at a review file, read that next.
2. Read `DECISIONS.md` before changing direction. Do not re-litigate a decision there without a new reason from the user.
3. For visual work, read `visual/diagnosis.md`, then the latest notes in `visual/areas/`.
4. There are no ADRs. `context/former-adrs.md` and `context/rendering-today.md` keep the useful facts from the old ADRs and art-direction rules; none of it is binding.
5. Append to `LOG.md` as you work (newest at the bottom, dated). Update `STATUS.md` whenever a step starts or finishes, not only at the end.

## Layout

- `STATUS.md`: the current state. Short. Rewritten, not appended.
- `DECISIONS.md`: dated decisions with the reason. Appended.
- `LOG.md`: dated work log. Appended.
- `visual/diagnosis.md`: why the render differs from `references/STYLE-REF.jpeg`.
- `visual/areas/<area>.md`: one file per work area (lighting, room, props), kept by whoever works on it: goal, what was tried, what worked, what is left.
- `tools/shoot.sh <name>`: builds to a temp dir, serves it, screenshots the Museum canvas to `shots/<name>.png` and a side-by-side with STYLE-REF to `shots/<name>-vs-ref.png` (the side-by-side is gitignored). Safe to run in parallel (random port, own build dir).
- `shots/`: screenshots, named `<iteration>-<area>-<n>.png`.

## Environment notes

- Headless Chromium on this machine lacks system libraries. `shoot.sh` points `LD_LIBRARY_PATH` at `.local-libs/` (gitignored). If it is missing, recreate it:
  `mkdir -p .local-libs/debs && cd .local-libs/debs && apt-get download libnspr4 libnss3 libasound2t64 && for f in *.deb; do dpkg -x "$f" ../root; done`
- `npm run e2e` needs the same `LD_LIBRARY_PATH`.
