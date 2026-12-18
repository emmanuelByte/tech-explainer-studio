# You Added Idempotency Keys. Why Are There Still Duplicate Charges?

- Status: idea
- Added: 2026-12-18
- Topic: API correctness / payments

## The idea
An idempotency key alone is not enough: key scope, payload identity, atomic result recording, concurrency and retention determine the actual guarantee. Reusing a different key or losing the record may bypass deduplication.

## Hook
Two requests have an idempotency header, yet the account is charged twice.

## Story / angle
Compare a naive check-then-write deduplication store with an atomic reservation/result path, and show why a key for a logical operation must survive transport retries.

## Visuals worth trying
Two concurrent requests, key registry, race window and durable outcome record.

## Transferable knowledge / agent handoff
Ask the agent to specify key scope and payload binding, atomic concurrent handling, retention, conflict semantics and error recovery; test same-key concurrent requests and different payloads.

## Market differentiation
Research pending. Candidate angle: Two requests have an idempotency header, yet the account is charged twice. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
