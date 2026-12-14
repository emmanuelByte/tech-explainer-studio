# 01 Why your app keeps you signed in

- Reference topic: KodeKloud, Authentication (section 00:42–02:32).
- Format: 9:16, target 60 s.
- Stage: Gate C review (rebuilt on the studio kit, 2026-12-13).
- Updated: 2026-10-22 (Africa/Lagos).
- Current action: build the approved spec and prepare visual stills for review.

## Gate A: narration

- Status: approved 2026-10-22 — “approved”.
- Script: `videos/03-why-you-stay-signed-in/script.md` (moved from the deleted `lessons/` on 2026-12-14).
- Fact-check: primary OAuth standards and OWASP sources recorded in the script.
- Scenario: fictional Orbit app and Ada; session lookup compared with signed
  access tokens, then renewal and refresh-token reuse detection.

## Gate B: storyboard

- Status: approved 2026-10-22 — “approved”.
- Storyboard: `docs/videos/03-why-you-stay-signed-in/storyboard.md`.
- New primitives awaiting approval: `appScreen`, `servicePanel`,
  `credentialCard`, `kvTable`, `lifetimeBars`, semantic action timeline.
- Architectural constraint from the user: reusable capabilities and component
  contracts across diverse lessons; no mandatory phone or caching-specific layout.

## Primitives

| Primitive | New or reused | File |
| --- | --- | --- |
| appScreen | New | `src/domains/lesson-spec/stage.ts` |
| servicePanel | New | `src/domains/lesson-spec/stage.ts` |
| credentialCard | New | `src/domains/lesson-spec/stage.ts` |
| kvTable | New | `src/domains/lesson-spec/stage.ts` |
| lifetimeBars | New | `src/domains/lesson-spec/stage.ts` |
| semantic action timeline | New compiler capability | `src/domains/lesson-spec/stage.ts` |

## Build

- Video: `videos/03-why-you-stay-signed-in/video.json` (studio kit). The rows above and the old spec belong to the deleted lesson compiler; kept as history.
- Render: 9:16 visual stills rendered and inspected (`data/exports/stills/lesson_kodekloud-auth-9x16/`); awaiting human visual review at `/review/lesson_kodekloud-auth-9x16`.
- Preserve the repository's visual approval → narrated preview → final export
  gates. The skill's broad build/render stage does not bypass those approvals.

## Gate C: review

- Scorecard: not yet produced.
- Status: pending.

## Metrics

- Primitives reused / new: not assessed.
- Agent sessions: 1.
- Human minutes: not measured; ask at review.

## Open problems

- Duration is estimated; verify spoken pacing after visual approval permits TTS.
- Keep the approved session lookup and signed-token validation as distinct designs.
- Refresh replay revokes renewal capability; do not imply every existing access
  token is instantly revoked.

## Progress log

- 2026-10-22: pulled main, applied and pushed the skills patch as `79082d4`.
- Read studio-video and studio-script, required project/reference documentation,
  and reviewed sampled hero frames across the 30-second clip plus the seven
  reference overview images. Sampling establishes visual progression, not a full
  motion or audio review.
- Created the original script and fact-check. Stopped at Gate A per the skills.
- Script and status are local drafts; the requested patch push is complete.
- 2026-10-22: Gate A approved by the user (“approved”). Narration text frozen.
- Created the Gate B storyboard. It specifies a generic actor/action model so
  this video does not define the shape of later lessons; awaits user approval.
- 2026-10-22: Gate B approved by the user (“approved”). Built the generic stage
  actor/action library and a six-actor portrait demo; typecheck, lesson lint,
  and the lesson-spec tests pass. Inspected initial, transition, and failure
  state stills before authoring the Video 1 spec.
- 2026-10-22: Visual pass. Outro card text trimmed to 60 chars (on-screen only;
  narration untouched). Stage layout fixed: phone no longer overlaps the middle
  panel, title sits below the notch, portrait slots re-spaced. Added a `renewed`
  lifetime state so the panel no longer reads "closed" beside a new access token.
  Validate, build, typecheck and 122 lesson-spec tests pass. Lint: two
  long-narration warnings (access 47 words, renewal 66) remain; fixing them would
  mean splitting scenes, which needs a decision because the narration is frozen.
