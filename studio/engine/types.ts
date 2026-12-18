/**
 * video.json: the file an agent writes to make a video. It says WHAT is on
 * screen and WHEN things change, tied to narration beats. The engine turns it
 * into frames; nobody writes React or keyframes per video.
 *
 * Times (`at`, `until`) are either seconds from the start (number) or a beat
 * reference string:
 *   "cache"        start of beat `cache`
 *   "cache+1.5"    1.5 s after it starts   ("cache-0.3" before)
 *   "cache@50%"    halfway through it
 *   "cache:end"    when it ends            ("end" = end of the video)
 *   "names/Zoom"   when the word "Zoom" is spoken in beat `names` ("names/Zoom#2" for
 *                  its second time, "names/Zoom-0.2" just before). Uses the word times
 *                  `studio:narrate` stores; before narration the words are spread evenly.
 * Inside a recipe, numeric `at` values are offsets from the recipe's own `at`.
 */
export type TimeRef = number | string
export type Vec = [number, number]

export interface VideoSpec {
  id: string
  title: string
  /** Default 9:16 portrait (mobile first: Shorts, TikTok, Reels). 16:9 only when asked. */
  format?: '9:16' | '16:9' | '1:1'
  fps?: number
  /** Seconds of picture after the last beat. */
  tail?: number
  /** Small line at the top (channel + topic). Not used: no brand line on screen. */
  brand?: string
  /** Optional tiny brand mark pinned at the far bottom of the frame. */
  brandFooter?: string
  /**
   * The LayerFathom closing card, appended after the last beat (and `tail`). Silent.
   * `true` for the default; or set the closing `line` (default: the tagline), the
   * `handle` (default "@layerfathom", false hides it) and `seconds` (default 3.5).
   */
  outro?: boolean | { line?: string; handle?: string | false; seconds?: number }
  /** Burned-in captions. Off by default (the frame is kept for visuals); pass an object to turn them on. */
  captions?: false | { y?: number; size?: number }
  /** Narration engine settings, read by `npm run studio:narrate`. */
  voice?: {
    engine?: 'chatterbox' | 'kokoro' | 'none'
    voice?: string
    worker?: string
    speed?: number
    /** Chatterbox expressiveness, 0.25..1 (default 0.5; ~0.7 is livelier). Flags --exaggeration / --cfg override. */
    exaggeration?: number
    /** Chatterbox pacing guidance (default 0.5; lower is a little faster and freer). */
    cfg?: number
  }
  beats: Beat[]
  actors: Record<string, ActorSpec>
  links?: Record<string, LinkSpec>
  timeline: Action[]
}

export interface Beat {
  id: string
  /** The narration for this beat, word for word (and the caption, when captions are on). */
  say: string
  /**
   * Pronunciation spelling sent to the voice instead of `say` ("900 milliseconds" for
   * "900 ms"). Same words, spelled for speech; `say` stays the approved text.
   */
  speak?: string
  /** The one highlighted phrase when captions are on (must appear in `say`). */
  key?: string
  keyColor?: string
  /** Draft length used until narration exists (then the audio sets the length). */
  seconds?: number
  /** Minimum length even with narration: keeps a beat on screen longer (an ending linger). */
  hold?: number
  /** Silence after the beat's audio. Default 0.35 s at a sentence end, 0 inside a sentence. */
  gapAfter?: number
  /** Audio edits for this beat's clip (made in review). */
  audio?: { trimStart?: number; trimEnd?: number; volume?: number; file?: string }
  caption?: boolean
}

export interface ActorSpec {
  /** Library component name (see studio/library/CATALOG.md). */
  use: string
  at: Vec
  scale?: number
  /** Visible from frame 0. Default false: actors appear with an `enter` action. */
  visible?: boolean
  /** Stacking: actors with z > 0 draw above travelling chips (e.g. a phone in front). Default 0. */
  z?: number
  props?: Record<string, unknown>
}

