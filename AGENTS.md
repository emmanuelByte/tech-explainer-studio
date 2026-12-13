# AGENTS.md

Tech Explainer Studio makes short, narrated, animated explainers on backend
engineering and system design (9:16, for Shorts, TikTok and Reels). Emmanuel writes
or approves the narration; an AI agent produces the video from this repo; Emmanuel
reviews picture and sound.

**Start with [the production guide](docs/PRODUCTION-GUIDE.md).** It holds the intent,
the standing decisions, the flow with its three gates, the audio model, the library
rules, known limits and the current state. Then read `studio/README.md` and
`studio/library/CATALOG.md`.

## How a video is made

- A video is one file, `videos/<nn>-<slug>/video.json` (beats with the approved
  narration, actors, links, timeline). No React per video.
- Missing visuals become reusable pieces in `studio/library` (components, recipes,
  icons). The library grows with every video.
- The project skills in `.claude/skills/` run it, one video at a time: `studio-video`
  (conductor, `docs/videos/<nn>-<slug>/STATUS.md`), `studio-script` (Gate A),
  `studio-storyboard` (Gate B), `studio-primitive`, `studio-review` (Gate C).
- Commands: `npm run studio` (Remotion Studio, Render button), `studio:validate`,
  `studio:narrate`, `studio:hear`, `studio:stills`, `studio:render`, `studio:sync`,
  `studio:notes`. Emmanuel reviews and pins notes at `/watch` (`npm run dev`, port 3005).

## Rules that never change

- **Approved narration is verbatim.** Fix pronunciation with `speak`; never reword
  without approval. Ada is pronounced "AH-da" (`speak`: "Aada").
- **The look:** the caching hero (`src/remotion/hero/`, `docs/hero-reference/`) and
  the seven equally weighted references (`docs/visual-references/`). Take techniques,
  never footage, branding or app designs. Fictional apps and people.
- **Defaults:** 9:16 portrait, no burned-in captions, Chatterbox voice (local),
  narration audio stays local (git-ignored). No Blender.
- **One video at a time.** Stop at every gate.
- **Deterministic rendering:** no `Math.random` or wall-clock time in components.
- Never commit secrets, `data/`, `out/`, or narration audio. Do not commit or push
  unless asked.

## Where things are

```text
videos/<nn>-<slug>/        video.json (tracked), script.md, audio/ + narration.json (local)
studio/engine/             spec types, compile (timing), state, composition, narration split
studio/library/            tokens, components, recipes, icons, CATALOG.md (generated)
studio/review/             the /watch review page (timeline notes)
studio/cli.ts              the studio:* commands
tools/local-tts/           Chatterbox worker, aligner, transcriber (README.md: setup)
src/remotion/hero/         the hand-built caching hero (reference; do not edit to fit the kit)
server/                    Vite middleware for the /watch page and legacy screens
docs/                      production guide, narration guide, references, per-video status
```

## Legacy (do not start new videos on it)

The lesson compiler (`lessons/`, `src/domains/`, `tools/lesson/`, `npm run lesson`,
`npm run produce`, the `/review` screen and the inherited editor) is kept until the
studio path has shipped one approved video, then gets archived. Its authoring notes
are in `tools/lesson/AUTHORING_GUIDE.md`.
