import type { Beat } from './types'

/**
 * Narration takes. A sentence that runs across several beats is recorded in ONE
 * take (so the voice keeps its intonation) and then split at the word boundaries
 * between beats. A beat ends a take when its text ends a sentence (. ? !) and
 * does not trail off with "…".
 */

export const spokenText = (b: Beat) => (b.speak ?? b.say).trim()

const endsSentence = (text: string) => /[.?!]["')\]]*$/.test(text) && !/(…|\.\.\.)$/.test(text)

/** Consecutive beats that are spoken as one take. */
export function takeGroups(beats: Beat[]): Beat[][] {
  const groups: Beat[][] = []
  let cur: Beat[] = []
  for (const b of beats) {
    cur.push(b)
    if (endsSentence(spokenText(b))) {
      groups.push(cur)
      cur = []
    }
  }
  if (cur.length) groups.push(cur)
  return groups
}

const stripEllipses = (t: string) => t.replace(/^(…|\.\.\.)\s*/, '').replace(/\s*(…|\.\.\.)$/, '')

/** The text sent to the voice for a take, and how many words each beat contributes. */
export function takeText(group: Beat[]): { text: string; wordCounts: number[] } {
  const parts = group.map((b) => stripEllipses(spokenText(b)))
  const text = parts
    .map((p, i) => {
      const trailing = i < parts.length - 1 && /(…|\.\.\.)$/.test(spokenText(group[i]))
      return trailing && !/[,;:]$/.test(p) ? `${p},` : p
    })
    .join(' ')
  return { text, wordCounts: parts.map((p) => p.split(/\s+/).filter(Boolean).length) }
}

export interface WordTime {
  start: number | null
  end: number | null
}

/**
 * Where to cut a take between beats, in whole frames from the start of the take,
 * so the pieces play back to back without a gap. Cuts land halfway between the
 * last word of one beat and the first word of the next; words the aligner missed
 * fall back to a share proportional to word count.
 */
export function cutFrames(words: WordTime[], wordCounts: number[], takeSeconds: number, fps: number): number[] {
  const total = wordCounts.reduce((a, b) => a + b, 0)
  const cuts: number[] = []
  let k = 0
  for (let i = 0; i < wordCounts.length - 1; i += 1) {
    k += wordCounts[i]
    const end = words[k - 1]?.end
    const start = words[k]?.start
    const t = end != null && start != null && start >= end ? (end + start) / 2 : (takeSeconds * k) / Math.max(1, total)
    const prev = cuts.length ? cuts[cuts.length - 1] : 0
    cuts.push(Math.max(prev + 1, Math.round(t * fps)))
  }
  return cuts
}
