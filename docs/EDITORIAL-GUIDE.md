# LayerFathom editorial guide

**Effective:** 2026-12-18. Content-selection policy for the LayerFathom channel, not the engineering agent-log system. Ideas can come from independent research or engineering experience; logs are optional, not a prerequisite.

## Editorial promise

Teach engineering judgment and transferable technical knowledge for the AI-assisted software era. The viewer should understand a real mechanism, know when it matters, and be able to apply the insight personally or communicate it clearly to an AI agent. The audience is not restricted to people writing code themselves. Backend engineering and system design are core areas; other IT topics qualify when they meet the same standard.

We are not another coding-tutorial channel. Do not make line-by-line implementation lessons, generic "what is X" definitions, tool walkthroughs or framework tutorials the default. Code is welcome only where it clarifies an important mechanism, not as the primary thing to memorize.

## Selection filter (all five must pass)

1. **Distinctive:** choose an underexplored angle, counterintuitive behavior, hidden failure mode or overlooked trade-off. Familiar building blocks are acceptable only with a meaningful new angle.
2. **Useful:** solve or help recognize a real technical problem; the viewer should know why they should care. Avoid trivia, novelty without utility, sensationalism and generic advice.
3. **Judgment-building:** explain cause and effect, the relevant conditions, consequences, alternatives or trade-offs. Teach when a solution applies and when it does not.
4. **Transferable:** produce a durable mental model, engineering invariant, decision criterion or practical question that survives specific tools and can be communicated to an agent. Include how the viewer can verify the agent's work rather than blindly accepting it.
5. **Visual:** the mechanism should be demonstrable with a concrete, moving visual story: a meaningful state change, contrasting outcomes or a real cause-and-effect sequence, not an animated glossary.

## Research before promoting an idea to production

- Search current YouTube videos (including Shorts) and relevant explainer content using the core concept and several hook/title variants. Examine actual competing angles, not just exact-title matches.
- Record search date, terms, representative existing coverage and our differentiated angle in the idea file. Treat lack of search results as a limited signal, never proof nobody has covered the topic. Do not make claims about saturation or originality without evidence.
- Verify the mechanism against reliable primary sources (official docs, specifications, research, reproducible demonstrations); record links and important qualifications. Do not claim a guarantee that assumes unstated system behavior. Use invented examples with consistent numbers rather than confidential client or project details.
- Compare with `ideas/`, existing videos and scripts in `docs/backlog/` to avoid repeating a previous topic with no additional value. If an idea overlaps, articulate the new lesson or merge/drop it.
- If research reveals a weak angle, reframe or drop it. An idea in the backlog is a candidate, not a researched market-gap claim.

## What an idea must capture

Follow the [ideas template](../ideas/README.md): working title, status, date, topic, explanation, hook, story/angle, visual concept and sources/inspiration. Also include:

- **Transferable knowledge / agent handoff:** exactly what decision, instruction or test the viewer can carry into another system or give an agent.
- **Market differentiation:** what existing explanations usually miss and what the current search actually supports (mark pending until researched).
- **Technical verification:** primary sources or demonstrable evidence and relevant constraints (mark pending until verified).

A strong candidate answers: What surprising thing happens? Why? What can the viewer do differently? What visual proves the point?

## Workflow

1. Add independent candidates in `ideas/<slug>.md` (one per idea, no script).
2. Evaluate the five criteria; research and fact-check. Shortlist strong candidates and note why.
3. Emmanuel chooses which candidate enters production. A shortlist does not authorize a script, automatic publishing, or a new video.
4. Follow the existing [production guide](PRODUCTION-GUIDE.md), especially Gate A (approved narration), B and C. Existing one-video-at-a-time rule and active production remain unchanged.

Success means the viewer leaves with useful engineering knowledge they can recognize, use, explain and validate, even if they never type the implementation themselves.
