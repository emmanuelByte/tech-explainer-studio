---
name: studio-video
description: Conducts one LayerFathom explainer at a time. Use to start, continue, benchmark, or check a video, capture director notes, and maintain series consistency through the existing production gates.
---

# Studio video

Read the [production guide](../../docs/PRODUCTION-GUIDE.md), [AGENTS.md](../../AGENTS.md), [studio kit](../../studio/README.md), and [library catalog](../../studio/library/CATALOG.md). For visual work scrub the [approved caching hero](../../docs/hero-reference/caching-hero.mp4) or open it with `npm run hero:studio`. Use the [technique catalog](../../docs/visual-references/TECHNIQUES.md) and [visual benchmark](../../docs/visual-references/BENCHMARK.md) across all seven references.

## Find the current video

- Read the relevant `docs/videos/<nn>-<slug>/STATUS.md` and compare its approvals and open notes with the production guide and actual artifacts. Follow the user's named video within the one-video rule. Otherwise resume the active video using those records. Resolve a material conflict in recorded status before advancing a gate.
- For a new topic, use the [editorial guide](../../docs/EDITORIAL-GUIDE.md) and its [idea template](../../ideas/README.md). [Ideation](../creative-ideation/SKILL.md), [research](../content-research/SKILL.md) and a [package test](../packaging/SKILL.md) help shortlist. Emmanuel chooses which candidate enters production. For requested benchmark work, consult the [benchmark queue](references/benchmark-queue.md) after sign-off on the active video.
- Name the video and stage before work. Use the [status template](references/status-template.md) for a new video. Capture the premise, viewer payoff, runtime, format, platforms, reference section if any, and consequential assumptions in the existing brief or status.

## Conduct the stages

Use the production guide's exact build sequence. This table routes each handoff.

| Stage | Owner and handoff |
| --- | --- |
| Script | [studio-script](../studio-script/SKILL.md). Gate A freezes the approved narration word for word. |
| Storyboard | [studio-storyboard](../studio-storyboard/SKILL.md). Gate B approves the beat plan and any new library pieces. |
| Library | [studio-primitive](../studio-primitive/SKILL.md). Sync and verify the approved reusable pieces. |
| Build and render | [Production guide, stage 4](../../docs/PRODUCTION-GUIDE.md#stage-4-step-by-step). Build the spec, validate, inspect draft stills, record local narration, inspect retimed stills, render. |
| Review | [studio-review](../studio-review/SKILL.md). At Gate C Emmanuel reviews picture and sound in Remotion Studio, then signs off or leaves notes. |

At each gate, show the artifact, ask one clear approval question and stop. Record the date and decision in `STATUS.md`, including Emmanuel's words when short. Resume after explicit approval. Route revisions to the earliest affected stage. Changes to narration require Gate A again. Start the next video after current sign-off and user direction. Publishing requires explicit authorization.

## Maintain continuity

Update status after each stage with outputs, reused and new primitives, validated evidence and open problems. Flag material changes in runtime, aspect, platform or premise in the handoff. If a workflow or model setting matters to reproduction, log the actual value from the app or run output, or mark it as unavailable.

For director feedback and proposed house-style changes, use [series consistency](references/series-consistency.md). When Emmanuel asks for commits, use one per stage prefixed with the video slug, following [AGENTS.md](../../AGENTS.md).