export interface LinkSpec {
  from: string
  to: string
  color?: string
  dashed?: boolean
  /** Attach points as offsets from each actor's centre (unscaled px). Default: where the line leaves the actor's box. */
  fromAt?: Vec
  toAt?: Vec
  /** Drawn from frame 0. Default false: links appear with a `draw` action. */
  visible?: boolean
}

interface Timed {
  at: TimeRef
  /**
   * Fan out: run this action once per actor in `targets` (or per link in `links`),
   * each `stagger` seconds after the previous (default 0.12). Replaces `target` / `link`.
   */
  targets?: string[]
  links?: string[]
  stagger?: number
  /** Easing for tweened changes: ease | easeInOut | linear. */
  easing?: 'ease' | 'easeInOut' | 'linear'
}

export type Action =
  /** `from`: fly in from this offset (px) to the actor's place, e.g. [0, 400] rises from below. */
  | (Timed & { do: 'enter'; target: string; style?: 'pop' | 'fade'; from?: Vec; over?: number })
  | (Timed & { do: 'exit'; target: string; over?: number })
  | (Timed & { do: 'move'; target: string; to?: Vec; scale?: number; over?: number })
  | (Timed & { do: 'set'; target: string; props: Record<string, unknown>; over?: number; for?: number })
  | (Timed & { do: 'pulse'; target: string; amount?: number; for?: number })
  | (Timed & { do: 'draw'; link: string; over?: number })
  | (Timed & { do: 'highlight'; link: string; color?: string; until?: TimeRef })
  | (Timed & { do: 'send'; link: string; label: string; color?: string; reverse?: boolean; over?: number; scale?: number })
  | (Timed & {
      do: 'stream'
      link: string
      label: string
      color?: string
      reverse?: boolean
      until: TimeRef
      every: number
      over?: number
      scale?: number
      onArrive?: { badge?: { text: string; color?: string; offset?: Vec }; glow?: string }
    })
  | (Timed & { do: 'badge'; target?: string; link?: string; text: string; color?: string; offset?: Vec; for?: number; until?: TimeRef; scale?: number })
  | (Timed & { do: 'write'; text: string; pos: Vec; color?: string; size?: number; rotate?: number; until?: TimeRef })
  | (Timed & { do: 'recipe'; name: string; args?: Record<string, unknown> })
  /** Whole-screen effect: "rewind" (flashback: blue tint, scanlines, ◀◀) or "flash" (a white blink). */
  | (Timed & { do: 'fx'; kind: 'rewind' | 'flash'; for?: number; color?: string })
  /** A short decaying shake (a slam, an impact). `amount` in px, default 14. */
  | (Timed & { do: 'shake'; target: string; amount?: number; for?: number })
  /**
   * Move the camera over the stage (actors, links, chips; not handwritten titles, fx or the outro).
   * `zoom` 1 = whole frame. Aim with `center` (stage px) or `focus` (an actor). Eases over `over`
   * (default 0.9 s) from wherever the camera was. Default camera: zoom 1, centred.
   */
  | (Timed & { do: 'camera'; zoom?: number; center?: Vec; focus?: string; over?: number })
  /** A sound effect from studio/library/sounds (see CATALOG.md). `volume` default 0.5. */
  | (Timed & { do: 'sfx'; sound: string; volume?: number })

export interface Recipe {
  name: string
  description: string
  /** Parameter name -> what it means. Use as "$name" anywhere in the actions. */
  params: Record<string, string>
  actions: Action[]
}

/** Written by `studio:narrate`: measured clip lengths per beat. */
export interface NarrationManifest {
  engine: string
  voice?: string
  beats: Record<string, { file: string; seconds: number; text: string; hash?: string; continues?: boolean; words?: SpokenWord[] }>
}

/** A spoken word and when it starts, in seconds from the start of its beat's clip (null if the aligner missed it). */
export interface SpokenWord {
  w: string
  t: number | null
}
