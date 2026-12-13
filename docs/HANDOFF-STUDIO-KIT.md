# Handoff: turn this repo into an automatic video production kit

Written 2026-12-13 for Claude Code. Read it fully before you change anything.
It records what Emmanuel wants, what has already been tried, what is wrong
now, and the solution we had started building. **The intent section matters
most.** If a technical choice below conflicts with the intent, follow the intent.

---

## 1. Intent (what Emmanuel wants, in his terms)

Emmanuel makes technical explainer videos on **backend engineering and system
design** and publishes them to **YouTube, TikTok and other platforms**
(portrait 9:16 first, 16:9 when asked).

He wants this workflow:

1. **He writes or approves the full narration** for the video he has in mind.
2. **He hands the narration to an AI agent.** The agent uses this repo as its
   **production kit** and produces the whole video by itself: storyboard,
   visuals, animation, voice, sync and render.
3. **The repo is a kit, not a one-off codebase.** Whatever the agent needs
   (diagrams, icons, components, animations, keyframe/motion recipes), it
   pulls in, and **saves inside the repo** so the next video is faster and
   reuses it. Every video should leave the library richer than before.
4. **No hand-coding per video and no manual work for him.** The agent is in
   charge of the full production. Emmanuel's job is the narration and the
   final review.
5. **Rendering should be one click,** not hours of agents compiling and
   rendering. There should be a render button he can press (Remotion
   Studio's built-in Render button is the intended answer).
6. **Final human review of video and audio.** The agent does everything, then
   Emmanuel checks the picture and the sound. If the audio needs it, he (or the
   agent on his notes) can **cut, trim, join or re-record** parts of the
   narration so it sits in sync with the visuals.

The quality bar is the point of the whole project:

- His words about past agent output: "trash", "not even beginner video editor
  level", "can't even look at it". The visuals did not match what he has in his
  head, and the animation did not move properly.
- What he does have in his head is **concrete, not abstract boxes**. His
  example for caching: *see Redis itself, a request enter Redis, and see what
  is going on: Redis in action.* A request travels in, the app checks Redis; on
  a hit it flashes back instantly, on a miss it goes to the database, fills
  Redis, then returns; a latency number shows the difference.
- **The approved target look is the caching hero shot** (`src/remotion/hero/`,
  render in `docs/hero-reference/caching-hero.mp4`). He approved it as
  *exactly* the look he wants.
- Seven reference videos (CodewithIddris and six others, incl. KodeKloud) carry
  **equal weight**; he especially values the **KodeKloud** ones. Annotated
  stills: `docs/visual-references/`, technique list:
  `docs/visual-references/TECHNIQUES.md`.
- He prefers working **one video at a time**.

## 2. History: what has been tried

| When | What | Result |
| --- | --- | --- |
| Aug–Oct 2026 | Remotion-based studio: lesson spec JSON -> compiler -> editor project -> Remotion render (this branch's `src/domains/lesson-spec`, `tools/lesson`) | Works end to end, but output is **too basic**: diagram slideshows |
| 2026-10-22 | Hand-built caching hero shot in Remotion | **Approved as the target look** |
| 2026-10-22 | Project skills in `.claude/skills/` (studio-video, -script, -storyboard, -primitive, -review) | Good process; never fed by a library that can reach the hero look |
| Dec 2026 | Switched to **Blender** (Blender MCP + bpy, Kokoro TTS) | **Rejected by Emmanuel**: animation was off, rendering took far too long, "way worse". Do not use Blender. |

Branch state as of this handoff:

- `main` was created from `archive/legacy-remotion` (the Remotion studio) and
  is the branch to build on.
- **Emmanuel still has to switch the GitHub default branch** from
  `professional-ai-production` to `main` (Settings -> Default branch). Remind
  him if it is still unchanged.
- The Blender work is preserved on `archive/blender-production`;
  `professional-ai-production` can be deleted once the default is switched.
- This document and the work-in-progress engine are on
  `feat/studio-library-engine`.

## 3. The problem (diagnosis)

1. **Two systems that never joined.** The approved hero look exists only as one
   hand-coded React shot. The lesson compiler, which agents actually use, knows
   10 static SVG icon kinds plus arrows, cards, bullets and sequence diagrams.
   It cannot express a phone screen, glowing nodes, chips that travel along
   links with payloads, meters, a counting big number, keyword captions or
   handwriting. So agent-made videos can never reach the approved look. The
   repo's own notes said the next step was to promote the hero primitives into
   the compiler; that was never done.
2. **No real asset library.** There are only 10 icons
   (`src/domains/technical-components/assets/`). Anything an agent creates at
   runtime goes into `data/`, which is **git-ignored**, so it is lost before
   the next video. That is the opposite of the "kit" intent.
3. **No stored, reusable animation.** There is nowhere to save a motion
   pattern ("cache miss then fill", "request floods the DB",
   "handshake exchange") for the next video.
4. **Rendering is indirect and slow to iterate.** Spec -> editor project model
   (layers, schema migrations, v15) -> Remotion. The editor layer model is the
   wrong abstraction for hero-quality motion.
5. **The visual vocabulary is undocumented for the agent.** An agent has no
   catalog of "what can I put on screen, with which states and animations".
6. **Voice and docs conflict.** This branch's docs and CLI use **Chatterbox**
   (`tools/local-tts`). The Blender branch had "locked" Kokoro. Emmanuel said
   in this session that they are **using Chatterbox**. Keep narration
   **pluggable**; do not rip Chatterbox out. Ask him before switching engines.

## 4. Proposed solution

Build a small, data-driven layer **on top of Remotion directly**, with the
hero's look as its first library, and make it the main path:

```text
narration (approved by Emmanuel)
   -> agent writes videos/<nn>-<slug>/video.json   (beats + actors + links + timeline)
   -> agent adds any missing component / recipe / icon to studio/library (tracked, reusable)
   -> narrate: one audio clip per beat -> measured durations -> beats retime automatically
   -> Remotion Studio lists every video; Emmanuel presses Render
   -> Emmanuel reviews picture + per-beat audio tracks; trims / re-records beats
```

### 4.1 Library (`studio/library/`, tracked in git)

- `tokens.ts`: house style from the hero (navy field; blue = request,
  teal = cache/healthy, amber = attention, red = pressure; IBM Plex Sans /
  Kalam / JetBrains Mono), colour **roles** instead of hex, motion presets
  (default durations, easings).
- `components/`: prop-driven, timing-free React components ported from the hero
  (`server`, `database`, `cache`, `phone`, `meter`, `bigNumber`) plus generic
  ones (`service` with a library icon, `icon`, `text`, `card`). Each declares
  `description`, documented `props`, `defaults` and a `box` size (used to attach
  links). Components never contain timing; the engine drives their props.
- `overlays.tsx`: chips, links, keyword captions, handwriting, background.
- `icons/`: SVG line art (240x150 viewBox, `currentColor`). Every added icon
  records its **source and licence**. Prefer open sets (e.g. Simple Icons CC0
  for technology marks like Redis, Lucide/Tabler for UI). The repo rules say no
  cloud-vendor icon packs (licensing).
- `recipes/*.json`: **stored animation**: parameterised sequences of timeline
  actions (e.g. `cache-aside-miss`, `cache-hit-stream`, `db-pressure`). This is
  the "save the keyframes for the next video" requirement.
- `CATALOG.md` (generated by `npm run studio:sync`): every component with its
  props, every recipe with its params, every icon. **The agent reads this first.**
- Rule: a new visual need becomes a library piece (component, recipe or icon),
  never a one-off inside a video.

### 4.2 Video format (`videos/<nn>-<slug>/video.json`)

Types are in `studio/engine/types.ts`. In short:

- `beats`: the approved narration split into beats (`say` word for word, one
  highlighted `key` phrase for the caption). Beat length = fixed `seconds`, or
  measured narration audio (minus trims, plus `gapAfter`), or a word-count
  estimate before audio exists.
- `actors`: `{ use: <component>, at: [x, y], props }`, hidden until `enter`.
- `links`: `{ from, to }` between actors; endpoints follow moving actors.
- `timeline`: actions anchored to beats (`"cache+1.2"`, `"hits@50%"`,
  `"tease:end"`): `enter`, `exit`, `move`, `set` (tweens numbers and colours;
  `for` to revert), `pulse`, `draw`, `highlight`, `send` (chip with payload
  along a link), `stream` (repeated sends; `onArrive` flashes a HIT badge or
  glow), `badge`, `write` (handwriting), `recipe`.
- Audio edits per beat: `audio.trimStart`, `audio.trimEnd`, `audio.volume`,
  `gapAfter`. Re-record a single beat without touching the others.

### 4.3 Render and review

- `studio/index.ts` registers **one Remotion composition per video** (via
  `require.context` over `videos/**/video.json` or a generated index), so
  `npm run studio` opens Remotion Studio with every video listed and its
  **Render button** ready. `npm run studio:render <id>` does the same headless.
- Each beat's narration is its own `<Audio>` in a `<Sequence>`, so the Studio
  timeline shows **one audio track per beat** for Emmanuel's review.
- Serve audio with `--public-dir=videos` (and `staticFile`).

### 4.4 Narration (`npm run studio:narrate <video>`)

- Calls the configured engine (`voice.engine`, default Chatterbox worker in
  `tools/local-tts`) **once per beat**, writes `videos/<id>/audio/<beat>.wav`
  and `narration.json` with measured seconds. Cache by text hash so unchanged
  beats are not regenerated. The existing forced-alignment and mastering code
  in `tools/lesson/` (align, pace, -16 LUFS) should be reused.
- Decide with Emmanuel whether `audio/*.wav` is committed or kept local
  (`.gitignore` currently ignores generated media).

### 4.5 Agent workflow (update the skills)

Keep the existing gates; change the build stage to the new path:

1. Script (Gate A: Emmanuel approves narration word for word).
2. Storyboard: beat by beat, which actors and actions; list library pieces
   that exist and those to build (Gate B).
3. Library: build missing components, recipes or icons in `studio/library`,
   with a demo still each, then `studio:sync`.
4. Write `video.json`, narrate, render **stills at key beats and look at
   them**, fix, render.
5. Review: side-by-side with the hero/references, then Gate C: Emmanuel
   reviews video and audio and gives notes.

Update `AGENTS.md`, `.claude/skills/studio-video`, `studio-storyboard` and
`studio-primitive` to point at `studio/` instead of the lesson compiler. Keep
the old compiler until the new path has shipped one video; then archive it.

## 5. Work-in-progress on this branch (not compiled, not tested)

Written in this session, a starting point you may reshape:

- `studio/library/tokens.ts`, `types.ts`, `registry.ts`, `overlays.tsx`
- `studio/library/components/nodes.tsx` (server, database, cache, service, icon),
  `screens.tsx` (phone), `readouts.tsx` (meter, bigNumber, text, card)
- `studio/library/icons/*.svg` (the 10 existing icons copied over)
- `studio/engine/types.ts` (video.json format), `compile.ts` (beat timing,
  time references, recipe expansion), `state.ts` (per-frame actor/link state,
  link endpoints, stream arrival flashes)

Still to do:

1. `studio/library/icons/index.generated.ts` (imported by `nodes.tsx`; does not
   exist yet) and a `studio:sync` script that generates it (add
   `width="100%" height="100%"` to each `<svg>`) plus `CATALOG.md`.
2. `studio/engine/VideoComposition.tsx` (draw background, links, actors in
   order, chips, badges, handwriting, captions, per-beat audio), font loading
   (copy `WithFonts` from `src/remotion/hero/Root.tsx`), `studio/index.ts` and
   `Root.tsx`, npm scripts `studio`, `studio:render`, `studio:sync`,
   `studio:validate`, `studio:narrate`.
3. A validator with clear errors (unknown component, actor, link, beat or
   recipe; `key` not in `say`; times out of range), plus unit tests for
   time references, beat timing and recipe expansion.
4. **Proof:** `videos/01-how-caching-works/video.json` rebuilding the hero
   (beats and numbers are in `src/remotion/hero/README.md` and
   `CachingHero.tsx`; beat seconds 3.33, 2.67, 2.33, 2.67, 2.33, 2.5, 2.83,
   3.0, 3.67, 4.67) and recipes extracted from it. Render stills at frames
   ~60, 200, 450, 600, 700, 850 next to the original hero's and compare.
   Not done until they look the same quality.
5. Narration per beat, audio tracks, trim fields working.
6. Docs and skills update (section 4.5).

## 6. Acceptance criteria

- An agent given only an approved narration and this repo produces a video
  without writing React for that video.
- The caching video rebuilt from `video.json` is visually on par with the
  hand-built hero (side-by-side stills).
- Every new component, recipe or icon lands in `studio/library`, appears in
  `CATALOG.md`, and is reused by the next video.
- `npm run studio` shows every video; pressing Render produces the MP4.
- Narration is one clip per beat; changing a beat's trim or re-recording it
  retimes the video automatically; Emmanuel can hear each clip as its own
  track.
- Renders and audio are actually checked (frames looked at, audio listened to
  or measured) before anything is called finished.

## 7. Rules to keep

- Original work: fictional apps (Orbit, Ada Okafor) and illustrative but
  consistent numbers; never copy reference footage, branding or app designs.
- Teach correctly: a beautiful wrong mechanism is a failed video.
- One video at a time; stop at each gate for Emmanuel.
- No secrets in git; do not commit or push unless Emmanuel asks.
- Do not revive Blender. Do not replace Chatterbox without asking.

## 8. Open questions for Emmanuel

- Commit generated narration audio, or keep it local?
- Which reference topic comes after caching (the queue is in
  `.claude/skills/studio-video/references/benchmark-queue.md`)?
- Is portrait 9:16 the default for every video, with 16:9 on request?

## 9. Progress (2026-12-13, second session)

Done and checked:

- Engine finished: `studio/engine/VideoComposition.tsx`, `validate.ts`, `studio/index.ts`,
  `Root.tsx` (one composition per video, plus `library-sheet`), `studio/cli.ts`,
  `studio/scripts/gen-index.mjs` (icons, recipes and videos indexes), and npm scripts
  `studio`, `studio:sync|validate|narrate|stills|render`. `CATALOG.md` is generated.
- Format additions: `brand`, actor `z`, link `fromAt`/`toAt`, `badge` on a link, `"end-1"` times.
- Recipes extracted from the hero: `db-pressure`, `cache-aside-miss`, `cache-hit-stream`.
- Proof: `videos/01-how-caching-works/video.json` rebuilds the hero. Stills at frames
  60, 200, 450, 600, 700 and 850 match the hand-built hero side by side
  (`out/stills/side-*.png`). The full MP4 renders in about 30 s (1080x1920, 900 frames).
- Unit tests: `studio/engine/compile.test.ts` (beat timing, time refs, recipes).
- AGENTS.md and the studio-video, studio-storyboard and studio-primitive skills now point at `studio/`.

Narration verified (same day): the Chatterbox venv was installed (`tools/local-tts/.venv`) and
`studio:narrate` produced one clip per beat, cached by text hash, at -16.4 LUFS in the render.
The clips were checked with a wav2vec2 transcription. That check found "ms" read as "misses",
so beats got an optional `speak` field (a spelling for the voice; `say` stays approved).
A fixed `seconds` is now a minimum: a longer clip stretches its beat.

Decisions by Emmanuel (2026-12-13): narration audio stays local (git-ignored); 9:16 portrait,
mobile first, is the default; no burned-in captions. Next video: the queue's next entry
(`kodekloud-auth`), starting at Gate A (script).

Audio smoothing (same day, after Emmanuel heard cuts): each sentence is now one take, split
at word boundaries on whole frames (`studio/engine/narration.ts`, wav2vec2 alignment), so a
sentence spanning beats plays back seamlessly. With narration, speech sets the pace: 0.35 s
between sentences, none inside one; `seconds` is only draft timing and `hold` is a minimum.
Takes keep 0.15 s of breath with 20 ms / 120 ms fades. Measured in the render: even pauses
(about 0.6 s between sentences), no dropouts or clicks at the joins, -16.4 LUFS.
