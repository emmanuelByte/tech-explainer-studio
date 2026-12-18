# Why Two Users Can See Different Truths in the Same App

- Status: idea
- Added: 2026-12-18
- Topic: Caching / consistency

## The idea
A cached response may lag an authoritative write, and invalidation can race with concurrent reads. The acceptable strategy depends on freshness requirements and data ownership.

## Hook
One customer sees an item in stock. Another sees it sold out at the same time.

## Story / angle
Show a write to the authoritative store, one stale cache entry, and two reads. Contrast an explicit freshness guarantee or invalidation design; keep it distinct from the existing basic cache-hit/miss video.

## Visuals worth trying
Two client panels with different values, database source of truth, cache age and invalidation race.

## Transferable knowledge / agent handoff
Ask the agent to define freshness guarantees for each read path, test write/read races and choose cache policy based on acceptable staleness.

## Market differentiation
Research pending. Candidate angle: One customer sees an item in stock. Another sees it sold out at the same time. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
