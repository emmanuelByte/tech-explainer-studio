# Why Making an API Faster Can Make the System Slower

- Status: idea
- Added: 2026-12-18
- Topic: Performance / system design

## The idea
Speeding an upstream producer can overload a downstream dependency if admission control and capacity do not match, increasing queues, latency and failures despite improved upstream processing time.

## Hook
Your API got twice as fast. Why are customers waiting longer?

## Story / angle
Make a fictional API accept requests faster while a fixed-rate database remains the bottleneck. Queues grow until backpressure or concurrency limits bound the load.

## Visuals worth trying
Flow-rate gauges, queue depth, latency graph and bottleneck meter; compare bounded and unbounded runs.

## Transferable knowledge / agent handoff
Ask the agent to measure end-to-end latency, dependency saturation and queue depth, then test bounded concurrency or admission control under realistic load.

## Market differentiation
Research pending. Candidate angle: Your API got twice as fast. Why are customers waiting longer? Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
