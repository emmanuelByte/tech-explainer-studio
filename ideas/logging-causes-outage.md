# When Logging Becomes the Cause of an Outage

- Status: idea
- Added: 2026-12-18
- Topic: Observability / reliability

## The idea
Unbounded or synchronous logging can put pressure on disk, memory, CPU or a network sink. Observability should have resource budgets, backpressure and an explicit loss/durability policy.

## Hook
The errors are being logged perfectly. The logging system is making the outage worse.

## Story / angle
Start with a fault producing many log messages. A bounded resource fills; requests slow or fail. Show rate limiting, bounded buffering and an appropriate handling policy.

## Visuals worth trying
Error counter, log stream, disk fill meter, request latency and buffered overflow policy.

## Transferable knowledge / agent handoff
Ask the agent to measure logging cost, bound buffers, protect critical audit records according to requirements, redact secrets, and simulate a slow or failed log sink.

## Market differentiation
Research pending. Candidate angle: The errors are being logged perfectly. The logging system is making the outage worse. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
