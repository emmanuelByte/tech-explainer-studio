import { describe, expect, it } from 'vitest'
import { compile } from './compile'
import type { VideoSpec } from './types'

const spec = (outro?: VideoSpec['outro']): VideoSpec => ({
  id: 't', title: 't', fps: 30, tail: 1, outro,
  beats: [{ id: 'a', say: 'x', seconds: 2 }],
  actors: {}, timeline: [{ do: 'pulse', target: 'n', at: 'end-1' } as never],
})

describe('outro', () => {
  it('is appended after the story; "end" still means the end of the story', () => {
    const p = compile(spec(true), {})
    expect(p.outro).toMatchObject({ from: 90, to: 195 })
    expect(p.durationInFrames).toBe(195)
    expect(p.actions[0].start).toBe(60)
  })
  it('is absent by default and takes custom seconds', () => {
    expect(compile(spec(), {}).outro).toBeUndefined()
    expect(compile(spec({ seconds: 4, line: 'Hi' }), {}).outro).toMatchObject({ from: 90, to: 210, line: 'Hi' })
  })
})
