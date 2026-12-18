# Why Deleted Data Can Come Back From the Dead

- Status: picked ([Episode 05](../videos/05-why-did-my-deleted-note-come-back/script.md), narration approved 18 December 2026)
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

18 December 2026. Searched YouTube and Shorts for offline sync tombstones, deleted records coming back, zombie data and Cassandra deletes. [How Cassandra Deletes Data](https://www.youtube.com/watch?v=lReTEcnzl7Y) covers database deletion. Shorts results were inconclusive. Our angle is a two-note guessing game followed by a day-31 regression test. No exclusivity claim.

## Sources / inspiration

[Couchbase tombstones](https://docs.couchbase.com/sync-gateway/current/managing-tombstones.html) and [Cassandra zombies](https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/tombstones.html). See the script for the fictional merge rule, assumptions and replay.
