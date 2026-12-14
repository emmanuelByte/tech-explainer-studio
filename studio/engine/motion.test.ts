import { describe, expect, it } from 'vitest'
import { compile } from './compile'
import { actorState, cameraState } from './state'
import type { VideoSpec } from './types'

const spec: VideoSpec = {
  id: 't', title: 't', fps: 30,
  beats: [{ id: 'a', say: 'x', seconds: 4 }],
  actors: { box: { use: 'text', at: [540, 960], props: { text: 'hi' } } },
  timeline: [
    { do: 'enter', target: 'box', at: 0, from: [0, 400] },
    { do: 'shake', target: 'box', at: 2 },
    { do: 'camera', at: 1, zoom: 2, focus: 'box' },
    { do: 'camera', at: 3, zoom: 1 },
  ],
}

describe('motion', () => {
  const plan = compile(spec, {})
  it('flies in from the offset and lands on its place', () => {
    expect(actorState(spec, plan, 'box', 0).y).toBeCloseTo(1360)
    expect(actorState(spec, plan, 'box', 30).y).toBeCloseTo(960)
  })
  it('shakes, then settles', () => {
    expect(actorState(spec, plan, 'box', 62).x).not.toBeCloseTo(540)
    expect(actorState(spec, plan, 'box', 80).x).toBeCloseTo(540)
  })
  it('eases the camera in and back out', () => {
    expect(cameraState(spec, plan, 0).zoom).toBe(1)
    expect(cameraState(spec, plan, 60)).toMatchObject({ zoom: 2, cx: 540, cy: 960 })
    expect(cameraState(spec, plan, 119).zoom).toBeCloseTo(1)
  })
})
