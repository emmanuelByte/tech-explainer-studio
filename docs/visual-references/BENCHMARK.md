# Visual benchmark: application-driven technical motion graphics

**Status:** the approved quality bar (2026-10-22). How we reach it is `docs/PRODUCTION-GUIDE.md`; the in-house proof is the caching hero (`docs/hero-reference/`).

**Screenshot evidence:** [CodewithIddris: four contact sheets and nine frames](README.md) and [six further video references with 36 frames and six contact sheets](extra-six/README.md). All seven references carry equal weight; see the [technique catalog](TECHNIQUES.md). Inspect the images together with this specification. The images are third-party reference material, **never production assets**.

**Source:** A user-provided reference MP4 in the Engineering Explained conversation: *“Replication vs Partitioning vs Sharding: When to Use Each”* (CodewithIddris). Inspected visual contact sheets and technical metadata on 2026-10-22. Approx. 9m 38.5s, 576×1024, 24 fps, H.264/AAC. The reference itself is **not in GitHub**: a future coding agent must receive it separately if frame-level comparison is required. Do not put someone else's video, watermark, branding, or recognizable app assets in the repository or published output.

> **Decision:** the bar is **polished, application-driven technical motion graphics**, not whiteboard or diagram slides. A coherent fictional application, its user-visible state, and the backend mechanism behind it evolve together.

## What the reference actually demonstrates

The following are observations from the provided video's sampled frames, rather than claims about its creator's production tools or its audio quality.

| Approx. reference time | Observed visual | Teaching mechanism |
| --- | --- | --- |
| 0:00–0:25 | Deep navy background, cursive illuminated headings, restrained category labels | Introduce three concepts with visual hierarchy and progressive reveal |
| 0:30–0:55 | White “GearShop” shopping interface, product cards, live traffic/dashboard chart | Establish an identifiable application and real user operations |
| 1:00–2:10 | Queries, blue primary database, green replicas, read-load bars, failed primary/promotion | Connect UI traffic to database reads, replication, load distribution and failover |
| 2:15–3:10 | Order history, indexes, query pressure and replicas | Bridge customer-facing screens to database internals |
| 3:15–4:55 | Order table, date-based partitions, table/query views, archive and range/list/hash labels | Visualize how rows are organized and selected by the query |
| 5:00–6:15 | Side-by-side replication/partitioning diagrams, capacity indicators and clustered shards | Contrast different scaling concerns |
| 6:20–7:20 | Three differently colored shard cylinders, shard-key callout, customer cards routed to shards | Show distribution by key, including user-visible outcome |
| 7:20–8:40 | Skewed traffic bars, interrelated order/payment datasets, per-shard partitions/replicas | Explain tradeoffs, skew, and architecture combinations |
| 8:45–end | Handwritten decision prompts, recommendations, minimal branded outro | Help the viewer decide when a technique is appropriate |

### Reproduce these qualities, not these specific assets

1. **Running application example.** Use one original fictional product or service across the lesson. Revisit believable app screens (product list, checkout, dashboard, order list, status, metric), with changing state rather than isolated mockups.
2. **UI-to-backend causality.** When a user acts, show the request, the responsible service/database, then the visible result. An architecture diagram should explain a mechanism, not merely name boxes.
3. **Composed technical visuals.** Crisp 2D/2.5D-feeling database cylinders, neatly attached connectors, table rows, service nodes, data packets, counters and charts. Small semantic palette: dark navy canvas, blue primary/action, teal secondary/replica, amber highlight/shard, red failure/pressure. These are roles, not mandatory exact hex values.
4. **Choreographed progression.** Reveal, route, highlight, pan/zoom, pause for comprehension, then transform the current visual state. Show outcomes of operations (replica promotion, overload, rerouting, shard choice), rather than repeatedly wiping the screen.
5. **Typographic hierarchy.** Handwritten/cursive annotations for short conceptual emphasis; crisp readable UI, labels and table/code text. Do not render all interface text in handwriting. (Our videos carry no burned-in captions.)
6. **Narration-directed motion.** The correct visual change occurs when the corresponding words are spoken; preserve enough hold time for the viewer to see the result.
7. **Purposeful sound.** Narration is primary. If music or SFX is used, keep it subtle, non-distracting and licensed. Reference music/SFX and pronunciation were **not** analyzed; do not claim audio parity.
8. **Portrait first.** 1080×1920 is the default. A 16:9 version, when asked for, is recomposed with its own layout; crops or a scaled-down portrait frame fail the bar.

## Review checklist (every video, at Gate C)

- The viewer can tell **why** each piece of architecture exists and can follow each request from the app to the backend and back to a visible result.
- Every state change lands on the words that introduce it and stays long enough to read.
- One designed explanation, not a slideshow: no teleporting requests, orphan links or silent state changes.
- Text and numbers are legible on a phone in 9:16.
- Handwriting is short and sparing.
- The narration matches the approved words, sounds smooth, and makes no unsupported technical claim.
