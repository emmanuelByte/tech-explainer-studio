# Tech Explainer Studio

Short, narrated, animated explainers on backend engineering and system design,
made on [Remotion](https://www.remotion.dev). Portrait 9:16 first. Everything runs
locally, including the voice.

Publishing brand: [LayerFathom — YouTube](https://www.youtube.com/@layerfathom).
Brand assets and guidelines: [LayerFathom brand kit](docs/branding/layerfathom/BRAND_GUIDE.md).

A video is one file, `videos/<nn>-<slug>/video.json`: the approved narration split
into beats, the things on stage, and a timeline of what changes. The house-style
library in `studio/library` draws it; the local Chatterbox voice reads it; Remotion
renders it.

```bash
npm install
npm run studio                          # Remotion Studio: every video, one-click Render
npm run studio:validate <video>         # check video.json
npm run studio:narrate <video>          # record the narration (needs the voice worker)
npm run studio:render <video>           # out/<video>.mp4
npm run studio:notes <video>            # the review notes left in the Studio (right-click the timeline)
```

- How production works: [docs/PRODUCTION-GUIDE.md](docs/PRODUCTION-GUIDE.md)
- The kit: [studio/README.md](studio/README.md), library contents: [studio/library/CATALOG.md](studio/library/CATALOG.md)
- The voice worker: [tools/local-tts/README.md](tools/local-tts/README.md)
- The quality bar: [docs/visual-references/BENCHMARK.md](docs/visual-references/BENCHMARK.md)

Started as a fork of [MotionEditor](https://github.com/tomaslachmann/motion-editor);
its editor was removed on 2026-12-14. See `LICENSE` and `NOTICE`.
