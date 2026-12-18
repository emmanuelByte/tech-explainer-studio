---
name: motion-design
description: Plans purposeful, frame-deterministic LayerFathom motion in Remotion. Use for timing, pacing, easing, camera, transitions, kinetic type, and impacts.
license: MIT
---

# Motion design

Work from the approved [storyboard](../studio-storyboard/SKILL.md) and the [catalog actions](../../studio/library/CATALOG.md#actions-timeline). Keep lesson motion expressible in `video.json` or approved shared library pieces. Use the production guide's deterministic render contract.

1. Map the moments: hero change, connective movement, reading hold and quiet. Draw the start, end and extreme pose for each important change. Stage the subject first and use a small offset for supporting elements. Stillness gives the next move weight.
2. Block motion against narration. Anchor cues to beats or aligned words so changes survive retiming. Use `enter` with a meaningful origin, `send` or `stream` for payload movement, `set` and `badge` for new state, and `camera` when the teaching focus changes. Check whether the desired motion is in the kit before specifying it.
3. Vary timing and spacing by role. Arrivals settle, exits clear the frame and payloads travel at a readable speed. Use [timing and easing](references/timing-easing.md) to reason about numeric curves, and [animation principles](references/principles.md) for spacing, overlap and weight. Established engine behavior supplies the default.
4. Use [transitions](references/transitions.md) for a change in scene relation, [kinetic type](references/kinetic-type.md) for names or numbers and [impact](references/impact.md) for contact. Align [sound](../sound-design/SKILL.md) to contact or a clear pause in speech.
5. Check the hero moments and holds on real timing, including midpoints and zoom extremes. Use [motion diagnostics](references/cheap-tells.md) for revisions.

A motion handoff gives an element, beat or word anchor, start and end pose, duration in frames or seconds, available action or approved reusable piece, and reason. For example, focus on the cache when the phrase “from memory” starts, then hold the frame long enough to read the returned value.
