# Your AI Agent Passed Every Test. Your Product Still Breaks.

- Status: idea
- Added: 2026-12-18
- Topic: AI-assisted engineering / testing

## The idea
Tests can encode the same mistaken assumptions as the implementation, especially when one agent changes both. Independently specified business invariants and counterexamples provide a stronger correctness target.

## Hook
Every test is green. Yet the checkout sells the last item twice.

## Story / angle
A test suite checks individual checkout success but not the inventory invariant under concurrency. Show a counterexample and independent invariant with an adversarial test.

## Visuals worth trying
Green test dashboard versus inventory meter dropping below zero; timeline of concurrent checkouts.

## Transferable knowledge / agent handoff
Ask the agent to preserve independently stated invariants, add failures derived from the specification, and demonstrate that tests fail against a known-bad implementation before claiming a fix.

## Market differentiation
Research pending. Candidate angle: Every test is green. Yet the checkout sells the last item twice. Check current coverage and document the differentiated lesson before Gate A.

## Sources / inspiration
Original editorial brainstorm (2026-12-18). Topic-specific primary sources, factual validation and market research are pending; do not treat this idea as production-approved.
