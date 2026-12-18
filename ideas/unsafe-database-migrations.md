# The Database Migration That Works in Testing but Breaks Production

- Status: idea
- Added: 2026-12-18
- Topic: Deployment / databases

## The idea
A migration can be valid yet incompatible with an older application instance or lock a busy table. Expand/contract deployment can help with mixed-version compatibility; lock behavior and safe steps depend on the database and migration.

## Hook
The schema change passed every test. Half the live app instances immediately start failing.

## Story / angle
Deploy a new schema while old and new app versions coexist. Compare a destructive rename with an additive, compatibility-preserving transition and a later cleanup after verification.

## Visuals worth trying
Rolling deployment lanes, old/new app versions, schema before/after, compatibility checks.

## Transferable knowledge / agent handoff
Ask the agent to define a mixed-version compatibility matrix, assess lock and data-backfill behavior for the target database, plan rollback and stage the destructive step only when safe.

## Market differentiation
Research pending. Candidate angle: The schema change passed every test. Half the live app instances immediately start failing. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
