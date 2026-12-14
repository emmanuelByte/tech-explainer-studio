# ADR 0003: Remove the old system

- Status: accepted, 2026-12-14 (Emmanuel: "yes, delete the old system and data folder";
  "check if we are using pnpm. If not, remove it").
- Overrides: the earlier rule to keep the lesson compiler until a studio video was
  approved.

## Context

The repo still carried the pre-studio pipeline: the lesson compiler (`lessons/`,
`tools/lesson/`, `src/domains/`), the inherited MotionEditor app (`src/` UI, `server/`,
`index.html`, `public/`, Vite) and its local data (`data/`, ~156 MB). A trace of what the
studio, its CLI and the caching hero actually load showed none of it was used, except
four audio helpers. There were also two lockfiles (npm and pnpm); CI and every script
use npm.

## Decision

- Delete the lesson compiler, the editor app and its server, `lessons/`, `public/`,
  `index.html`, `vite.config.ts`, the old npm scripts (`start`, `dev`, `build`,
  `preview`, `render`, `produce`, `lesson`, `remotion:compositions`) and the editor-only
  packages. Delete the local `data/` and `dist/` folders.
- Keep and move: `wav`, `audio`, `align`, `stretch` (and the WAV test) to
  `studio/audio/`; the approved scripts to `videos/01-how-caching-works/script.md` and
  `videos/03-why-you-stay-signed-in/script.md`; the unproduced database-index script to
  `docs/backlog/`. The caching hero (`src/remotion/hero/`) stays as the reference.
- npm only: `pnpm-lock.yaml` removed. Packages the studio imports directly
  (`@remotion/bundler`, `@remotion/renderer`, `@remotion/studio`, `esbuild`) are now
  direct dependencies, pinned.
- CI: typecheck, lint, tests and `studio:validate`; the render smoke test renders the
  caching video silently with the studio kit.

## Consequences

- The repo is the studio kit, its videos, the hero, the voice tools and docs. Tests
  dropped from 370 to 25 (the rest covered deleted code).
- Anything removed can be recovered from git history (last commit before removal:
  the parent of the commit that adds this ADR). `data/` was local only and is gone.
- `LICENSE` and `NOTICE` stay: the project started as a MotionEditor fork.
