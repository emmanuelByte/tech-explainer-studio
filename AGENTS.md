# AGENTS.md

Tech Explainer Studio makes short, narrated, animated explainers on backend
engineering and system design (9:16, for Shorts, TikTok and Reels). Emmanuel writes
or approves the narration; an AI agent produces the video from this repo; Emmanuel
reviews picture and sound.

**Start with [the production guide](docs/PRODUCTION-GUIDE.md).** It holds the intent,
the standing decisions, the flow with its three gates, the audio model, the library
rules, known limits and the current state. Then read `studio/README.md` and
`studio/library/CATALOG.md`.

## Choosing a video topic

Read [the LayerFathom editorial guide](docs/EDITORIAL-GUIDE.md) before proposing or selecting content. Ideas must be useful, distinctive, judgment-building, transferable to people and AI agents, and visually demonstrable; validate coverage and technical claims before production. Store candidates in `ideas/`, one Markdown file per idea. The guide governs topic selection only, not the existing production gates.

## Shared agent skills

`AGENTS.md` is the authoritative project rulebook for every agent. Before starting work, inspect `skills/` and read the applicable `SKILL.md` files. Shared skills are agent-neutral; do not duplicate their instructions in agent-specific folders. Project rules and production gates take precedence over generic skill guidance.

Read [the shared skill index](skills/README.md) for routing and consolidation decisions.

## How a video is made

- A video is one file, `videos/<nn>-<slug>/video.json` (beats with the approved
  narration, actors, links, timeline). No React per video.
- Missing visuals become reusable pieces in `studio/library` (components, recipes,
  icons). The library grows with every video.
- The project skills in `skills/` run it, one video at a time: `studio-video`
  (conductor, `docs/videos/<nn>-<slug>/STATUS.md`), `studio-script` (Gate A),
  `studio-storyboard` (Gate B), `studio-primitive`, `studio-review` (Gate C).
- Commands: `npm run studio` (Remotion Studio, Render button), `studio:validate`,
  `studio:narrate`, `studio:hear`, `studio:stills`, `studio:render`, `studio:sync`,
  `studio:notes`. Emmanuel reviews in Remotion Studio and leaves notes by right-clicking the timeline
  (saved to `videos/<video>/notes.json`; read them with `studio:notes`).

## Rules that never change

- **Approved narration is verbatim.** Fix pronunciation with `speak`; never reword
  without approval. Stop using the name Ada in new scripts — pick natural English names (e.g. Clara, Daniel, Maya, Sam).
- **The look:** the caching hero (`src/remotion/hero/`, `docs/hero-reference/`) and
  the seven equally weighted references (`docs/visual-references/`). Take techniques,
  never footage, branding or app designs. Fictional apps and people.
- **Defaults:** 9:16 portrait, no burned-in captions, Chatterbox voice (local),
  narration audio stays local (git-ignored). No Blender.
- **One video at a time.** Stop at every gate.
- **Deterministic rendering:** no `Math.random` or wall-clock time in components.
- Never commit secrets, `out/`, or narration audio. Do not commit or push
  unless asked.

## Where things are

```text
ideas/                     video ideas and inspiration, no script yet (one .md per idea)
videos/<nn>-<slug>/        video.json (tracked), script.md, audio/ + narration.json (local)
studio/engine/             spec types, compile (timing), state, composition, narration split
studio/library/            tokens, components, recipes, icons, CATALOG.md (generated)
studio/review/             review notes inside Remotion Studio (right-click the timeline)
studio/cli.ts              the studio:* commands
studio/audio/              WAV, loudness, word alignment and mastering helpers used by narrate
tools/local-tts/           Chatterbox worker, aligner, transcriber (README.md: setup)
src/remotion/hero/         the hand-built caching hero (reference; do not edit to fit the kit)
docs/                      production guide, narration guide, ADRs, references, per-video status, backlog
```
