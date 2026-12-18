---
name: studio-storyboard
description: Turns approved narration into a beat-by-beat visual storyboard for a Tech Explainer Studio video, choosing techniques from all seven references and listing which library primitives exist and which must be built. Use this after narration is approved, whenever the user asks what a video will look like, for a shot list or beat plan, or when deciding which primitives a video needs.
---

## LayerFathom operating contract

Read [AGENTS.md](../../AGENTS.md), [editorial guide](../../docs/EDITORIAL-GUIDE.md), [production guide](../../docs/PRODUCTION-GUIDE.md) and [brand guide](../../docs/branding/layerfathom/BRAND_GUIDE.md). These govern this skill; generic examples are illustrative, not project defaults. Own the approved beat plan and Gate B. Every visual must show, prove, contrast, reveal or orient; avoid stock metaphors. Use persistent stage, cause before effect, phone-safe labels, meaningful camera and sound. Generic shot tables are optional planning aids, never a replacement for the studio storyboard.


# Studio storyboard

The storyboard is where the video stops being a slideshow. For every beat, decide
what the viewer *sees change*, and which library piece makes that change.

## Inputs

Approved `videos/<nn>-<slug>/script.md`, `docs/visual-references/TECHNIQUES.md`, the hero
(`src/remotion/hero/`), the reference frames for this topic, and
`studio/library/CATALOG.md`: every component, recipe (stored animation) and icon the
kit already has. Reuse first; a beat that the catalog can express needs no new code.

## Composition rules (house style)

- **Portrait first** (1080×1920). Recompose for 16:9 only if asked.
- **One persistent stage.** Decide the stage layout once: where the app, services
  and data live. Beats change state *on* that stage. Text cards are the exception:
  at most 20% of runtime. Bring a group on stage when the story needs it, not for
  the whole video.
- **It must move** (docs/adr/0001-motion-camera-sound.md; a static, robotic video
  was rejected). Plan per beat: a **camera** move (push in on what is spoken about,
  pull back for "everything" moments), things that **travel** (`enter` with `from`,
  `send`, `move`) over things that fade in place, an impact where it lands (`shake`),
  and the **sound** cues (`sfx`). Vary pauses (`gapAfter`) by meaning.
- **Visible change at least every 3–4 s**, and one in the first 2 s.
- **Cause before effect.** A tap sends a request; the request arrives; the state
  changes; the UI reflects it.
- **The cued element is the one being spoken about.** If the narration says "the
  cache", the thing that moves or lights up is the cache.
- **Chapter headings** (handwritten, top of frame) when the video has sections.
- Legible at phone size: labels ≥ 22 px at 1080 wide.
- **Safe area:** keep key content out of the bottom ~25% and the right edge
  (YouTube, Facebook and TikTok interfaces).
- **No burned-in captions** (default off): use the full 1080x1920 frame for the stage;
  the narration carries the words, handwriting carries short notes.

## Pick techniques from all references equally

For each beat, choose the technique that teaches it best from TECHNIQUES.md, whichever
video it comes from, and credit it in the storyboard. Render it in house style; never
copy the source's look.

## Output: `docs/videos/<nn>-<slug>/storyboard.md`

```markdown
# Storyboard: <title>

## Stage layout (portrait)
<ASCII sketch of the persistent stage: positions of app, services, data, readouts>

## Beats
| # | Beat id | Phrase | Before → after (what changes) | Camera | Sound | Technique (source) | Library piece (component / recipe / icon) | Status |
| 1 | hook | Your profile page takes {900 ms}. | counter 0 → 900, skeleton loading | push in on phone | tick per 100 ms | big number (hero) | bigNumber + phone | exists |

## New library pieces needed
| Piece (component / recipe / icon) | Why this video needs it | Props / states | Reused later by |

## Capability gaps
<anything the engine cannot do yet and the smallest extension that would fix it>
```

## Gate B

Show the stage sketch, the beat table and the new-primitive list. Ask: "Approve this
storyboard and these new primitives?" Then stop and record the result in `STATUS.md`.
Keep the new-primitive list as short as the teaching allows; each one is permanent.

## Supplemental specialist techniques

Read [the imported storyboarding techniques](references/source-storyboarding/GUIDE.md) selectively for unique methods and supporting assets. This is reference material, not a second workflow; the canonical skill and project rules override conflicting formats, gates and defaults.
