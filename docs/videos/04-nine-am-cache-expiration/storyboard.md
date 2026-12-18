# Storyboard: 04 The Bug That Only Happens at 9 AM

## Stage layout (portrait, 1080×1920)

Keeps the Episode 01 stage topology (`phone` → `App server` → `Redis` + `PostgreSQL`), lifted into the safe area (nothing key below `y = 1440` or in the right-edge UI band):

```text
  y=160   [ clock: 09:00 · TODAY ]                  (top-left / top-center)
  y=200   [ bigNumber / pill: 20,000 q/s ]          (top-right, clear of edge)

  y=540   [ phone: Orbit · Daniel Okafor ]             (spotlight in hook, then x=260 or top)

  y=820             [ server: App server ]
                   /                      \
  y=1140  [ cache: Redis ]          [ database: PostgreSQL ]
          [ kvTable / lifetimeBar ]  [ meter: DB load ]

  y=1360  [ curveChart: 08:00 — 09:00 — 10:00 ]     (contextual: spike / jitter / loop card)
```

## Beats

| # | Beat id | Phrase | Before → after (what changes) | Camera | Sound | Technique (source) | Library piece | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | nine | Every morning at nine, Orbit freezes. | `clock` enters (`09:00`, `TODAY`, amber); `phone` enters with Daniel’s profile loading spinner stalled | push in on `phone` + `clock` | `pop`, `tick` | hero opening + clock anchor | `clock` (new), `phone` | **clock: build** |
| 2 | recovery | By nine oh one, it’s working again. Nobody touched a thing. | `clock` flips `09:00` → `09:01`, `phone` loads (`loaded: 1`, teal); `curveChart` enters showing today’s 09:00 spike with yesterday’s ghost spike behind it | pull back slightly to reveal `curveChart` | `ding`, `pop` | ghost comparison trace | `clock`, `phone`, `curveChart` (new) | **curveChart: build** |
| 3 | spike | Orbit’s getting no extra traffic. But its database goes from two hundred queries a second to twenty thousand. | `Incoming` meter stays flat (teal, ~200 q/s); `database` glows red, `DB load` surges to 98%, `bigNumber` counts `200` → `20,000` q/s (`Illustrative` pill) | pan/focus to `database` + `bigNumber` | `alarm`, `shake` on DB | live counter + pressure meter (hero) | `meter`, `database`, `bigNumber`, `pill` | exists |
| 4 | rewind | Rewind to nine yesterday morning. A job copied a million profiles into Redis, Orbit’s cache. | `fx: rewind` tint; `clock` flips to `09:00`, `YESTERDAY` (blue); batch chips stream into `cache` (`Redis`); `profile:42` appears inside `cache` | pull out to full Episode 01 stage | `rewind`, `whoosh`, `pop` | flashback rewind + batch stream | `fx`, `clock`, `server`, `cache`, `stream` | exists |
| 5 | countdown | Each copy got the same countdown. Twenty-four hours. | `kvTable` / `lifetimeBar` rows show `profile:41`, `profile:42`, `profile:43` all at `24:00` (`24 h`); Daniel’s request hits `cache` with a teal `HIT` badge | push in on `cache` + `kvTable` | `tick`, `ding` | key/value store + HIT flash (hero) | `kvTable`, `lifetimeBar`, `cache`, `send`, `badge` | exists |
| 6 | expire | This morning, those timers ran out seconds apart. | `clock` jumps to `09:00`, `TODAY` (red); all `lifetimeBar` / `kvTable` timers drain to `00:00` (`EXPIRED`) together; `cache` entry fades out | hold tight on `cache` + timers | `tick`, `alarm` | synchronized countdown drain | `clock`, `lifetimeBar`, `kvTable`, `cache` | exists |
| 7 | miss | Daniel taps a profile. Redis has no copy, so Orbit asks the database. | Daniel’s blue chip travels `phone` → `app` → `cache` (`MISS` red badge), then detours `app` → `database` | follow chip from `phone` → `cache` → `database` | `click`, `whoosh`, `pop` | cache-aside miss trace (hero) | `phone`, `server`, `cache`, `database`, `send`, `badge` | exists |
| 8 | stampede | Now multiply that by thousands of requests. That’s a cache stampede. | Pull back; dense red chip stream floods `app` → `database`; `DB load` hits 100% red; `phone` shows `Request timed out` banner (`noticeTone: "red"`) | pull back to full stage + `shake` | `alarm`, `slam` | traffic flood + phone timeout | `stream`, `meter`, `database`, `phone`, `shake` | exists |
| 9 | refill | As answers come back, Orbit refills the cache. Daniel’s page loads again. | Answers flow `database` → `app` → `cache` (`profile:42 ✓` returns); `clock` ticks `09:01`; Daniel retries and gets teal `HIT`; `phone` loads | focus on `cache` → `phone` | `whoosh`, `ding` | cache refill + recovery | `send`, `cache`, `clock`, `phone`, `badge` | exists |
| 10 | alarm | But every refill starts another twenty-four-hour timer. Orbit just set tomorrow’s alarm. | `clock` switches to `09:00`, `TOMORROW` (amber); refilled `kvTable` / `lifetimeBar` rows all reset to `24:00` clustered at `09:00` | push in on refilled `lifetimeBar` + `clock` | `tick`, `swell` | clustered deadline warning | `clock`, `kvTable`, `lifetimeBar`, `curveChart` | exists |
| 11 | jitter | The fix? Give each copy a random lifetime between twenty-three and twenty-five hours. | Batch replays with staggered `lifetimeBar` / `kvTable` TTLs (`23:14`, `24:02`, `25:00`); `TTL jitter` pill enters; longest copy flagged `25 h` | push in on staggered TTLs | `pop`, `tick` | staggered TTLs | `kvTable`, `lifetimeBar`, `pill` | exists |
| 12 | spread | Some copies can stay an hour longer, but now they expire over two hours. | `curveChart` morphs from sharp `09:00` spike to low, wide `08:00–10:00` curve; Daniel’s request at `09:00` hits an older cached copy (`HIT` teal) | pan to `curveChart` + `cache` | `chime`, `ding` | spike → spread curve morph | `curveChart`, `clock`, `cache`, `send`, `badge` | exists |
| 13 | coalesce | And if everyone asks for the same expired profile? Orbit sends one query and shares the answer. | Isolate `profile:42`; `Request coalescing` pill on `app`; 5 chips arrive at `app`, **one** query leaves `app` → `database`, result fans back to all; Daniel’s `phone` loads | push in on `app` → `database`, then `phone` | `click`, `whoosh`, `chime` | single-flight coalescing | `pill`, `server`, `database`, `phone`, `send` | exists |
| 14 | handoff | Next time a bug keeps a schedule, ask your agent, “Which keys were written together with the same lifetime?” | `clock` + `card` enters showing 3-line batch loop (`for id in profiles:` / `  cache.set(id, data, ex=86400)`), line 2 lit (`lit: 1`) | push in on `card` | `pop`, `stamp` | code-line spotlight | `clock`, `card`, `write` | exists |

## New library pieces needed

| Piece | Kind | Why this video needs it | Props / states | Reused later by |
| --- | --- | --- | --- | --- |
| `clock` | component | Distinguishes `09:00` vs `09:01` and `YESTERDAY` / `TODAY` / `TOMORROW` across the whole video | `time` (`"09:00"`), `day` (`"TODAY"`), `tone` (`"blue" \| "amber" \| "red" \| "teal"`), `sub` (optional) | cron jobs, TTLs, incidents, token expiry |
| `curveChart` | component | Shows yesterday’s matching spike behind today’s, and the sharp `09:00` spike flattening into the `08:00–10:00` jitter curve | `title`, `xLabels` (`["08:00","09:00","10:00"]`), `primary` (preset `"spike" \| "spread" \| "flat"` or number[]), `ghost` (optional preset/array), `primaryColor`, `ghostColor`, `peakLabel`, `progress` (`0..1`) | retry storms, rate limiting, autoscaling, p99 latency |

## Capability gaps
- None! `fx: rewind`, `camera`, `shake`, `sfx`, `stream`, `targets` fan-out, and `beat/word` cues are already in the engine.
