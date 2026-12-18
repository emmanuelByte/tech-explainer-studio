# Video ideas

Inspiration for future videos: topics, angles, hooks, a reference that sparked it.
No narration or script yet. Apply the [LayerFathom editorial guide](../docs/EDITORIAL-GUIDE.md) when proposing, evaluating and shortlisting concepts. When an idea is picked, it becomes a video
(`videos/<nn>-<slug>/`, starting at the script, Gate A) and its file here is deleted
or marked `picked`.

One Markdown file per idea, named `<slug>.md` (for example `dns-resolution.md`).
Copy this template; every field is optional except the title.

```markdown
# <working title>

- Status: idea | shortlisted | picked (videos/<nn>-<slug>) | dropped
- Added: <date>
- Topic: <area, e.g. networking, databases, security>

## The idea
<one or two sentences: what the viewer will understand>

## Hook
<the opening moment or question that makes someone stop scrolling>

## Story / angle
<characters, a real-world situation, the twist>

## Visuals worth trying
<what would be fun to animate>

## Transferable knowledge / agent handoff
<decision, agent instruction or verification test the viewer can apply>

## Market differentiation
<current-search evidence and distinctive angle; mark pending until researched>

## Sources / inspiration
<primary links, reproducible evidence, references, notes; mark pending until verified>
```

## Current idea shortlist and backlog (2026-12-18)

These are candidates; market saturation and topic-specific sourcing still need verification. Episode 05 is in script review. The expired-lock idea remains shortlisted.

| Idea | Status |
| --- | --- |
| [Why Deleted Data Can Come Back From the Dead](deleted-data-comes-back.md) | picked for 05 |
| [When Two Servers Both Think They're in Charge](expired-lock-two-owners.md) | shortlisted |
| [Your AI Agent Passed Every Test. Your Product Still Breaks.](agent-tests-pass-product-breaks.md) | idea |
| [Why a Failed Payment May Actually Be Successful](payment-timeout-duplicate-charge.md) | idea |
| [Why Making an API Faster Can Make the System Slower](fast-api-slower-system.md) | idea |
| [Your Queue Is Empty, but Your System Is Overloaded](empty-queue-busy-system.md) | idea |
| [The Bug That Only Happens at 9 AM](nine-am-cache-expiration.md) | idea |
| [How Retrying a Failed Request Can Crash an Entire System](retry-storm.md) | idea |
| [Why Adding Database Indexes Can Slow Down Your Application](indexes-write-amplification.md) | idea |
| [Why 99.9% Uptime Can Still Hide a Major Outage](uptime-hides-outage.md) | idea |
| [How a Backup Can Restore Data That Users Deleted](backup-restores-deleted-data.md) | idea |
| [When Logging Becomes the Cause of an Outage](logging-causes-outage.md) | idea |
| [You Added Idempotency Keys. Why Are There Still Duplicate Charges?](idempotency-key-wrong.md) | idea |
| [When Your AI Agent Invents an API That Doesn't Exist](agent-invents-api.md) | idea |
| [Why Two Users Can See Different Truths in the Same App](stale-cache-different-truths.md) | idea |
| [The Database Migration That Works in Testing but Breaks Production](unsafe-database-migrations.md) | idea |
