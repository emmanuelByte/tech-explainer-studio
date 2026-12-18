---
name: studio-storyboard
description: Turns approved LayerFathom narration into a beat-by-beat visual plan and reusable library list for Gate B. Use for the stage layout, camera, visual proof, and shot planning.
---

# Studio storyboard

Start with the Gate A approved script, the [approved hero](../../docs/hero-reference/README.md), the [seven-reference technique catalog](../../docs/visual-references/TECHNIQUES.md), and the [studio library catalog](../../studio/library/CATALOG.md). Credit the technique used per beat and apply it to LayerFathom's own fictional app and cast.

1. Sketch the portrait stage with persistent positions for the app, services, data and readouts. Keep key elements clear of the bottom quarter and right-side controls. Check labels at phone size (at least 22 px in the 1080 px frame). Reserve cards for exceptional moments, at most 20% of the runtime. Use short handwritten headings for sections as needed.
2. Give each beat one visible before → after change and an intent: orient, show, prove, contrast, reveal, react, let the viewer read, or pay off a motif. Put real technical evidence in the picture. A miss badge, the empty key row, and the database request show more than a generic warning icon. The first frame should establish the hook on mute.
3. Preserve cause before effect. Show an initiating tap, the travelling request, the change at the destination, then the UI consequence. Bring groups on stage when the viewer needs them. Reuse a meaningful object or visual motif when its state has changed, such as the same cache row returning with a stale value.
4. Plan motion, camera and sound around the change. Aim for a visible change in the first two seconds and at least every 3–4 s. Leave a deliberate hold for a tight reveal or a hero number that needs reading. Use the [shot grammar](references/shot-grammar.md), [motion-design](../motion-design/SKILL.md) and [sound-design](../sound-design/SKILL.md) for options supported by the kit. Use [art direction](../art-direction/SKILL.md) when a beat needs a clearer device or composition.
5. Read only the changes and intent. The mute pass should make the problem, mechanism and result apparent. Check continuity, legibility, original visual choices and whether each proposed library piece is necessary.

## Output and Gate B

Write `docs/videos/<nn>-<slug>/storyboard.md` with a stage sketch and the beat table. Follow it with the new library pieces, their teaching job, props or states, reuse potential, and any capability gaps with the smallest workable extension.

| Beat ID | Phrase | Before → after | Intent | Camera | Sound | Technique source | Library piece | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hook | Your profile page takes {900 milliseconds}. | Loading holds while counter climbs. | Show the delay | Push toward phone | Sparse ticks | Caching hero | phone, bigNumber | exists |

Show the sketch, beat table and new-primitive list. Ask Emmanuel to approve the plan and those pieces, then stop and record the decision in `STATUS.md`.
