# ADR 0002: Review notes live in Remotion Studio's timeline

- Status: accepted, 2026-12-14 (Emmanuel: remove /watch; "when I right click on the
  timeline, I can add a note", then a button to save the notes).
- Supersedes: the `/watch` review page (deleted).

## Context

Emmanuel reviewed in two places: Remotion Studio to watch and render, and a separate
`/watch` page (Vite, port 3005) to pin timestamped notes. He wants one place: right-click
Studio's timeline at a moment, type a note, save all notes, and the agent picks them up
with their exact time.

Remotion Studio (4.0.463) has no extension API for its timeline or context menus. It
does have `writeStaticFile` (save a file into the public folder, here `videos/`) and
`seek`, and compositions run in the same page as the Studio UI.

## Decision

- A notes layer (`studio/review/StudioNotes.tsx`) is mounted by the video composition,
  only in the Studio (never in renders). It listens for right-clicks on the page; on
  the timeline it maps the mouse x to a frame with Studio's own maths, seeks there and
  opens a note box. A Notes panel lists notes (jump, done, delete) and **Save notes**
  writes `videos/<video>/notes.json` via `writeStaticFile`. The format is unchanged,
  so `npm run studio:notes` works as before.
- Everything that depends on Studio internals (two class names, the timeline padding,
  the x-to-frame maths) is isolated in `studio/review/studioTimeline.ts`.
- Prepared for breakage:
  - **Detect:** `studioTimeline.test.ts` checks the installed `@remotion/studio` version
    and that its code still has those class names and padding; it fails locally and in
    CI on any upgrade until someone re-verifies. The panel also warns at runtime when
    it cannot find the timeline.
  - **Degrade:** **+ Note** and **⌥N** add a note at the playhead without any internals,
    so reviews never stop.
  - **Repair:** a 15-minute runbook in `studio/README.md` ("If right-click notes stop
    working").
  - **Upgrade on purpose:** all Remotion packages are pinned to one exact version,
    `@remotion/studio` now as a direct dependency.
- The ~70 sound-effect sequences are hidden from Studio's timeline so the per-beat
  voice tracks stay visible for review.

## Consequences

- One tool for review and render; no dev server needed for notes.
- Every Remotion upgrade costs a short re-verification (the test forces it).
- The render-queue panel shares the timeline's class names; the code only treats the
  panel that contains the tracks as the timeline.
