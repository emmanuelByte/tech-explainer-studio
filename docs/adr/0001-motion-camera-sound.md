# ADR 0001: Videos move: camera, motion, sound and rhythm

- Status: accepted, 2026-12-14 (Emmanuel: "Yes, go ahead and shoot this new one").
- Applies to: every studio video from now on; first used on `videos/02-how-sso-works`.

## Context

Emmanuel reviewed the SSO video (Gate C) and rejected it as "too dull", "no action",
"too computerized or robotic". The cold open read out all ten app names, which he
found boring.

What the render showed:

- The same composition in every shot: a grid of ten small tiles in the bottom
  third for 100 seconds, small cards placed around it.
- Change was mostly state flips: 61 of 163 actions were `set`, one was `move`.
  Things faded and pulsed; almost nothing travelled.
- No camera, so no close-ups and no reveals.
- No sound but the voice, and one fixed 0.35 s pause between every sentence, so
  the rhythm was metronomic.
- A long spoken list (ten names) where the picture already showed all ten.

## Decision

1. **A stage camera.** New `camera` action: `zoom`, `center` or `focus` (an actor),
   eased from the previous camera. It moves the stage (actors, links, chips, badges);
   handwritten titles, screen fx and the outro stay fixed. Every video should push in
   on the thing being talked about and pull back for "everything" moments.
2. **Things travel.** `enter` takes `from: [dx, dy]` (fly in from an offset), and a
   new `shake` action gives impacts (a slam, a lock, an alarm). Prefer an actor
   arriving or moving over one fading in place.
3. **One idea per shot.** Bring a group on stage when the story needs it, not for
   the whole video; make the hero object of a beat big (or zoom to it).
4. **Sound effects.** New `sfx` action with twelve sounds (click, tick, pop, whoosh,
   lock, slam, stamp, alarm, ding, chime, rewind, swell), generated in code by
   `studio/scripts/make-sounds.mjs` (deterministic, no samples, no licences), stored
   in `videos/_sfx/`. Quiet under the voice (volume ~0.3–0.55); they punctuate
   actions and never carry meaning on their own.
5. **Rhythm.** Pauses vary by meaning (`gapAfter`): short inside a run of punchy
   lines, longer before a turn or after a reveal. The voice is livelier:
   `voice.exaggeration` 0.7 and `voice.cfg` 0.4 in `video.json` (default stays 0.5;
   both are part of the take cache key).
6. **Lists name a few.** In narration, name two or three items and summarise the
   rest ("Slack. Zoom. Salesforce… and seven more."); let the picture show the full
   set. Narration changes still go through Gate A.
7. **Safe area.** Keep key content out of the bottom ~25% and the right edge, where
   the YouTube, Facebook and TikTok interfaces sit.

## Consequences

- Storyboards now plan a camera move and the sounds per beat, and the review
  checks motion and sound as well as layout.
- The SSO video was rebuilt on these pieces: 291 actions (camera 20+, fly-ins,
  shakes, ~70 sound cues), new list line approved by Emmanuel, re-narrated with the
  livelier voice.
- The caching and auth videos predate this ADR and still look static; bring them up
  to it when they are next revised.
- Cost: more actions per video (the generator script keeps it manageable), and
  sound effects can fight the voice if too loud: keep them under it.
