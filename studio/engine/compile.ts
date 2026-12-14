import type { Action, Beat, NarrationManifest, Recipe, SpokenWord, TimeRef, VideoSpec } from './types'
import { spokenText } from './narration'
import { MOTION } from '../library/tokens'

/** Default LayerFathom outro length (seconds); the card itself is studio/library/brand/Outro.tsx. */
export const OUTRO_SECONDS = 3.5

export const FORMATS = {
  '9:16': { width: 1080, height: 1920 },
  '16:9': { width: 1920, height: 1080 },
  '1:1': { width: 1080, height: 1080 },
} as const

const WORDS_PER_SECOND = 2.6
/** Pause between sentences. Inside a sentence split across beats there is none. */
const DEFAULT_GAP = 0.35

export interface BeatTiming {
  id: string
  from: number
  to: number
  beat: Beat
  audio?: { file: string; startFrom: number; endAt?: number; volume: number }
  /** Word start times (seconds from the clip start) when narration has them. */
  words?: SpokenWord[]
  /** Seconds trimmed off the clip start (word times shift by this). */
  trimStart: number
}

/** An action with absolute frame times. `start`/`end` bound its effect. */
export type Resolved = Action & { start: number; end: number; untilFrame?: number }

export interface Plan {
  fps: number
  width: number
  height: number
  durationInFrames: number
  /** The LayerFathom outro's frames, when the video has one. */
  outro?: { from: number; to: number; line?: string; handle?: string | false }
  beats: BeatTiming[]
  actions: Resolved[]
}

export const estimateSeconds = (say: string) => Math.max(1.2, say.trim().split(/\s+/).length / WORDS_PER_SECOND + 0.4)

/** Beat lengths: measured narration (after trims) + gap, at least `hold`; before narration, `seconds` or an estimate. */
export function timeBeats(spec: VideoSpec, narration?: NarrationManifest): BeatTiming[] {
  const fps = spec.fps ?? 30
  let t = 0
  return spec.beats.map((beat) => {
    const clip = narration?.beats[beat.id]
    const trimStart = beat.audio?.trimStart ?? 0
    const trimEnd = beat.audio?.trimEnd ?? 0
    const spoken = clip ? Math.max(0.2, clip.seconds - trimStart - trimEnd) : undefined
    // With narration the speech sets the pace (even pauses, no overlaps); `seconds` is only the draft length.
    const seconds =
      spoken !== undefined
        ? Math.max(beat.hold ?? 0, spoken + (beat.gapAfter ?? (clip?.continues ? 0 : DEFAULT_GAP)))
        : (beat.seconds ?? Math.max(beat.hold ?? 0, estimateSeconds(beat.say)))
    const from = Math.round(t * fps)
    t += seconds
    const to = Math.round(t * fps)
    const file = beat.audio?.file ?? clip?.file
    return {
      id: beat.id,
      from,
      to,
      beat,
      words: clip?.words,
      trimStart,
      audio: file
        ? { file, startFrom: Math.round(trimStart * fps), endAt: clip ? Math.round((clip.seconds - trimEnd) * fps) : undefined, volume: beat.audio?.volume ?? 1 }
        : undefined,
    }
  })
}

export class SpecError extends Error {}

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '')
const tokens = (text: string) => text.split(/\s+/).map(norm).filter(Boolean)
const findSeq = (hay: string[], needle: string[], nth: number) => {
  let seen = 0
  for (let i = 0; i + needle.length <= hay.length; i += 1) {
    if (needle.every((n, j) => hay[i + j] === n) && ++seen === nth) return i
  }
  return -1
}

