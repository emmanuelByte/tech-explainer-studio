# 05 · Why Did My Deleted Note Come Back?

Gate A approved · 18 December 2026 · 9:16 · 151 words · about 65 seconds including holds

**Takeaway** — Test what happens when a device returns after deletion history expires. The old list must stay gone and the new toast must survive.

## Narration

Clara deletes her shopping list. It comes right back.

All she did was open her laptop.

Rewind. Clara’s laptop was offline when she deleted the list.

Her phone told Orbit’s server to erase its copy.

On that same laptop, Clara wrote a wedding toast offline.

Now the laptop reconnects. Orbit sees two notes missing from the server.

Which one did Clara delete?

Orbit copies over everything it’s missing. Both notes land on Clara’s phone.

Rewind again. This time, the server keeps a receipt for the deletion.

It says, “Shopping list, deleted.” Engineers call that receipt a tombstone.

That deletion is newer than the laptop’s copy. Only the toast makes it through.

But say Orbit throws away the receipt after thirty days.

On day thirty-one, the laptop reconnects. We’re back to two empty slots.

Ask your agent to test day thirty-one. Can it save the toast and keep the shopping list deleted?

## Beat sheet

Braces mark visual emphasis only. The voice reads the narration above.

| # | Phrase | Estimate | What we see |
| --- | --- | --- | --- |
| 1 | Clara deletes her {shopping list}. It comes right back. | 0–4 s | Strike out “Shopping”. The same card snaps back under Clara’s thumb. |
| 2 | All she did was {open her laptop}. | 4–7 s | The laptop wakes. Its Wi-Fi icon lights up just before the card returns. |
| 3 | {Rewind}. Clara’s laptop was offline when she deleted the list. | 7–11 s | Wind back to matching Shopping cards in Orbit Notes. Disconnect the laptop. |
| 4 | Her phone told Orbit’s server to {erase} its copy. | 11–15 s | Shopping vanishes from phone and server. Hold on its twin on the laptop. |
| 5 | On that same laptop, Clara wrote a {wedding toast} offline. | 15–19 s | A second card slides under Shopping. Clara types “To my sister…” |
| 6 | Now the laptop reconnects. Orbit sees {two notes} missing from the server. | 19–24 s | Both cards arrive side by side at two empty slots on the server. |
| 7 | Which one did Clara {delete}? | 24–27 s | Cover the titles. Hold on the two identical empty slots for a second. |
| 8 | Orbit copies over {everything} it’s missing. Both notes land on Clara’s phone. | 27–32 s | Both cards land on the phone. Shopping flashes red beside the new toast. |
| 9 | Rewind again. This time, the server keeps a {receipt} for the deletion. | 32–37 s | Undo the transfer. Replace Shopping on the server with a small stamped slip. |
| 10 | It says, “Shopping list, deleted.” Engineers call that receipt a {tombstone}. | 37–42 s | Match the slip to the list by ID. Reveal “Tombstone” beneath the stamp. |
| 11 | That deletion is {newer} than the laptop’s copy. Only the toast makes it through. | 42–48 s | The later stamp cancels the older list on the laptop. The toast reaches the phone. |
| 12 | But say Orbit throws away the receipt after {thirty days}. | 48–52 s | Replay from deletion with the laptop still offline. At day 30 the slip fades away. |
| 13 | On {day thirty-one}, the laptop reconnects. We’re back to two empty slots. | 52–57 s | Match the exact shot from the guessing game. Shopping starts moving again. |
| 14 | Ask your agent to {test} day thirty-one. Can it save the toast and keep the shopping list deleted? | 57–65 s | Run a reconnection test. Pin two expected outcomes, “Toast saved” and “Shopping stays deleted”. |

## Fact check

| Claim | Verdict and limits | Evidence |
| --- | --- | --- |
| Both notes appear new to Orbit. | Correct for this fictional merge. It compares current IDs and imports every missing ID. No prior sync log or local change tracking survives to distinguish the two. | Replay below. |
| A tombstone can suppress an old copy. | Correct. “Receipt” is shorthand for a deletion marker with an ID and a newer revision. Orbit applies the newer revision to both replicas. No concurrent edits to Shopping. | [Couchbase mobile sync](https://docs.couchbase.com/sync-gateway/current/managing-tombstones.html) and replay. |
| An expired marker can let a record return. | Correct under Orbit’s rule. Purge can prevent a client from learning of a deletion. Resurrection depends on how the stale write is handled. | [Apache Cassandra on zombies](https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/tombstones.html) describes an analogous replica failure. |

### Reproduce the example

Start each run with the laptop holding Shopping revision 1 and Toast revision 1. The server accepts an incoming record if its ID is absent or its revision is newer. Hide deleted records. Push the winning states back to the devices.

- Hard delete Shopping on the server. Both IDs are absent. Both appear on the phone.
- Retain Shopping revision 2, flagged deleted. At day 3 only Toast appears.
- Purge the marker at day 30 before any reconnect. At day 31 both appear again under the original rule.

Thirty days is an invented retention period. Day 31 is the failing test. A possible repair is to require a fresh snapshot for stale clients and replay only tracked, unsent local changes. Preserve pending creations through that refresh. Assert Toast survives and Shopping stays absent on both devices after two syncs.

## Delivery

Say Orbit as OR-bit and tombstone as TOOM-stone. Let the question hang in beat 7. Reuse that silence briefly on day 31. Timing is estimated at about 2.5 words per second plus pauses. Confirm against the recorded voice.
