---
name: studio-review
description: Reviews a LayerFathom render against the approved hero and visual benchmark, records evidence and metrics, and conducts Gate C in Remotion Studio.
---

# Studio review

Use the [production checks](../../docs/PRODUCTION-GUIDE.md#stage-4-step-by-step) and [visual benchmark](../../docs/visual-references/BENCHMARK.md). Inspect every beat and decoded MP4 frames at critical state changes. Include before, contact and after, plus full-resolution crops at peak zoom. Check the beat against its spoken cue and trace the mechanism from cause to outcome. Use [visual critique](../art-direction/references/crit.md) and [mix checks](../sound-design/references/mix.md) as needed. Record what you actually viewed, heard or measured and any gaps in that evidence.

## Compare

Create a side-by-side when benchmarking. The helper requires Pillow and selects evenly spaced frames. Count the resulting tiles and verify the salient beats separately.

```bash
python3 skills/studio-review/scripts/side_by_side.py \
  --ours out/stills/<video>/ \
  --ref docs/visual-references/extra-six/<reference-folder>/ \
  --out docs/videos/<nn>-<slug>/side-by-side.webp
```

Third-party frames stay in internal comparisons. Write `docs/videos/<nn>-<slug>/review.md` with scores from 1–5 and one sentence of evidence each: hook, teaching accuracy, state-driven visuals, continuity, phone legibility, motion and pacing, type, and quality against the reference. Include runtime vs brief, reused vs new primitives, agent sessions and human minutes when supplied. Rank the top three gaps by impact, identify their earliest affected stage, and note one or two things to preserve in the fix.

## Gate C

Present the review and top gaps. Emmanuel reviews picture and sound in Remotion Studio and can leave notes by right-clicking the timeline. Ask for sign-off or notes, stop, and record the outcome in `STATUS.md`.

Read saved notes with `npm run studio:notes <video>`. Map each note to a concrete change and report which change addresses it. Route work to the earliest affected stage and observe its gate. Re-render and verify changes before closing an addressed note with `npm run studio:notes <video> --done <id>`. Keep the notes as review history.
