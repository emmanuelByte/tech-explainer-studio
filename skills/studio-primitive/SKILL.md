---
name: studio-primitive
description: Adds a reusable visual component or action to the Tech Explainer Studio library (for example tokenCard, protocolLanes, kvTable lookup, browserWindow) in house style, with states, tests and a demo still, and updates the technique catalog. Use this whenever a storyboard needs something the lesson spec cannot express yet, when the user asks for a new component, state or animation, or when promoting a hero primitive into the spec.
---

## LayerFathom operating contract

Read [AGENTS.md](../../AGENTS.md), [editorial guide](../../docs/EDITORIAL-GUIDE.md), [production guide](../../docs/PRODUCTION-GUIDE.md) and [brand guide](../../docs/branding/layerfathom/BRAND_GUIDE.md). These govern this skill; generic examples are illustrative, not project defaults. Use motion-design, illustration, typography and color-design as needed; existing library contract, tests and Gate B remain authoritative.


# Studio primitive

A primitive is a permanent library piece that every future video can use. Build it
once, well, and generically. Never build a primitive for one video's exact content.

## Before building

1. Check it does not already exist: `studio/library/CATALOG.md` (components, recipes,
   icons), `src/remotion/hero/primitives/`, and TECHNIQUES.md status. Often a new
   **recipe** (stored timeline actions) or a new **prop** on an existing component is
   enough; prefer those to a new component.
2. Check Gate B approved it.
3. Write down its contract in one paragraph: what it shows, its props, its **named
   states** (for example a token: `issued`, `in-transit`, `stored`, `expired`,
   `stolen`), and the **actions** that move between states.

## Design rules

- Colours, type and spacing from `studio/library/tokens.ts`; specs name colour roles, never hex. Colour carries meaning:
  blue request/action, teal healthy/cache/success, amber attention/latency, red
  failure/pressure/threat, paper-white for app UI.
- States are visually distinct without relying on colour alone (icon, outline, label).
- Motion is purposeful: spring entrance, eased travel, a brief emphasis on state
  change. No idle wobble.
- Works at portrait scale first; text ≥ 22 px at 1080 wide.
- Deterministic: a pure function of frame and props. No `Math.random`, no wall-clock.
- Original design only. Do not trace or imitate a reference creator's assets.

## Where it goes

Everything lives in `studio/library` (tracked in git, reused by every video):

- **Component**: a `ComponentDef` in `studio/library/components/*.tsx` (description,
  documented `props`, `defaults`, `box`, pure `render(props, {frame, fps})`, no timing
  inside), added to `studio/library/registry.ts`. The engine animates its props.
- **Recipe** (stored animation): `studio/library/recipes/<name>.json` with
  `description`, `params` and `actions` (numeric `at` = offset from the recipe start,
  `$param` placeholders).
- **Icon**: `studio/library/icons/<name>.svg` (240x150 viewBox, `currentColor`), and a
  line in `studio/library/icons/SOURCES.md` with source and licence. Open sets only
  (Simple Icons CC0, Lucide/Tabler ISC/MIT); no cloud-vendor icon packs.
- Then `npm run studio:sync` (indexes + CATALOG.md) and `npm run studio:validate`.
- Reuse the hero primitive code where it fits rather than writing a second version.
- A new engine action (rare) goes in `studio/engine/` (types, compile, state,
  VideoComposition) with a unit test in `studio/engine/compile.test.ts`.

## Done means

- Spec can express it; `validate` rejects bad input with a clear message.
- A unit test for any non-trivial pure logic (timing, state transitions, layout maths).
- It appears in `studio/library/CATALOG.md` and on the `library-sheet` composition.
- A demo still of every state, in 9:16, viewed by you before you call it done
  (`npm run studio:stills <video> --frames ...`).
- `docs/visual-references/TECHNIQUES.md` status row updated to *library*.
- The video's `STATUS.md` primitives table updated (new vs reused).
- `npm run typecheck`, `npm run lint`, `npm test` pass.
