# How Retrying a Failed Request Can Crash an Entire System

- Status: idea
- Added: 2026-12-18
- Topic: Reliability / distributed systems

## The idea
Retries can amplify load during partial failures, especially across multiple service layers. A bounded retry budget, exponential backoff with jitter, timeouts and overload protection can limit amplification.

## Hook
One dependency is struggling. Every service tries harder. The whole system goes offline.

## Story / angle
Illustrate three layers independently retrying a request, then compare bounded end-to-end retry behavior and backoff. Use a clearly defined illustrative fan-out, not a universal multiplier.

## Visuals worth trying
Service lanes, cascading arrows, request counters and pressure curves.

## Transferable knowledge / agent handoff
Ask the agent to identify every retry layer, cap attempts within a deadline, use jitter, and only retry operations when safe. Test dependency degradation rather than success only.

## Market differentiation
Research pending. Candidate angle: One dependency is struggling. Every service tries harder. The whole system goes offline. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
