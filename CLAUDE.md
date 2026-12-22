## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `geefuoco/museum-portfolio`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The six default triage labels, unrenamed (`needs-triage`, `needs-info`, `grilling`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the repo root. See `docs/agents/domain.md`. There are no ADRs; decisions live in `brain/DECISIONS.md`.

### Pull requests

Use the `pr` skill when opening pull requests.

## Project

Vite + strict TypeScript project with no runtime dependencies. Run `npm install` first.

### Scripts

- `npm run dev`: Vite dev server.
- `npm run typecheck`: `tsc --noEmit` over `src`, `e2e` and config files.
- `npm run lint`: ESLint, including the no-comments rule and the core import rule.
- `npm run format:check`: Prettier check. `npm run format` rewrites files.
- `npm test`: Vitest unit tests (`src/**/*.test.ts`).
- `npm run build`: typecheck, then production build to `dist/`. Asset paths are relative (`base: './'`) so the build works under `/museum-portfolio/`.
- `npm run e2e`: Playwright smoke journeys against the production build (`vite preview` on port 4173). A second build on port 4174 takes its data and assets from `e2e/fixture-site` through the `SITE_CONTENT` variable.

### Conventions

- No comments in code. The `local/no-comments` lint rule rejects them; make the code say it.
- `src/core/` is framework-free and DOM-free. Lint rejects DOM globals and framework imports there.
- Use the terms in `GLOSSARY.md`.
- `src/render/art.ts` is the only place that names the Museum's image files. See `docs/art-contract.md`.

### Testing principles

- Tests drive public interfaces and assert observable output: world state, a draw list, a validation result, or what a person sees in the built site.
- Expected values come from worked examples or the spec, never recomputed the way the code computes them.
- No DOM-layer unit tests. No tests that only verify mocks.
- Work in vertical slices: one test, one minimal implementation, repeat.
