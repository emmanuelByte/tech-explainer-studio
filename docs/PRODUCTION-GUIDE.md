# Production guide for agents

How explainer videos are made in this repo, as of 2026-12-13. Read this first,
then `studio/README.md` and `studio/library/CATALOG.md`. This guide wins over any
other document.

The documents that exist, and nothing else:

| Document | What it is for |
| --- | --- |
| `docs/PRODUCTION-GUIDE.md` | this: intent, decisions, flow, limits, current state |
| `docs/EDITORIAL-GUIDE.md` | LayerFathom's topic-selection filter, research and transferable-knowledge standard |
| `docs/NARRATION_GUIDE.md` | how to write a script Emmanuel will approve (Gate A) |
| `docs/adr/` | decision records: what changed in how videos are made, and why (read them all) |
| `ideas/` | video ideas and inspiration, no script yet (one Markdown file per idea) |
| `docs/backlog/` | approved or draft scripts not yet in production |
| `docs/branding/layerfathom/` | publishing identity, channel link and brand assets |
| `docs/visual-references/` | the seven references, `BENCHMARK.md` (the quality bar), `TECHNIQUES.md` (what to build next) |
| `docs/hero-reference/` | the approved caching hero render |
| `docs/videos/<nn>-<slug>/` | per video: `STATUS.md`, `storyboard.md` |
| `studio/README.md`, `studio/library/CATALOG.md` | the kit and what is in its library |
| `tools/local-tts/README.md` | installing and starting the voice worker |

## 1. What Emmanuel wants

For topic discovery and selection, apply the [LayerFathom editorial guide](EDITORIAL-GUIDE.md) before promoting a candidate from `ideas/`; it defines the content standard effective 2026-12-18. The production gates below remain unchanged.

Emmanuel publishes short technical explainers on **backend engineering and system
design** (YouTube Shorts, TikTok, Reels). The division of work:

| Emmanuel | The agent |
| --- | --- |
| Writes or approves the narration, word for word | Storyboard, visuals, animation, voice, sync, render |
| Approves at the gates | Builds missing library pieces, checks its own output |
| Final review of picture and sound | Applies his notes to `video.json` |

What "good" means to him:

- **Concrete, not abstract boxes.** For caching he means: *see the cache itself, a
  request enter it, and what happens.* A request travels in, the app checks the
  cache; a hit comes straight back, a miss goes to the database, fills the cache,
  then returns, and a latency number shows the difference.
- **The approved look is the caching hero** (`src/remotion/hero/`, render in
  `docs/hero-reference/caching-hero.mp4`). He called it *exactly* the look he wants.
  `videos/01-how-caching-works` rebuilds it with the kit, side by side identical.
- **Seven reference videos carry equal weight** (`docs/visual-references/`,
  technique list `docs/visual-references/TECHNIQUES.md`). He especially values the
  KodeKloud ones. Take techniques; never copy footage, branding or app designs.
- **One persistent stage that changes state** (app UI tied to backend state, chips
  carrying payloads, meters, glows, badges, one big number), not a slideshow.
- **A kit, not one-off code.** Every video leaves the library richer; the next
  video is faster.
