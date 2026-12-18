# Why Adding Database Indexes Can Slow Down Your Application

- Status: idea
- Added: 2026-12-18
- Topic: Databases / performance

## The idea
Indexes can reduce some read costs, but inserts, updates and deletes may need extra index maintenance and storage. The net effect depends on workload and index design.

## Hook
The team added indexes to make the database faster. Now writes are slower.

## Story / angle
A write updates the table and several relevant index structures. Compare the saved read work against the extra maintenance using a fictional workload.

## Visuals worth trying
Table pages, index trees, forked write arrows and read/write latency gauges.

## Transferable knowledge / agent handoff
Ask the agent to inspect query plans and read/write mix, benchmark representative operations, and remove demonstrably redundant indexes only after checking constraints and workload impact.

## Market differentiation
Research pending. Candidate angle: The team added indexes to make the database faster. Now writes are slower. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