- 2026-10-22: Review note (renewal, 0:48): colours inconsistent, low contrast.
  Stage now uses one fixed palette (`STAGE_PALETTE` in `stage.ts`, hero tokens;
  separate dark/light variants), a unit test enforces >= 4.5:1 for every badge and
  label, panel borders follow state tone, and detail lines no longer repeat the
  badge label. Also removed the title card and added a tap-counter hook (frames 0-3 s).
- 2026-10-22: Applied the `color-theory` skill to the stage. Audit fixes: lifetime
  timer no longer uses the renewal violet (one job per colour); accent panel borders
  only for attention/danger states (60-30-10); neutral panel edge raised from 1.8:1
  to 3.5:1 (UI-component floor); glyph prefix (check, !, x) as a second channel beside
  hue; chips now stack above actors. Contrast tests cover text (4.5:1) and edges (3:1).
- 2026-10-22: Outro card removed at the user's request; the video ends on the final diagram state (3 scenes, 54 s placeholder timing).
- 2026-10-22: Hero opening. New generic actor option `spotlight: { until: <action id> }`: the actor opens large and centred, then glides into its slot when that action fires. Orbit uses it (until session-login). Validator checks the action id.
- 2026-10-22: Persistent title tag. New optional `titleTag: true` reuses the lesson title as a small tag for the whole lesson; position lives in frame.ts (portrait: gap above captions; landscape: top edge). KNOWN: 16:9 stage geometry clips the top of the phone (slots are not tuned for landscape); 9:16 is the reviewed format.
- 2026-10-22: Title tag moved to a true footer (below the captions, bottom edge) in both formats.
- 2026-10-22: Footer title tag is left-aligned (bottom-left), 90-unit margin matching the leftmost panels.
- 2026-10-22: Real app UI on the phone. App-screen states can declare `ui` (banner, field, button, avatar, row; appUi.ts), replacing the badge and detail lines. Orbit now shows a login screen (prompt counter #1-#3, focused password field), a signed-in profile, a profile request, and sign-in-again. Palette moved to palette.ts. Technique catalog not yet updated.
- 2026-10-22: Narrated preview had no sound: the in-app Player drew narration with a seek-only <audio> element that never played. Narration layers now use Remotion's <Audio> in the preview too (src/remotion/Composition.tsx). MP4 export path unchanged.

- 2026-12-13: Moved to the studio kit (the lesson-compiler build above is superseded).
  Video: `videos/03-why-you-stay-signed-in/video.json` (kit numbering; this docs folder
  keeps its 01 name). Approved narration verbatim in `say`; `speak` spells API as
  "A P I" per the script. Beat plan unchanged from the Gate B storyboard; its
  primitives mapped onto the library: appScreen -> `phone` sign-in screen (login,
  prompt, notice), servicePanel -> `panel`, credentialCard -> `tokenCard`,
  kvTable -> `kvTable`, lifetimeBars -> `lifetimeBar`; actions -> kit `set`/`send`/
  `badge`/`highlight`. New recipes: `replay-rejected`, `refresh-reuse-detected`.
  New icons: `attacker`, `auth-server`. No captions (standing decision).
  Narrated with Chatterbox (one take per sentence): 64.1 s, -16.5 LUFS, even pauses.
  Transcription check flagged two takes (clipped "renewal", slurred "rotates");
  both re-recorded and verified. Stills for every beat inspected on real timing.
  Render: `out/03-why-you-stay-signed-in.mp4`. Awaiting Gate C (picture + sound).
  Known: straight links only, so the attacker uses two positions; 64 s vs 60 s target.
- 2026-12-13: Ada pronunciation fixed ("Aada" via `speak` on every beat with her name;
  caching video's last line too). Emmanuel accepted the result as is ("I'll manage it").
  Remaining audio tweaks are his to make in review. Gate C sign-off still his to give.
