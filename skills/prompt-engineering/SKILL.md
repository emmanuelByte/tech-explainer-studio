---
name: prompt-engineering
description: Writes and tests reusable instructions and evaluation rubrics for LayerFathom agents. Use when an agent repeats failed attempts, ignores constraints, invents facts or returns the wrong artifact.
license: MIT
---

# Prompt engineering

Base the prompt on [AGENTS.md](../../AGENTS.md), the [shared routes](../README.md) and current project evidence. Include the goal and audience, relevant artifact paths, current production stage and approvals, allowed actions, output format and success criteria. Quote a rule from its owner or link to it. Put critical instructions early and label instructions, data and examples distinctly.

1. Give one to three varied examples and explain the quality they demonstrate. Prefer a concrete replacement for a known bad pattern, such as “open with Ada's counter climbing” for a generic definition. Preserve technical caveats and mark missing evidence.
2. Define checks a reviewer can verify. For a storyboard, check that the wording comes from the approved script, every beat changes a visible state and each new primitive has a library disposition. Test on several inputs including an edge case, such as an unclear gate or unsupported effect.
3. Use [failure modes](references/failure-modes.md) to diagnose failures, change one instruction and rerun. Provide the prompt, cases, observed results and any gaps. Version durable prompts alongside their owner.
4. For an evaluation rubric, require evidence from the artifact beside each score and one concrete fix. Compare variants blind when judging taste and send gate decisions to Emmanuel.

For specialized media prompts use [visual-prompting](../visual-prompting/SKILL.md) or [voice-direction](../voice-direction/SKILL.md) where appropriate.