/** Frame where `word` (its `nth` occurrence) is spoken in beat `b`. */
export function wordFrame(b: BeatTiming, word: string, nth: number, fps: number): number {
  const needle = tokens(word)
  if (!needle.length) throw new SpecError(`Empty word in time "${b.id}/${word}".`)
  const spoken = tokens(spokenText(b.beat))
  let i = findSeq(spoken, needle, nth)
  if (i < 0) {
    // the word may be written as in `say` while the voice was given `speak` ("AWS" vs "A W S"): map proportionally
    const said = tokens(b.beat.say)
    const j = findSeq(said, needle, nth)
    if (j < 0) throw new SpecError(`Time "${b.id}/${word}": the word is not in beat "${b.id}".`)
    i = Math.round((j * spoken.length) / Math.max(1, said.length))
  }
  const t = b.words?.[i]?.t
  if (t !== null && t !== undefined && b.words!.length === spoken.length) return Math.round(b.from + Math.max(0, t - b.trimStart) * fps)
  // no word times yet: spread the words evenly over the spoken part of the beat
  return Math.round(b.from + ((b.to - b.from) * 0.9 * i) / Math.max(1, spoken.length))
}

/** Resolve a time reference to a frame. */
export function frameOf(ref: TimeRef, beats: BeatTiming[], fps: number, total: number, base = 0): number {
  if (typeof ref === 'number') return Math.round(base + ref * fps)
  const s = ref.trim()
  const word = s.match(/^([A-Za-z0-9_-]+)\/([^#]+?)(?:#(\d+))?([+-]\d+(?:\.\d+)?)?$/)
  if (word) {
    const b = beats.find((x) => x.id === word[1])
    if (!b) throw new SpecError(`Time "${ref}" names unknown beat "${word[1]}".`)
    return wordFrame(b, word[2], Number(word[3] ?? 1), fps) + Math.round(Number(word[4] ?? 0) * fps)
  }
  const fromEnd = s.match(/^end([+-]\d+(?:\.\d+)?)?$/)
  if (fromEnd) return Math.round(total + Number(fromEnd[1] ?? 0) * fps)
  const m = s.match(/^([A-Za-z0-9_-]+?)(:end|@(\d+(?:\.\d+)?)%)?([+-]\d+(?:\.\d+)?)?$/)
  if (!m) throw new SpecError(`Bad time "${ref}". Use a number of seconds, "beat", "beat+1.5", "beat@50%", "beat:end", "beat/word" or "end-1".`)
  const b = beats.find((x) => x.id === m[1])
  if (!b) throw new SpecError(`Time "${ref}" names unknown beat "${m[1]}".`)
  let f = b.from
  if (m[2] === ':end') f = b.to
  else if (m[3] !== undefined) f = b.from + ((b.to - b.from) * Number(m[3])) / 100
  if (m[4]) f += Number(m[4]) * fps
  return Math.round(f)
}

const substitute = (v: unknown, args: Record<string, unknown>): unknown => {
  if (typeof v === 'string') {
    const whole = v.match(/^\$(\w+)$/)
    if (whole) {
      if (!(whole[1] in args)) throw new SpecError(`Recipe argument "$${whole[1]}" was not given.`)
      return args[whole[1]]
    }
    return v.replace(/\$(\w+)/g, (_, k) => (k in args ? String(args[k]) : `$${k}`))
  }
  if (Array.isArray(v)) return v.map((x) => substitute(x, args))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, substitute(x, args)]))
  return v
}

