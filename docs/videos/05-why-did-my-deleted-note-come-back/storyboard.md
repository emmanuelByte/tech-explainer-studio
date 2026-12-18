# 05 · Why Did My Deleted Note Come Back?

Gate B proposal · 18 December 2026 · [Approved narration](../../../videos/05-why-did-my-deleted-note-come-back/script.md) · 65 seconds before outro

## Portrait stage

| 1080 × 1920 | Left | Centre | Right |
| --- | --- | --- | --- |
| y 180–310 | | Connection or day counter | |
| y 340–650 | | Orbit server, lookup slots S and T | |
| y 660–845 | Delete travels up | Receipt stays at server | Notes travel up |
| y 860–1290 | Clara’s phone x 260 | | Clara’s laptop x 720 |
| y 1300–1420 | | Result | |

Keep x 960 onward and y 1440 onward clear. Minimum visible type 22 px, aim for 32 px. Keep actors anchored during pans. Shopping always has a basket and S, Toast a pencil and T. Add a slash for offline and a strike for deletion. Use the [caching hero](../../hero-reference/README.md) for the return to the original UI. Credits follow the [technique catalog](../../visual-references/TECHNIQUES.md).

## Beat plan

Times are estimates. Anchor actions to braced words after recording. Keep effects below the voice. No full-screen teaching cards.

| Beat | Approved phrase | Time | Before → after | Intent | Camera and sound | Source | Pieces | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Clara deletes her {shopping list}. It comes right back. | 0–4 s | Strike out “Shopping”. The same card snaps back under Clara’s thumb. | Hook | Phone close, click then pop | RV 00:05 | notesDevice | proposed device |
| 2 | All she did was {open her laptop}. | 4–7 s | The laptop wakes. Its Wi-Fi icon lights up just before the card returns. | Reveal trigger | Pull wide, tick on wake | WF | notesDevice | proposed device |
| 3 | {Rewind}. Clara’s laptop was offline when she deleted the list. | 7–11 s | Wind back to matching Shopping cards in Orbit Notes. Disconnect the laptop. | Establish shared state | Wide, whoosh | CI 01:42 | notesDevice, kvTable | proposed device |
| 4 | Her phone told Orbit’s server to {erase} its copy. | 11–15 s | Shopping vanishes from phone and server. Hold on its twin on the laptop. | Show DELETE S arriving before erase | Track up, click | KK-TLS 00:48 | notesDevice, kvTable | proposed device |
| 5 | On that same laptop, Clara wrote a {wedding toast} offline. | 15–19 s | A second card slides under Shopping. Clara types “To my sister…” | Contrast a fresh creation | Laptop close, tick | KK-Auth 00:18 | notesDevice | proposed device |
| 6 | Now the laptop reconnects. Orbit sees {two notes} missing from the server. | 19–24 s | Both cards arrive side by side at two empty slots on the server. | Show identical lookup misses | Centre on server, two ticks | CI 01:06 | kvTable, pill | reuse |
| 7 | Which one did Clara {delete}? | 24–27 s | Cover the titles. Hold on the two identical empty slots for a second. | Invite a guess | Locked, one silent second | CI 01:42 | kvTable, pill | reuse |
| 8 | Orbit copies over {everything} it’s missing. Both notes land on Clara’s phone. | 27–32 s | Both cards land on the phone. Shopping flashes red beside the new toast. | Show both imports before phone update | Pan to phone, pop | KK-TLS 01:21 | notesDevice, kvTable | proposed device |
| 9 | Rewind again. This time, the server keeps a {receipt} for the deletion. | 32–37 s | Undo the transfer. Replace Shopping on the server with a small stamped slip. | Change only the delete rule | Match beat 4, whoosh | CI 01:54 | kvTable, pill | reuse |
| 10 | It says, “Shopping list, deleted.” Engineers call that receipt a {tombstone}. | 37–42 s | Match the slip to the list by ID. Reveal “Tombstone” beneath the stamp. | Name the evidence | Push to receipt, stamp | KK-Auth 00:42 | kvTable, text, pill | reuse |
| 11 | That deletion is {newer} than the laptop’s copy. Only the toast makes it through. | 42–48 s | The later stamp cancels the older list on the laptop. The toast reaches the phone. | Prove the newer deletion wins | Wide then phone, pop | CI 01:06 | notesDevice, kvTable | proposed device |
| 12 | But say Orbit throws away the receipt after {thirty days}. | 48–52 s | Replay from deletion with the laptop still offline. At day 30 the slip fades away. | Expose the retention limit | Push to day counter, tick | WF | bigNumber, pill | reuse |
| 13 | On {day thirty-one}, the laptop reconnects. We’re back to two empty slots. | 52–57 s | Match the exact shot from the guessing game. Shopping starts moving again. | Recall the puzzle | Match beat 7, click then silence | CI 01:42 | bigNumber, kvTable | reuse |
| 14 | Ask your agent to {test} day thirty-one. Can it save the toast and keep the shopping list deleted? | 57–65 s | Run a reconnection test. Pin two expected outcomes, “Toast saved” and “Shopping stays deleted”. | Test both outcomes | Locked, tick then silence | KK-Auth 01:30 | panel | reuse |

## Continuity and proof

- 1–4. Collapse Shopping within one second, then spring it back. Show the laptop waking through a screen change. Rewind the sync pulse, disconnect the laptop, then replay the tap. Remove the server copy only after DELETE S arrives.
- 5–8. Keep the offline slash while Clara types. The two blank slots represent lookup results. Leave S and T visible when titles hide. Both return “Missing”. Reveal titles, fill both server rows and repeat the opening bounce on the phone.
- 9–11. Stamp S · deleted · v2 opposite laptop S · v1. On reconnect, strike the older list and send Toast to the phone. Hold on Toast alone.
- 12–13. Reset to the laptop offline with both notes present. Purge the slip at 30. At 31 match beat 7 exactly. Freeze the returning Shopping label at the server.
- 14. Label the two checks “Day 31 test”. At +2 s show Toast saved ✓. At +5 s show Shopping stays deleted ✗. Hold for the last second. Orbit still imports the list after expiry. A green result would imply a repair the viewer never saw.

## Library decision

**One proposed addition, `notesDevice`.** The kit phone shows profiles and sign-in. The laptop icon lacks an editable display. Give both outlines the same list so viewers can compare copies. Props include device (phone or laptop), app label, connected flag, rows (ID, title, optional preview, revision, normal or struck), active row. Use set and pulse. Swap row states when a message arrives. Reuse for drafts, offline queues and conflicts.

Reuse kvTable, pill, text, bigNumber and panel. Use existing labelled sends. The receipt is a pill with stamp audio. Rewind by replaying states in reverse order. No new engine actions or sounds.

## Mute review

Compare 7 and 13 for identical framing, 8 and 11 for two notes versus one, and 14 for a readable failed assertion. Verify phone-size legibility after build. No render yet.
