# Studio: the video production kit

One video = one file, `videos/<nn>-<slug>/video.json`. No React per video.
The engine (`studio/engine`) turns it into frames with the house-style library
(`studio/library`), on Remotion directly.

```text
approved narration
  -> videos/<nn>-<slug>/video.json        beats (say, key) + actors + links + timeline
  -> studio/library                        add any missing component / recipe / icon (reused by every later video)
  -> npm run studio:validate <video>       clear errors: unknown component, beat, link, recipe, bad time
  -> npm run studio:narrate <video>        one Chatterbox clip per beat -> beats retime to the real audio
  -> npm run studio:stills <video>         PNGs in out/stills/<video>/ - look at them
  -> npm run studio                        Remotion Studio: every video listed, press Render
     npm run studio:render <video>         the same, headless -> out/<video>.mp4
```

Read `studio/library/CATALOG.md` (generated) for every component, its props, every
recipe and its params, every icon and every timeline action.

## video.json in brief

Types and comments: `studio/engine/types.ts`. Example: `videos/01-how-caching-works/video.json`.

- Defaults: **9:16 portrait** (1080x1920, mobile first) unless `"format": "16:9"`;
  **no burned-in captions** (the full frame is for visuals; `"captions": {}` turns them on).
- `beats`: `{ id, say, speak?, key?, keyColor?, seconds?, hold?, gapAfter?, audio? }`. `say` is the
  approved narration, word for word; `key` is the highlighted phrase if captions are on. Length: fixed `seconds`, else measured audio (minus trims) + `gapAfter`
  (default 0.25 s), else estimated from the word count.
- `actors`: `{ use: <component>, at: [x, y], scale?, visible?, z?, props }`. Hidden until
  an `enter` unless `visible`. `z > 0` draws above travelling chips.
- `links`: `{ from, to, color?, dashed?, fromAt?, toAt? }`. Ends follow moving actors.
- `timeline`: actions at a time (`3.5`, `"cache"`, `"cache+1.2"`, `"hits@50%"`,
  `"tease:end"`, `"end-1"`): `enter exit move set pulse draw highlight send stream
  badge write recipe`.

## Review notes (Emmanuel's timeline)

`npm run dev`, then open `http://localhost:3005/watch` and pick a video. It plays with
narration; the timeline under it shows every beat and its clip. Click a moment on the
timeline (or press **N** while watching), type what is wrong, press Enter. Notes are
saved with their time and beat in `videos/<video>/notes.json`.

The agent reads them with `npm run studio:notes <video>` (time, beat, the narration
at that moment, the note), fixes `video.json` (or re-records that beat), and closes
each with `npm run studio:notes <video> --done <id>`. Emmanuel can also tick or
delete notes on the page.

## Audio review

Narration is recorded **one sentence per take**: beats that continue a sentence (no
`.` `?` `!` at the end, or ending in "…") are spoken together and split at the word
boundary between beats, so the voice keeps its flow. With narration, a beat lasts as
long as its speech plus a 0.35 s pause at a sentence end (none inside a sentence);
`seconds` only sets the draft timing before audio exists, `hold` keeps a beat on
screen longer. Takes keep 0.15 s of breath and have soft fades.

Narration audio (`videos/*/audio/`, `narration.json`) stays on this machine: it is
git-ignored. A fresh clone runs `studio:narrate` to make its own.

Each beat's clip is its own `<Audio>` track (`voice: <beat>`) in the Studio timeline.

- Trim a clip: `"audio": { "trimStart": 0.2, "trimEnd": 0.1 }` on the beat. The video retimes.
- Louder / quieter: `"audio": { "volume": 0.8 }`.
- More air after a beat: `"gapAfter": 0.6`.
- Re-record one beat: `npm run studio:narrate <video> --beat <id>` (others are kept).
- Use your own recording: put a WAV in `videos/<video>/audio/` and set `"audio": { "file": "audio/mine.wav" }`.
- Changed words in `say` are re-recorded automatically on the next `studio:narrate`.
- Mispronounced? Add `"speak"` to the beat: the same words spelled for the voice
  (`"900 milliseconds"` for `"900 ms"`). `say` stays the approved text.
- Check what the voice said: listen in the Studio; units, symbols and acronyms
  (ms, →, TLS) are the usual offenders.

After `studio:narrate`, restart `npm run studio` (or run `npm run studio:sync`) so the
Studio picks up the new `narration.json`.

## Adding to the library

See `.claude/skills/studio-primitive/SKILL.md`. In short: a component in
`library/components` + `registry.ts`, a recipe JSON in `library/recipes`, or an SVG in
`library/icons` (+ `icons/SOURCES.md`), then `npm run studio:sync`.

## Files

```text
studio/index.ts, Root.tsx        Remotion entry: one composition per video + library-sheet
studio/cli.ts                    sync | validate | narrate | stills | render
studio/scripts/gen-index.mjs     static indexes for the bundle (icons, recipes, videos)
studio/engine/                   types, compile (timing, time refs, recipes), state, validate, VideoComposition
studio/library/                  tokens, components, overlays, recipes, icons, CATALOG.md
videos/<nn>-<slug>/              video.json, narration.json, audio/<beat>.wav
```