- **One-click render** (Remotion Studio's Render button) and **smooth audio**.

What he rejected, so never repeat it:

- Diagram slideshows from the old lesson compiler ("trash", "not even beginner
  level"). Animation that does not move properly.
- **Blender** (too slow, animation off). Do not revive it.
- Audio with audible cuts between clips (fixed: see section 5).
- Burned-in captions (he wants the frame for visuals).
- **Dull, robotic videos** (SSO v1, 2026-12-14): one static layout, state flips
  instead of motion, no camera, no sound effects, metronomic pauses, a spoken list
  of ten names. See [ADR 0001](adr/0001-motion-camera-sound.md): camera, fly-ins,
  impacts, sound, varied rhythm, and lists that name a few.

## 2. Standing decisions

- **Format:** 9:16 portrait, 1080x1920, mobile first, is the default. 16:9 only when
  he asks (`"format": "16:9"` with its own layout).
- **No channel brand line on screen** (removed 2026-12-13). The publishing brand is
  [LayerFathom](https://www.youtube.com/@layerfathom); see the [brand kit](branding/layerfathom/BRAND_GUIDE.md).
  Keep branding to an approved outro (closing remark). Leave `brand` out of `video.json`.
- **Platforms:** YouTube (Shorts), Facebook (Reels) and TikTok, one 9:16 render for all
  three. Keep key content out of the bottom ~25% and the right edge, where each app's
  buttons and caption sit.
- **Outro:** `"outro": true` in `video.json` appends the LayerFathom closing card
  (`studio/library/brand/Outro.tsx`, silent, 3.5 s): the scene dims to brand navy,
  the emblem builds, then the wordmark, the tagline and `@layerfathom`. Override with
  `{ "line": …, "handle": …, "seconds": … }`. A spoken closing remark is narration
  and goes through Gate A as the last beat. The brand geometry lives in
  `studio/library/brand/layerfathom.ts`, copied from the brand kit.
- **No burned-in captions.** Captions are off by default; do not turn them on or
  reserve a caption zone.
- **Voice:** Chatterbox, local (`tools/local-tts`, voice `baseVoice`). Keep narration
  pluggable; ask him before switching engines.
- **Narration audio stays on his machine** (`videos/*/audio/`, `narration.json` are
  git-ignored). Never commit it.
- **One video at a time.** Never start the next before he signs off the current one.
- **Approved words are sacred.** `say` is the approved narration verbatim. Fix
  pronunciation with `speak` (same words, spelled for the voice); never reword
  without his approval.
- **Names are pronounced Emmanuel's way.** Ada is "AH-da" (like *harder*), never
  "AY-da": put `"speak"` with **Aada** on every beat that says her name. The voice is
  random per take, so transcribe those beats and re-roll (`--beat`) any that drift.
- **Original work.** Fictional apps and people (Orbit, Ada Okafor), illustrative but
  consistent numbers, technically correct mechanisms. A beautiful wrong mechanism is
  a failed video.
- No commits or pushes unless he asks. No secrets in git.

## 3. The production flow

Driven by the project skills in `.claude/skills/` (`studio-video` conducts; status in
`docs/videos/<nn>-<slug>/STATUS.md`).

| # | Stage | Skill | Output | Gate |
| --- | --- | --- | --- | --- |
| 1 | Script | `studio-script` | narration split into beats, fact-checked | **A:** Emmanuel approves word for word |
| 2 | Storyboard | `studio-storyboard` | per beat: what changes on screen, which library pieces exist / must be built | **B:** approves plan and new pieces |
| 3 | Library | `studio-primitive` | missing components / recipes / icons in `studio/library`, catalog synced | |
| 4 | Build | (this guide) | `videos/<nn>-<slug>/video.json`, narration, stills checked, render | |
| 5 | Review | `studio-review` | side-by-side with references, scores | **C:** Emmanuel reviews picture and sound in Remotion Studio and right-clicks the timeline to leave notes |

Emmanuel's notes: he right-clicks Studio's timeline, types a note and presses **Save
notes** (`videos/<video>/notes.json`). `npm run studio:notes <video>` lists each open note
with its time, beat and narration. Fix them in `video.json`, re-render, check, then `--done <id>`. Never
delete his notes.

At a gate: show the artefact, ask one clear question, stop. Notes after Gate C go
back to the earliest stage they affect; narration changes go back through Gate A.

### Stage 4 step by step

```bash
# 1. write videos/<nn>-<slug>/video.json (id must equal the folder name)
npm run studio:validate <video>      # fix every error; read the warnings
npm run studio:stills <video>        # draft timing (word estimate); LOOK at out/stills/<video>/*.png
# 2. start the voice worker (separate terminal), then:
#    cd tools/local-tts && HF_HOME="$PWD/.cache" .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8123
npm run studio:narrate <video>       # one take per sentence, split per beat; beats retime to speech
npm run studio:stills <video>        # again: visuals now on real timing
npm run studio:render <video>        # out/<video>.mp4 (about 30 s for a 30 s video)
npm run studio                       # Remotion Studio for Emmanuel: every video, Render button, one audio track per beat
```

Before calling anything done, **check it yourself**:

- Look at the stills (every beat, plus a frame decoded from the MP4).
- Check the narration: `npm run studio:hear <video> [beat ...]` transcribes each
  clip; compare with `say`. Units, symbols and acronyms
  are the usual failures ("ms" was read as "misses", fixed with `speak`).
- Measure the render: `ffprobe` (size, duration), loudness (`ebur128`, target about
  -16 LUFS), pauses (`silencedetect`: even gaps, no dropouts).
- Report honestly what you checked and what you could not (you cannot truly listen).

## 4. How a video is described

One file, no React: `videos/<nn>-<slug>/video.json`. Types with comments:
`studio/engine/types.ts`. Working example: `videos/01-how-caching-works/video.json`.

- `beats[]`: `{ id, say, speak?, key?, seconds?, hold?, gapAfter?, audio? }`.
  A beat is a short phrase with one visual change.
- `actors{}`: `{ use: <component>, at: [x, y], scale?, visible?, z?, props }`, hidden
  until an `enter` unless `visible`. `z > 0` draws above travelling chips.
- `links{}`: `{ from, to, color?, dashed?, fromAt?, toAt? }` (attach offsets in px).
- `timeline[]`: `{ at, do, ... }`. Times: seconds, `"beat"`, `"beat+1.2"`,
  `"beat@50%"`, `"beat:end"`, `"end-1"`, and `"beat/word"` (the moment that word is
  spoken, from the aligner's word times; use it for lists read aloud). Actions:
  `enter exit move set pulse draw highlight send stream badge write recipe fx`.
  Any action can fan out with `targets: [...]` (or `links: [...]`) and `stagger`.
  Anchor actions to beats and words, not to absolute seconds, so they follow the
  narration when it is re-recorded.
- Real products: official logos only where allowed (see `studio/library/icons/SOURCES.md`);
  otherwise `appTile` shows the name.
- Colours by role only: blue = request, teal = cache / healthy, amber = attention,
  red = pressure / error, violet = secondary.

## 5. Audio model (what makes it smooth)

- Beats that continue a sentence (no `.` `?` `!` at the end, or ending in "…") are
  **recorded as one take** and split at the word boundary between beats on whole
  frames (forced alignment), so the voice keeps its intonation and the pieces join
  without a gap. Each beat is still its own track for review.
- With narration, **speech sets the pace**: beat = clip + 0.35 s at a sentence end,
  0 inside a sentence. `seconds` is only draft timing before audio exists; `hold` is
  a minimum (use it for an ending linger).
- Takes keep 0.15 s of breath, 20 ms fade-in, 120 ms fade-out, mastered to the house
  level. Takes are cached by text hash; unchanged sentences are not regenerated.
- Review edits on a beat: `audio.trimStart`, `audio.trimEnd`, `audio.volume`,
  `gapAfter`, `audio.file` (his own recording). Re-record one sentence:
  `npm run studio:narrate <video> --beat <id>`.
- After narrating, restart `npm run studio` (or `npm run studio:sync`) so the Studio
  sees the new `narration.json`.

## 6. The library is the product

`studio/library` (tracked): `tokens.ts` (house style), `components/` (+ `registry.ts`),
`recipes/*.json` (stored animation), `icons/*.svg` (+ `icons/SOURCES.md`),
`CATALOG.md` (generated; never edit by hand).

- **A missing visual becomes a library piece, never per-video code.** Prefer, in
  order: a recipe, a new prop on an existing component, a new component, an engine
  action (rare; add a unit test in `studio/engine/`).
- Components are pure functions of props (no timing inside) with a description,
  documented props, defaults and a box size. The engine animates the props.
- Icons: 240x150 viewBox, `currentColor`, open licences only (Simple Icons CC0,
  Lucide ISC, Tabler MIT), recorded in `SOURCES.md`. No cloud-vendor icon packs.
- Then `npm run studio:sync` and `npm run studio:validate`, and check the
  `library-sheet` composition.
- Do not edit `src/remotion/hero/` to fit the kit; extend the kit to reach the hero.

## 7. Edges and known limits

What the kit cannot do yet (build it when a storyboard needs it, not before):

- 20 components, 6 recipes, 21 icons (incl. 5 official app logos): see CATALOG.md.
  Techniques still to build are the *build* rows of TECHNIQUES.md (token cards,
  key/value tables with lookup, timer badges, protocol lanes, browser window, ...).
- Links are straight lines; no elbows or curves. The `camera` zooms and pans the
  whole stage; there is no rotation or per-layer parallax.
- Coordinates are absolute pixels for one format: a 16:9 version needs its own
  layout.
- Only Chatterbox is wired (`voice.engine` "kokoro" is refused with a message).
- If alignment fails, a take is split by word count (the CLI says so); listen to
  those joins.
- The automatic transcription is a rough proxy (homophones like cache/cash); it
  finds mispronounced units and symbols, not naturalness.
- `studio:stills` bundles on every run (about a minute); render several frames in
  one call with `--frames a,b,c`.
- The caching video's lower third is empty since captions were removed; its layout
  is the approved hero, so it stays. New videos should use the full frame.
- Two harmless lint warnings (react-refresh) in `studio/`.

## 8. Old paths (do not start new videos on them)

- The old lesson compiler, its editor app, `lessons/` and the `/watch` and `/review`
  pages were deleted on 2026-12-14 (Emmanuel's decision; they are in git history).
  Only the audio helpers survived, moved to `studio/audio/`. Do not bring them back.
- Blender work lives on `archive/blender-production`. Do not use it.

## 9. Where things stand

**Development is closed (2026-12-13); the kit is in production use.** From here, work
is making videos. Change the kit only when a storyboard needs a missing library piece
(stage 3), never as a side project.

- `main` is the GitHub default branch (switched 2026-12-14); the kit was merged into it
  via PR #3. Work directly on `main` (Emmanuel, 2026-12-14).
- Done: kit engine, library, CLI, Studio entry, per-sentence narration, caching
  proof (`videos/01-how-caching-works`, narrated, rendered).
- `videos/03-why-you-stay-signed-in` (kodekloud-auth): narrated and rendered, waiting
  for Emmanuel's Gate C review (`docs/videos/03-why-you-stay-signed-in/STATUS.md`).
- **Current production: `videos/02-how-sso-works`**: narration approved (Gate A) and
  storyboard approved with official logos where allowed (Gate B, 2026-12-13). Now at
  stage 3: build the new pieces listed in `docs/videos/02-how-sso-works/storyboard.md`.
- Re-roll any take whose transcription looks clipped or slurred
  (`studio:narrate <video> --beat <id>`); this caught two bad takes on the auth video.
