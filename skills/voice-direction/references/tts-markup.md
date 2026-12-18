# Pronunciation and timing controls

Keep pronunciation hints in `speak` and picture, emotion or sound notes in the draft or storyboard. For the local worker use plain spoken words and supported studio controls.

| Problem | Control |
| --- | --- |
| Unit or acronym garbled | Write the intended reading in `speak`, such as “nine hundred milliseconds” for “900 ms” or “T T L” for “TTL”. |
| Name stress changes across takes | Use phonetic spelling in every relevant beat. Ada uses “Aada”. Transcribe each affected take to catch drift. |
| The sentence join sounds abrupt | Check the sentence grouping and word alignment in the [production guide](../../../docs/PRODUCTION-GUIDE.md#5-audio-model-what-makes-it-smooth). Use a sentence retake for continuity. |
| A result needs more time on screen | Use `hold` and check the following cue. |
| An unnatural pause or level | Use `gapAfter`, `audio.trimStart`, `audio.trimEnd` or `audio.volume` on the beat as appropriate. Verify sync again. |

Within a draft, periods and phrasing can shape breathing before approval. Treat vendor-specific tags, SSML, emphasis or pronunciation dictionaries as opt-in for another authorized engine. Check the target model's documented support and test one variable at a time, since unsupported controls may be spoken aloud.
