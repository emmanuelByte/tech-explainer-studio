# 04 The Bug That Only Happens at 9 AM

- Idea source: `ideas/nine-am-cache-expiration.md`
- Format: 9:16, ~75–80 s, no burned-in captions.
- Stage: **review** (narrated and rendered `out/04-nine-am-cache-expiration.mp4`, awaiting Gate C review).

## Gate A: narration
- Status: approved 2026-12-18 by Emmanuel ("yes go ahead, this is the priority for now, go ahead").
- Script: `videos/04-nine-am-cache-expiration/script.md` (14 beats, 177 words, verbatim).

## Gate B: storyboard
- Status: approved 2026-12-18 by Emmanuel ("approved, now go ahead and cook")
- Storyboard: `docs/videos/04-nine-am-cache-expiration/storyboard.md`
- New primitives approved: `clock`, `curveChart`

## Primitives
| Primitive | New or reused | File |
| --- | --- | --- |
| `clock` | New | `studio/library/components/identity.tsx` |
| `curveChart` | New | `studio/library/components/readouts.tsx` |
| `phone`, `server`, `cache`, `database`, `meter`, `bigNumber`, `kvTable`, `card`, `pill`, `fx`, `camera`, `shake`, `sfx`, `send`, `stream`, `badge` | Reused | `studio/library/` |

## Build
- Video: `videos/04-nine-am-cache-expiration/video.json`
- Render: `out/04-nine-am-cache-expiration.mp4` (not committed)

## Gate C: review
- Scorecard: `docs/videos/04-nine-am-cache-expiration/review.md`
- Status: pending

## Metrics
- Primitives reused / new: 16 / 2
- Agent sessions: 1
- Human minutes (ask the user): TBD

## Open problems
- Transcription (`studio:hear`) is clean across all 14 beats (`"countdown"` transcribed phonetically as `"COUNTON"`, `"Redis"` as `"RETIS"`, `"Orbit"` as `"ORFIT"`, `"cache"` as `"CASH"`—no clipped or garbled takes). Listen in Remotion Studio to confirm naturalness.
