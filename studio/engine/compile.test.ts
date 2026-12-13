import { describe, expect, it } from 'vitest'
import { SpecError, compile, frameOf, timeBeats } from './compile'
import type { Recipe, VideoSpec } from './types'

const base = (over: Partial<VideoSpec> = {}): VideoSpec => ({
  id: 't',
  title: 't',
  format: '9:16',
  beats: [
    { id: 'a', say: 'one two three', seconds: 2 },
    { id: 'b', say: 'four five', seconds: 3 },
  ],
  actors: { x: { use: 'server', at: [0, 0] }, y: { use: 'database', at: [100, 0] } },
  links: { xy: { from: 'x', to: 'y' } },
  timeline: [],
  ...over,
})

describe('beat timing', () => {
  it('uses fixed seconds, then measured audio minus trims plus gap, then an estimate', () => {
    const spec = base({
      beats: [
        { id: 'fixed', say: 'x', seconds: 2 },
        { id: 'spoken', say: 'y', seconds: 9, audio: { trimStart: 0.5, trimEnd: 0.25 }, gapAfter: 0.25 },
        { id: 'guess', say: 'one two three four five six seven eight nine ten eleven twelve thirteen' },
      ],
    })
    const beats = timeBeats(spec, { engine: 'chatterbox', beats: { spoken: { file: 'audio/spoken.wav', seconds: 3, text: 'y' } } })
    expect(beats.map((b) => [b.from, b.to])).toEqual([
      [0, 60],
      [60, 135],
      [135, 135 + Math.round(5.4 * 30)],
    ])
    expect(beats[1].audio).toEqual({ file: 'audio/spoken.wav', startFrom: 15, endAt: 83, volume: 1 })
  })

  it('lets narration set the pace: no gap inside a sentence, hold as a minimum', () => {
    const spec = base({ beats: [{ id: 'a', say: 'x…', seconds: 2 }, { id: 'b', say: 'y.', seconds: 2 }, { id: 'c', say: 'z.', hold: 3 }] })
    const clip = (seconds: number, continues = false) => ({ file: 'f.wav', seconds, text: '', continues })
    const beats = timeBeats(spec, { engine: 'chatterbox', beats: { a: clip(3, true), b: clip(1), c: clip(1) } })
    expect(beats.map((b) => [b.from, b.to])).toEqual([[0, 90], [90, 131], [131, 221]])
  })

  it('accumulates in seconds so rounding never drifts', () => {
    const secs = [3.33, 2.67, 2.33, 2.67, 2.33, 2.5, 2.83, 3.0, 3.67, 4.67]
    const beats = timeBeats(base({ beats: secs.map((s, i) => ({ id: `b${i}`, say: 'x', seconds: s })) }))
    expect(beats.map((b) => b.from)).toEqual([0, 100, 180, 250, 330, 400, 475, 560, 650, 760])
    expect(beats[beats.length - 1].to).toBe(900)
  })
})

describe('time references', () => {
  const beats = timeBeats(base())
  const at = (r: string | number, b = 0) => frameOf(r, beats, 30, 150, b)
  it('resolves every form', () => {
    expect(at('a')).toBe(0)
    expect(at('b')).toBe(60)
    expect(at('b+1.5')).toBe(105)
    expect(at('b-0.5')).toBe(45)
    expect(at('b@50%')).toBe(105)
    expect(at('a:end')).toBe(60)
    expect(at('b:end-1')).toBe(120)
    expect(at('end')).toBe(150)
    expect(at('end-1')).toBe(120)
    expect(at(2, 10)).toBe(70)
  })
  it('names the problem', () => {
    expect(() => at('nope')).toThrow(/unknown beat "nope"/)
    expect(() => at('a + 1')).toThrow(SpecError)
  })
})

describe('recipes', () => {
  const r: Recipe = {
    name: 'ping',
    description: 'd',
    params: { link: 'l', what: 'w', until: 'u' },
    actions: [
      { do: 'send', at: 0.5, link: '$link', label: 'GET $what' },
      { do: 'stream', at: 1, link: '$link', label: '$what', every: 0.5, until: '$until' },
    ],
  }
  it('substitutes arguments and offsets numeric times from the recipe start', () => {
    const plan = compile(base({ timeline: [{ do: 'recipe', at: 'b', name: 'ping', args: { link: 'xy', what: 42, until: 'b:end' } }] }), { ping: r })
    const [send, stream] = plan.actions
    expect(send).toMatchObject({ do: 'send', link: 'xy', label: 'GET 42', start: 75 })
    expect(stream).toMatchObject({ do: 'stream', label: 42, start: 90, untilFrame: 150 })
  })
  it('requires every parameter', () => {
    expect(() => compile(base({ timeline: [{ do: 'recipe', at: 0, name: 'ping', args: { link: 'xy' } }] }), { ping: r })).toThrow(/needs "what", "until"/)
  })
})

describe('fan-out and word cues', () => {
  it('expands targets with a stagger and keeps relative ends with each copy', () => {
    const spec = base({ timeline: [{ do: 'set', at: 1, targets: ['x', 'y'], stagger: 0.5, props: { glow: 'red' }, for: 1 } as never] })
    const plan = compile(spec, {})
    expect(plan.actions.map((a) => [('target' in a && a.target) || '', a.start, a.untilFrame])).toEqual([
      ['x', 30, 60],
      ['y', 45, 75],
    ])
  })

  it('pins "beat/word" to the aligned word time, and spreads words evenly before narration', () => {
    const spec = base({ beats: [{ id: 'names', say: 'Slack. Zoom. Jira.', seconds: 3 }] })
    const draft = compile(spec, {})
    expect(frameOf('names/Jira', draft.beats, 30, draft.durationInFrames)).toBe(Math.round((90 * 0.9 * 2) / 3))
    const words = [{ w: 'Slack.', t: 0.1 }, { w: 'Zoom.', t: 0.9 }, { w: 'Jira.', t: 1.6 }]
    const voiced = compile(spec, {}, { engine: 'chatterbox', beats: { names: { file: 'f.wav', seconds: 2.2, text: '', words } } })
    expect(frameOf('names/zoom+0.1', voiced.beats, 30, voiced.durationInFrames)).toBe(30)
    expect(() => frameOf('names/Figma', voiced.beats, 30, voiced.durationInFrames)).toThrow(SpecError)
  })
})
