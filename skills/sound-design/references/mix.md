# Mix and delivery

Use speech as the mix anchor and the [studio house target](../../../docs/PRODUCTION-GUIDE.md#stage-4-step-by-step) of about −16 LUFS for production checks. Start with SFX peaks about 6–10 dB below voice peaks, more room for a deliberate hit in a spoken gap, and any approved music bed low enough to follow consonants easily. When mixing a separate licensed bed, duck it with the voice and listen for pumping. A cut of several dB in the bed around 2–5 kHz can clear space for speech. Clean up a muddy bed around 200–500 Hz before boosting the voice. Keep low transients audible on phones with a higher knock or harmonics, and check in mono.

| Check | Example |
| --- | --- |
| Integrated loudness and true peak | `ffmpeg -i mix.wav -af ebur128=peak=true -f null -` |
| Silence gaps | `ffmpeg -i mix.wav -af silencedetect=noise=-50dB:d=0.3 -f null -` |
| Level-matched audition copies | Use separate outputs with `loudnorm=I=-16:TP=-1.5` and verify both results. |
| Tonal cue | Compare sustained pitch with the intended note. See [film scoring](film-scoring.md). |

Inspect levels for clipping and deliberate pauses. Check the decoded render, clean tails and legitimate asset credits. Report what you were able to hear or only measure. Keep local narration and audition material in its local workflow.
