# Why Deleted Data Can Come Back From the Dead

- Status: shortlisted
- Added: 2026-12-18
- Topic: Distributed data / synchronization

## The idea
In a replicated or offline-sync system, physically removing a record can erase the evidence that it was deleted; stale copies can reintroduce it if reconciliation allows old writes. A versioned tombstone preserves that deletion until it is safe to collect.

## Hook
You deleted a note on your phone. It suddenly reappears after your laptop reconnects.

## Story / angle
Show a phone deleting a note while a laptop is offline. Reconnect and reconcile a naive merge, then replay with a versioned deletion marker and a defined expiry/compaction policy.

## Visuals worth trying
Two device replicas, a crossed-out record, versions, reconnect arrows, before/after merge.

## Transferable knowledge / agent handoff
Ask the agent to model deletion as a versioned state change, define conflict resolution, and prove stale replicas cannot resurrect a deleted record. Tombstone retention must match the sync/replication guarantees.

## Market differentiation
Research pending. Candidate angle: You deleted a note on your phone. It suddenly reappears after your laptop reconnects. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
