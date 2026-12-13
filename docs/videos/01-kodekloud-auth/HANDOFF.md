# Video 01 handoff: Why your app keeps you signed in

Updated 2026-10-22 (Africa/Lagos). This document hands Video 01 to the next
agent at the visual-build stage. Do not start another video.

## Human decisions already made

- Gate A is approved. The narration in
  `lessons/kodekloud-auth.script.md` is frozen verbatim. Do not change it
  without a new explicit approval.
- Gate B is approved. The reusable actor/action direction in
  `storyboard.md` is approved.
- The user explicitly required a scalable library: lessons must not require the
  current hero's phone, caching layout, or any particular actor set.
- No commit or push has been requested for the present local work.

## Required orientation before further visual work

Read the current `AGENTS.md`, especially its 2026-10-22 visual-quality gate.
Before designing or changing visuals, read:

1. `docs/2026-10-22-VISUAL-REFERENCE-BENCHMARK.md`
2. `docs/visual-references/TECHNIQUES.md`
3. all seven-reference screenshot collections in
   `docs/visual-references/README.md` and
   `docs/visual-references/extra-six/README.md`
4. `src/remotion/hero/README.md`, then watch
   `docs/hero-reference/caching-hero.mp4` or run `npm run hero:studio`.

The caching hero sets the house look. The seven reference videos are equal
sources for techniques; do not copy their branding, footage, or exact layouts.

## Local work, not committed

### New reusable lesson-spec capability

`src/domains/lesson-spec/stage.ts` turns generic, semantic actors and actions
into ordinary project layers. It is deliberately a compiler extension rather
than a new persisted project field, so no project-schema migration is needed.

The public spec contracts added in `types.ts` are:

- actors: `app-screen`, `service-panel`, `credential-card`, `kv-table`,
  `lifetime-bars`
- semantic slots: `top-left`, `top-right`, `middle`, `bottom-left`,
  `bottom-right`, `footer`
- actions: `set-state`, `send`, `lookup`, `validate`,
  `rotate-credential`, `revoke`
- named actor states with semantic tones and stable action IDs usable as
  narration cues.

The compiler, validator, patch allowlist, and linter were updated in:

- `src/domains/lesson-spec/compile.ts`
- `src/domains/lesson-spec/validate.ts`
- `src/domains/lesson-spec/patch.ts`
- `src/domains/lesson-spec/lint.ts`
- `src/domains/lesson-spec/types.ts`

Tests live in `src/domains/lesson-spec/stage.test.ts`.

### Specs and documentation

- `lessons/stage-primitives-demo.lesson.json` is a six-actor generic demo for
  all initial, positive, expiry, rotation, and replay states.
- `lessons/kodekloud-auth.lesson.json` is the new Video 01 visual spec. It
  uses the same generic contracts and retains the approved narration wording,
  with cue markers only.
- `docs/videos/01-kodekloud-auth/STATUS.md` records the gates and progress.
- `docs/visual-references/TECHNIQUES.md` marks the implemented actor/action
  techniques as `library`.

## Checks already completed

These passed after the primitive work:

```bash
npm run typecheck
npm test -- src/domains/lesson-spec
npm run lesson -- validate lessons/stage-primitives-demo.lesson.json
npm run lesson -- build lessons/stage-primitives-demo.lesson.json --aspect 9:16
npm run lesson -- lint lessons/stage-primitives-demo.lesson.json --aspect 9:16
```

The full lesson-spec suite was 9 files / 118 tests passing. Do rerun the
relevant checks after any changes.

## Visual verification already completed

The generic demo was rendered in portrait and inspected. Ignored local output
files may exist at:

- `out/stage-state-12.png`: all six initial actor states
- `out/stage-state-130.png`: authenticated application and matched session
- `out/stage-state-280.png`: API validation
- `out/stage-state-330.png`: expired access/lifetime state
- `out/stage-state-500.png`: credential replacement and old refresh state
- `out/stage-state-580.png`: replay/re-login failure state
- `out/stage-state-246.png`: caption-safe in-flight transition frame

Observed result: portrait spacing, the footer, and panel text are clean after
the current local `stage.ts` layout adjustment. Captions intentionally occupy
the lower safe region during the transition frame. Check actual generated
files, not this description, before relying on the conclusion.

`npx remotion still` requires Chromium access outside the sandbox on this
machine. Use `--public-dir=data` and request the normal escalation when the
sandbox blocks its Mach port.

## Next work: visual pass for Video 01

Do not narrate, render an MP4, or run `produce` yet. The approved workflow is
visual stills first.

Run from the repository root:

```bash
npm run lesson -- validate lessons/kodekloud-auth.lesson.json
npm run lesson -- build lessons/kodekloud-auth.lesson.json --aspect 9:16
npm run lesson -- lint lessons/kodekloud-auth.lesson.json --aspect 9:16
npm run lesson -- stills lessons/kodekloud-auth.lesson.json --aspect 9:16
```

Inspect every still under `data/exports/stills/lesson_kodekloud-auth-9x16/`.
Fix only the lesson spec or the smallest necessary reusable compiler primitive;
never edit `data/projects/lesson_kodekloud-auth-9x16.json`.

When the visuals are ready, ask the human to review `/review/lesson_kodekloud-auth-9x16` and collect scene-specific notes. This is Gate C's visual-review
input, not narration approval. Apply each note to the spec through the review
workflow described in `AGENTS.md`.

Only after explicit visual approval may the next agent run `narrate`, rebuild,
and arrange the narrated preview. Only after explicit narrated-preview approval
may it use `produce` for the final export.

## Current working-tree inventory

Expected tracked modifications:

```text
src/domains/lesson-spec/compile.ts
src/domains/lesson-spec/lint.ts
src/domains/lesson-spec/patch.ts
src/domains/lesson-spec/types.ts
src/domains/lesson-spec/validate.ts
docs/visual-references/TECHNIQUES.md
```

Expected untracked additions:

```text
docs/videos/01-kodekloud-auth/HANDOFF.md
docs/videos/01-kodekloud-auth/STATUS.md
docs/videos/01-kodekloud-auth/storyboard.md
lessons/kodekloud-auth.script.md
lessons/kodekloud-auth.lesson.json
lessons/stage-primitives-demo.lesson.json
src/domains/lesson-spec/stage.ts
src/domains/lesson-spec/stage.test.ts
```

Run `git status --short` before doing anything that changes or commits the
workspace. Generated `data/` and `out/` files are ignored and must not be
committed.
