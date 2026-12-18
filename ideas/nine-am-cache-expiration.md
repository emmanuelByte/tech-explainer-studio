# The Bug That Only Happens at 9 AM

- Status: idea
- Added: 2026-12-18
- Topic: Caching / reliability

## The idea
If many popular cache entries expire together, simultaneous misses can create a brief load spike. Expiration jitter and request coalescing may reduce synchronized refresh load, with consistency trade-offs.

## Hook
Every morning at 9 AM the service falls over, and a minute later it looks fine.

## Story / angle
Visualize entries sharing one expiry, requests hitting the database together, then a version using spread-out expiry and one refresh per key where appropriate.

## Visuals worth trying
Clock, expiring cache tiles, database pressure gauge, two traffic traces.

## Transferable knowledge / agent handoff
Ask the agent to reproduce synchronized expiry, consider jitter, request coalescing and refresh policy, and verify stale-data tolerance and dependency load.

## Market differentiation
Research pending. Candidate angle: Every morning at 9 AM the service falls over, and a minute later it looks fine. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