/** Expand recipe actions into plain actions with absolute frames. */
function expand(actions: Action[], recipes: Record<string, Recipe>, beats: BeatTiming[], fps: number, total: number, base = 0, depth = 0): Resolved[] {
  if (depth > 5) throw new SpecError('Recipes nest more than 5 levels deep.')
  const out: Resolved[] = []
  const at = (ref: TimeRef) => frameOf(ref, beats, fps, total, base)
  for (const a0 of actions) {
    // fan-out: one copy per target / link, staggered
    const many = a0.targets ?? a0.links
    if (many) {
      const key = a0.targets ? 'target' : 'link'
      const step = (a0.stagger ?? 0.12) * fps
      const shifted = many.map((id, i) => {
        const { targets: _t, links: _l, stagger: _s, ...rest } = a0
        void _t; void _l; void _s
        return { ...rest, [key]: id, __shift: Math.round(i * step) } as unknown as Action
      })
      for (const c of shifted) {
        const shift = (c as unknown as { __shift: number }).__shift
        const res = expand([c], recipes, beats, fps, total, base, depth + 1)
        for (const r of res) {
          delete (r as unknown as { __shift?: number }).__shift
          r.start += shift
          r.end += shift
          // relative ends move with the copy; an explicit `until` stays where it was
          if (r.untilFrame !== undefined && !('until' in r && r.until !== undefined)) r.untilFrame += shift
          out.push(r)
        }
      }
      continue
    }
    const a = a0
    if (a.do === 'recipe') {
      const r = recipes[a.name]
      if (!r) throw new SpecError(`Unknown recipe "${a.name}". See studio/library/CATALOG.md.`)
      const missing = Object.keys(r.params).filter((p) => !(p in (a.args ?? {})))
      if (missing.length) throw new SpecError(`Recipe "${a.name}" needs ${missing.map((m) => `"${m}"`).join(', ')}.`)
      const body = substitute(r.actions, a.args ?? {}) as Action[]
      out.push(...expand(body, recipes, beats, fps, total, at(a.at), depth + 1))
      continue
    }
    const start = at(a.at)
    const dur = (s: number | undefined, d: number) => Math.max(1, Math.round((s ?? d) * fps))
    let end = start
    let untilFrame: number | undefined
    switch (a.do) {
      case 'enter':
        end = start + dur(a.over, a.from ? 0.55 : MOTION.enter)
        break
      case 'exit':
        end = start + dur(a.over, MOTION.exit)
        break
      case 'move':
        end = start + dur(a.over, MOTION.move)
        break
      case 'set':
        end = start + (a.over === undefined ? 0 : dur(a.over, MOTION.set))
        if (a.for !== undefined) untilFrame = start + dur(a.for, 1)
        break
      case 'pulse':
        end = start + dur(a.for, 0.4)
        break
      case 'draw':
        end = start + dur(a.over, MOTION.draw)
        break
      case 'highlight':
        untilFrame = a.until === undefined ? total : frameOf(a.until, beats, fps, total, base)
        end = untilFrame
        break
      case 'send':
        end = start + dur(a.over, MOTION.send)
        break
      case 'stream':
        untilFrame = frameOf(a.until, beats, fps, total, base)
        end = untilFrame + dur(a.over, MOTION.send)
        break
      case 'badge':
        untilFrame = a.until !== undefined ? frameOf(a.until, beats, fps, total, base) : start + dur(a.for, MOTION.badgeHold)
        end = untilFrame
        break
      case 'write':
        untilFrame = a.until === undefined ? total : frameOf(a.until, beats, fps, total, base)
        end = untilFrame
        break
      case 'shake':
        end = start + dur(a.for, 0.35)
        break
      case 'camera':
        end = start + dur(a.over, 0.9)
        break
      case 'sfx':
        end = start + 1
        break
      case 'fx':
        end = start + dur(a.for, a.kind === 'rewind' ? 0.9 : 0.25)
        break
    }
    out.push({ ...a, start, end, untilFrame } as Resolved)
  }
  return out
}

export function compile(spec: VideoSpec, recipes: Record<string, Recipe>, narration?: NarrationManifest): Plan {
  const fps = spec.fps ?? 30
  const { width, height } = FORMATS[spec.format ?? '9:16'] ?? FORMATS['9:16']
  const beats = timeBeats(spec, narration)
  const last = beats.length ? beats[beats.length - 1].to : 0
  const story = Math.max(1, last + Math.round((spec.tail ?? 0) * fps))
  // "end" in the timeline means the end of the story, not of the outro.
  const actions = expand(spec.timeline, recipes, beats, fps, story).sort((a, b) => a.start - b.start)
  const o = spec.outro === true ? {} : spec.outro || undefined
  const outro = o ? { from: story, to: story + Math.round((o.seconds ?? OUTRO_SECONDS) * fps), line: o.line, handle: o.handle } : undefined
  return { fps, width, height, durationInFrames: outro ? outro.to : story, outro, beats, actions }
}
