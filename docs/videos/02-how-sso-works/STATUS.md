# 02 How single sign-on works

- Video folder: `videos/02-how-sso-works/` (script.md; video.json once built).
- Format: 9:16, ~95 s, no captions.
- Stage: **Gate C (v2)**: rebuilt after Emmanuel's notes (more motion, camera, sound; shorter list), rendered `out/02-how-sso-works.mp4` (97.9 s + outro); waiting for his review. See [ADR 0001](../../adr/0001-motion-camera-sound.md).
- Updated: 2026-12-14.

## Gate A: narration

- Status: approved 2026-12-13 by Emmanuel, word for word. Script: `videos/02-how-sso-works/script.md`.
- Change approved 2026-12-14 ("Yes, go ahead and shoot this new one"): the two list beats
  `apps` + `more` become one beat, "Ten apps to clean up. Slack. Zoom. Salesforce… and seven more."
  (the `video.json` beats are the source of truth for the wording).

## Gate B: storyboard

- Storyboard: `docs/videos/02-how-sso-works/storyboard.md`.
- Status: approved 2026-12-13 by Emmanuel ("approved, use official logos where allowed").
- Logos: official files from each company's brand page where its guidelines allow nominative use, unaltered, source recorded in `studio/library/icons/SOURCES.md`; name-only tile otherwise.

## Library

| Piece | New or reused |
| --- | --- |
| panel, tokenCard, lifetimeBar, phone, bigNumber, card, send/badge/write | reused |
| appTile, frontDoor, personCard, calendar, stickyNote, pill, phone `code` screen, `targets`/`links` + `stagger`, `"beat/word"` cues (word times stored by narrate), `fx` rewind/flash, recipe `sso-sign-in`, icons key/coffee/laptop/file | new, built 2026-12-13 |
| official logos: Figma, Google, Jira, Notion, Zoom (Simple Icons); name-only tiles: Slack, Salesforce, Workday, DocuSign, AWS (not published there, so not allowed) | new |

## Progress log

- 2026-12-13: Storyboard written; stopped at Gate B.
- 2026-12-13: Gate B approved with official logos where allowed.
- 2026-12-13: Library pieces built (engine tests added); `videos/02-how-sso-works/video.json` written (23 beats, 162 actions); draft stills checked, layout fixed (phone size, tile spacing, counter size, close text).
- 2026-12-13: Narrated (23 takes, all words aligned; word cues on real timing), stills checked, link reveal moved to "identity provider". Rendered 99.7 s, 1080x1920, -16.6 LUFS. Listen for: "IT" (I T), "DocuSign", "AWS" (transcription unclear on these).
- 2026-12-14: Gate C notes from Emmanuel: "too dull", "no action", "too computerized or robotic"; the cold open
  list of all ten apps is boring. Plan approved: stage camera, fly-ins, shakes, generated sound effects, varied
  pauses, livelier voice (exaggeration 0.7, cfg 0.4), list shortened to three names. Recorded in ADR 0001.
- 2026-12-14: v2 built: engine `camera`, `shake`, `sfx`, `enter.from`; 12 generated sounds; `video.json`
  regenerated (22 beats, 291 actions), grid and counter lifted out of the bottom UI band; re-narrated.
- 2026-12-14: v2 rendered (97.9 s incl. 3.5 s outro, -16.3 LUFS, peak -3.0 dBFS). Transcription clean; the `tedious` take was re-rolled 5 times (the livelier voice garbled it once). Framing fixes after a contact sheet: phone close-up below the heading, counter off the right edge, camera added to the Monday beats.
