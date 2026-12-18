---
name: studio-script
description: Drafts and fact-checks LayerFathom narration and prepares Gate A. Use for a script, a draft rewrite, a beat table, or a check of what a teaching claim assumes.
---

# Studio script

Read the [narration guide](../../docs/NARRATION_GUIDE.md) for the story shape, mute test and beat-table conventions. Start after Emmanuel selects the topic. If wording is already approved, carry it forward verbatim. Flag any discovered technical error and propose a correction for fresh Gate A approval.

1. Set the target runtime, central mechanism, fictional scenario, payoff and transferable decision or verification test. Use [story-craft](../story-craft/SKILL.md) for causal beats and [hook-craft](../hook-craft/SKILL.md) for a cold open that matches the promise. Write from verified mechanisms when starting from a reference.
2. Draft spoken lines, then trim repeated ideas and setup before cutting the key turn or caveat. Budget about 2.5–3 spoken words per second, allowing time for pauses and visual-only holds. Estimate a beat from its word count, then read aloud and time the full draft. Speech determines final render timing after recording.
3. Split into short phrases with one visual change per beat. Mark one verbatim `{keyword}` as a visual cue. Put proof on screen and let the voice supply context, stakes or the causal link. Keep delivery notes and pronunciation hints outside the approved text. [Human writing](../human-writing/SKILL.md) covers the voice pass. [Pacing diagnostics](references/pacing.md) help when the middle stalls.
4. Fact-check every material claim before showing the draft. Record the claim, verdict (correct, fair simplification, or needs evidence), primary source or reproducible evidence, and assumptions such as version, guarantees, timeout behavior or what a number measures. Mark illustrative numbers and keep them consistent. Resolve unsupported claims, especially implied guarantees. Close with the decision or verification test the viewer can use or hand to an agent.

## Output and Gate A

Use `videos/<nn>-<slug>/script.md` for the target runtime, takeaway, beat table, fact check, numbers and pronunciation notes. Keep cues that will help the storyboard in the picture column.

| # | Phrase (with keyword) | Approx. time | What we see |
| --- | --- | --- | --- |
| 1 | Your profile page takes {900 milliseconds}. | 0–3 s | The loading counter climbs to 900 ms. |

Show the narration and the fact-check summary. Ask whether Emmanuel approves the words verbatim or wants changes, then stop and record the decision in `STATUS.md`. In the spec, `say` holds the approved words and [voice-direction](../voice-direction/SKILL.md) handles pronunciation through `speak`.
