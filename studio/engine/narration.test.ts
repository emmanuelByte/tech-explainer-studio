import { describe, expect, it } from 'vitest'
import { cutFrames, takeGroups, takeText } from './narration'

const b = (id: string, say: string) => ({ id, say })

describe('narration takes', () => {
  it('groups beats until a sentence ends', () => {
    const beats = [b('a', 'Your page takes 900 ms.'), b('b', 'Almost all of it is one query…'), b('c', 'asked 40,000 times.'), b('d', 'Read the database…'), b('e', '…then save a copy.'), b('f', 'trailing')]
    expect(takeGroups(beats).map((g) => g.map((x) => x.id))).toEqual([['a'], ['b', 'c'], ['d', 'e'], ['f']])
  })
  it('joins the text for one natural sentence and counts words per beat', () => {
    expect(takeText([b('d', 'Read the database…'), b('e', '…then save a copy.')])).toEqual({ text: 'Read the database, then save a copy.', wordCounts: [3, 4] })
    expect(takeText([{ id: 'x', say: '900 ms…', speak: '900 milliseconds…' }, b('y', 'gone.')]).text).toBe('900 milliseconds, gone.')
  })
  it('cuts halfway between words on whole frames, with a fallback', () => {
    const words = [{ start: 0, end: 0.4 }, { start: 0.5, end: 1.0 }, { start: 1.4, end: 2.0 }]
    expect(cutFrames(words, [2, 1], 2.1, 30)).toEqual([36])
    expect(cutFrames([{ start: null, end: null }, { start: null, end: null }], [1, 1], 2, 30)).toEqual([30])
  })
})
