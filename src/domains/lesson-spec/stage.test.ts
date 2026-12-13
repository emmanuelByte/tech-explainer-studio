import { describe, expect, it } from 'vitest'
import { actorEntryFrames, actorStateChanges, contrastRatio, STAGE_PALETTE, STAGE_SURFACE, type ScheduledStageAction } from './stage'
import { APP_UI_ROOM, layoutAppUi } from './appUi'
import type { SpecStageActor, SpecUiElement } from './types'
import { validateLessonSpec } from './validate'

const actors: SpecStageActor[] = [
  {
    id: 'app', kind: 'app-screen', slot: 'top-left', title: 'Orbit', initialState: 'locked',
    states: { locked: { label: 'Locked' }, 'signed-in': { label: 'Signed in' }, relogin: { label: 'Sign in again', tone: 'danger' } },
  },
  {
    id: 'refresh', kind: 'credential-card', slot: 'top-right', title: 'Refresh credential', initialState: 'stored',
    states: { stored: { label: 'Stored' }, invalid: { label: 'Invalidated', tone: 'attention' }, replacement: { label: 'Replacement', tone: 'renewal' } },
  },
]

describe('persistent stage actions', () => {
  it('reduces normal changes and credential rotation in chronological order', () => {
    const actions: ScheduledStageAction[] = [
      { frame: 30, endFrame: 90, action: { id: 'sign-in', kind: 'set-state', target: 'app', state: 'signed-in' } },
      { frame: 60, endFrame: 90, action: { id: 'rotate', kind: 'rotate-credential', target: 'refresh', state: 'invalid', replacement: 'app', replacementState: 'relogin' } },
    ]
    expect(actorStateChanges(actors, actions).get('app')).toEqual([
      { frame: 0, state: 'locked' }, { frame: 30, state: 'signed-in' }, { frame: 60, state: 'relogin' },
    ])
    expect(actorStateChanges(actors, actions).get('refresh')).toEqual([
      { frame: 0, state: 'stored' }, { frame: 60, state: 'invalid' },
    ])
  })

  it('rejects an action state not declared by its target actor', () => {
    const spec = {
      version: 1, id: 'stage-check', title: 'Stage check', actors, nodes: [], edges: [],
      scenes: [{ id: 'one', title: 'One', narration: 'A state changes.', actions: [{ id: 'bad', kind: 'set-state', target: 'app', state: 'missing' }] }],
    }
    expect(validateLessonSpec(spec).some((issue) => issue.path === 'scenes[0].actions[0].state')).toBe(true)
  })
})

describe('actor entrance', () => {
  it('enters just before first use, never before the stage starts', () => {
    const actions: ScheduledStageAction[] = [
      { frame: 200, endFrame: 400, action: { id: 'ping', kind: 'send', from: 'app', to: 'refresh' } },
      { frame: 300, endFrame: 400, action: { id: 'later', kind: 'set-state', target: 'refresh', state: 'invalid' } },
    ]
    const entry = actorEntryFrames(actors, actions, 90)
    expect(entry.get('app')).toBeLessThan(200)
    expect(entry.get('app')).toBeGreaterThanOrEqual(90)
    expect(entry.get('refresh')).toBe(entry.get('app'))
    expect(actorEntryFrames(actors, [], 90).get('app')).toBe(90)
  })
})

describe('stage palette contrast', () => {
  it('keeps alert borders at 3:1 against the scene background', () => {
    for (const bg of ['#0b1020', '#0d0f14']) for (const tone of ['attention', 'danger'] as const) expect(contrastRatio(STAGE_PALETTE.dark[tone].accent, bg)).toBeGreaterThanOrEqual(3)
  })
  const MIN = 4.5
  const tones = Object.keys(STAGE_PALETTE.dark) as Array<keyof typeof STAGE_PALETTE.dark>
  it.each(['dark', 'light'] as const)('keeps every %s-surface tone readable', (surface) => {
    for (const tone of tones) {
      const { accent, fill } = STAGE_PALETTE[surface][tone]
      expect(contrastRatio(accent, fill), `${surface}/${tone} badge`).toBeGreaterThanOrEqual(MIN)
      expect(contrastRatio(accent, STAGE_SURFACE[surface].panel), `${surface}/${tone} on panel`).toBeGreaterThanOrEqual(MIN)
    }
    // Non-text UI (panel edge, alert borders) needs 3:1 against the scene background and the panel.
    for (const bg of ['#0b1020', '#0d0f14']) expect(contrastRatio(STAGE_SURFACE.dark.edge, bg)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(STAGE_SURFACE[surface].ink, STAGE_SURFACE[surface].panel)).toBeGreaterThanOrEqual(7)
  })
})

describe('app screen ui', () => {
  const login: SpecUiElement[] = [
    { kind: 'banner', text: 'Password prompt #1', tone: 'attention' },
    { kind: 'field', label: 'Email', value: 'ada@orbit.app' },
    { kind: 'field', label: 'Password', value: 'password', masked: true },
    { kind: 'button', label: 'Sign in' },
  ]
  it('stacks elements without overlap and within the phone screen', () => {
    const { rows, height } = layoutAppUi(login)
    rows.slice(1).forEach((row, i) => expect(row.top).toBeGreaterThan(rows[i].top + rows[i].height))
    expect(height).toBeLessThanOrEqual(APP_UI_ROOM)
  })
  it('rejects a ui on a non-app actor and a screen that cannot fit', () => {
    const spec = (kind: string, ui: SpecUiElement[]) => ({
      version: 1, id: 'x', title: 'X', nodes: [], edges: [],
      actors: [{ id: 'a', kind, slot: 'top-left', title: 'A', states: { s: { label: 'S', ui } }, initialState: 's' }],
      scenes: [{ id: 's1', title: 'S', narration: 'Hello there.', durationSeconds: 5, actions: [{ id: 'go', kind: 'set-state', target: 'a', state: 's' }] }],
    })
    expect(JSON.stringify(validateLessonSpec(spec('service-panel', login)))).toContain('Only app-screen')
    expect(JSON.stringify(validateLessonSpec(spec('app-screen', [...login, ...login])))).toContain('Too many elements')
  })
})
