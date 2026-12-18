# 04 The Bug That Only Happens at 9 AM

Target: 9:16, ~75 s (approx. 177 words), LayerFathom Episode 04 (original script).
Status: **Gate A approved** by Emmanuel (2026-12-18). Narration is verbatim.
Cast: Orbit and Daniel; real parts: phone, app server, Redis, PostgreSQL.
Hero numbers: `200` → `20,000` queries/s (DB), `24 h` → `23–25 h` TTL jitter.

## Narration

| # | Beat id | Narration | ~s | What we see |
| --- | --- | --- | --- | --- |
| 1 | nine | Every morning at nine, Orbit freezes. | 3 | 09:00 TODAY clock. Daniel taps a profile on Orbit; spinner stalls. |
| 2 | recovery | By nine oh one, it’s working again. Nobody touched a thing. | 4 | 09:01 TODAY clock. Same profile opens; yesterday’s matching spike behind today’s. |
| 3 | spike | Orbit’s getting no extra traffic. But its database goes from two hundred queries a second to twenty thousand. | 7 | Incoming requests stay level; PostgreSQL surges 200 → 20,000 queries/s (marked illustrative). |
| 4 | rewind | Rewind to nine yesterday morning. A job copied a million profiles into Redis, Orbit’s cache. | 6 | Clock rolls back to 09:00 YESTERDAY. Batch fills Redis; follow `profile:42`. |
| 5 | countdown | Each copy got the same countdown. Twenty-four hours. | 3 | Matching 24h timer rings on keys. Daniel’s request returns from Redis with a teal HIT. |
| 6 | expire | This morning, those timers ran out seconds apart. | 3 | Jump to TODAY. Timer rings drain together and cached copies fade out. |
| 7 | miss | Daniel taps a profile. Redis has no copy, so Orbit asks the database. | 5 | Trace Daniel’s blue request through App server to Redis (MISS), then to PostgreSQL. |
| 8 | stampede | Now multiply that by thousands of requests. That’s a cache stampede. | 5 | Pull back to a flood of requests; DB meter hits red; Daniel’s phone times out. |
| 9 | refill | As answers come back, Orbit refills the cache. Daniel’s page loads again. | 5 | Answers return through App server to Redis; Daniel retries at 09:01 and gets a HIT. |
| 10 | alarm | But every refill starts another twenty-four-hour timer. Orbit just set tomorrow’s alarm. | 5 | Hold on refilled rings; deadlines cluster around 09:00 TOMORROW. |
| 11 | jitter | The fix? Give each copy a random lifetime between twenty-three and twenty-five hours. | 5 | Replay batch with staggered rings; label `TTL jitter`; flag longest copy `25 h`. |
| 12 | spread | Some copies can stay an hour longer, but now they expire over two hours. | 6 | Fan deadlines 08:00–10:00; show one older copy, lower wider curve, Daniel’s HIT at 09:00. |
| 13 | coalesce | And if everyone asks for the same expired profile? Orbit sends one query and shares the answer. | 8 | Isolate `profile:42`; `Request coalescing` at App server; one DB query, shared result, Daniel’s profile loads. |
| 14 | handoff | Next time a bug keeps a schedule, ask your agent, “Which keys were written together with the same lifetime?” | 10 | Match clock to batch write; highlight shared expiry line inside the loop. |
| 15 | close | Like and follow for more. | 2 | Hold closing frame into LayerFathom outro card. |

## Fact-check

| Claim | Verdict | Source / note |
| --- | --- | --- |
| Synchronized batch TTLs cause a database query spike when read after expiry | Correct | Expiry itself issues no queries; simultaneous reads of expired keys cause the miss burst. |
| 200 → 20,000 queries/s, 1M profiles, 1-minute outage, flat incoming traffic | Simplified / illustrative | Consistent fictional incident figures; marked illustrative on screen. |
| Identical-TTL refills can schedule a recurring spike the next day | Correct | Next wave may be slightly wider/smaller ([Upstash TTL jitter](https://upstash.com/kb/redis-ttl-jitter)). |
| Randomizing TTL between 23 h and 25 h spreads expiry over 2 hours (trading up to +1 h staleness) | Correct | 1M refills over 7,200 s + 200 baseline ≈ 339 q/s average; no peak bound implied ([Upstash stampede guide](https://upstash.com/kb/thundering-herd-problem-cache-stampede)). |
| Request coalescing sends one DB query for overlapping misses on the same key | Correct | Groups concurrent misses within the app’s coordination scope ([Redis cache architecture](https://redis.io/blog/cache-layer-architecture-guide/)). |

## Pronunciation notes

- `nine oh one` is already spelled phonetically in `say`.
