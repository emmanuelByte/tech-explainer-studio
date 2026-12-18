---
name: voice-direction
description: Directs LayerFathom's local Chatterbox narration, checks pronunciation and pacing, and guides authorized voice auditions. Use for takes, playback issues and audio review fixes.
license: MIT
---

# Voice direction

Use the [local worker](../../tools/local-tts/README.md), `baseVoice` and the [studio audio model](../../docs/PRODUCTION-GUIDE.md#5-audio-model-what-makes-it-smooth). Once Gate A approves the words, keep `say` verbatim. Use [pronunciation and pause controls](references/tts-markup.md) for delivery.

1. Read the approved beat table and identify where tone or stress changes. Aim for telling one person. A dry aside can be thrown away, an important word can land with a hold, and the explanation should sound conversational.
2. Note tricky names, acronyms and units. Use `speak` for equivalent phonetic spellings, including `Aada` for Ada. Generate with `npm run studio:narrate <video>`. Continuing beats in a sentence share a take and the studio splits it at word boundaries.
3. Compare `npm run studio:hear <video> [beat ...]` to the approved line. Review aligned timing and joins. Re-roll a specific sentence with `--beat <id>` and change one delivery variable per retry. After repeated failure, try a different phonetic spelling or approved local recording. Route real wording changes back to Gate A.
4. Sync or restart Studio after narrating. Level-match takes before comparing and inspect [mix measurements](../sound-design/references/mix.md) if playback is unavailable. Report uncertainty and let Emmanuel judge performance in Studio.

The engine and voice are established. An explicitly authorized change can use the [blind audition protocol](references/audition-protocol.md). For other providers, verify current official capabilities before designing an experiment and keep their markup separate from the local spec.
