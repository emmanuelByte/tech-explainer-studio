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

In Remotion Studio (`npm run studio`), open a video and **right-click the timeline** at
the moment that is wrong: the playhead jumps there and a note box opens. Type the note,
press **Add note** (or ⌘↵). Notes collect in the **Notes** panel (top right; click a
time to jump back to it, ✓ to mark done, ✕ to delete). Press **Save notes** to write
them, with their time, frame and beat, to `videos/<video>/notes.json`.
(`studio/review/StudioNotes.tsx`; only shown in the Studio, never in renders.)

The agent reads them with `npm run studio:notes <video>` (time, beat, the narration
at that moment, the note), fixes `video.json` (or re-records that beat), and closes
each with `npm run studio:notes <video> --done <id>`. Emmanuel can also tick or
delete notes in the panel.

No right-click needed: **+ Note** in the panel, or **⌥N**, adds a note at the playhead.

### If right-click notes stop working

Remotion Studio has no API for timeline menus, so right-click reads Studio internals
(class names and padding), all kept in `studio/review/studioTimeline.ts`. A Remotion
upgrade can change them. You will notice in one of three ways: the test
`studio/review/studioTimeline.test.ts` fails (locally or in CI), the Notes panel shows
"Right-click on the timeline is unavailable", or a right-click lands on the wrong time.
Notes keep working meanwhile with **+ Note** / **⌥N**.

To repair (about 15 minutes):

1. Find the new values in the installed Studio:
   `grep -n "VERTICAL_SCROLLBAR_CLASSNAME\|HORIZONTAL_SCROLLBAR_CLASSNAME\|TIMELINE_PADDING =" node_modules/@remotion/studio/dist/esm/*.js`
   - the timeline root is the element built with `ref: timelineVerticalScroll`;
   - the tracks are the element with `ref: scrollableRef`;
   - the frame maths is `getFrameFromX` (it should still be padding-based).
2. Update `TIMELINE_SELECTOR`, `TRACKS_SELECTOR`, `TIMELINE_PADDING` (and `frameFromX`
   if the maths changed) in `studioTimeline.ts`, and the contract checks in its test.
3. Set `VERIFIED_STUDIO_VERSION` to the new version; `npx vitest run studio/review`.
4. Check by hand in `npm run studio`: right-click the timeline at a ruler mark; the
   note box must show that time and the playhead must jump there; Save notes, then
   `npm run studio:notes <video>`.

Upgrade Remotion on purpose only: all `remotion` / `@remotion/*` packages are pinned to
one exact version in `package.json`; bump them together, then run the steps above.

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
