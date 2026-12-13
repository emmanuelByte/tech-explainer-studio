import { DEFAULT_TRANSFORM, type Connector, type ConnectorPort, type Keyframe, type Layer } from '../../types'
import { baseLayer, staticKeyframe, type BuildContext } from './layerKit'
import { appUiLayers } from './appUi'
import { STAGE_PALETTE, STAGE_SURFACE, contrastRatio, type StageSurface } from './palette'
import type { SpecStageAction, SpecStageActor, StageTone } from './types'

export { STAGE_PALETTE, STAGE_SURFACE, contrastRatio }

/** An action after the compiler has tied it to a deterministic composition frame. */
export interface ScheduledStageAction {
  action: SpecStageAction
  frame: number
  endFrame: number
}

interface Point { x: number; y: number }

const FADE_FRAMES = 10
/** An actor appears this many frames before the first action that involves it. */
const ENTRY_LEAD_FRAMES = 14
const SPOTLIGHT_MOVE_FRAMES = 22
const CONNECTOR_DRAW_FRAMES = 18
const CONNECTOR_HOLD_FRAMES = 44

/** A second channel beside colour, so state never relies on hue alone. */
const TONE_GLYPH: Partial<Record<StageTone, string>> = { positive: '✓ ', attention: '! ', danger: '✕ ' }
/** Only alert tones spend the accent on the whole panel edge (60-30-10); others keep the neutral edge. */
const ALERT_TONES: StageTone[] = ['attention', 'danger']

function toneColors(tone: StageTone = 'neutral', surface: StageSurface = 'dark') {
  return STAGE_PALETTE[surface][tone]
}

/** Slots are semantic; this is the only place their portrait/landscape geometry lives. */
export function stageSlotPoint(ctx: BuildContext, slot: SpecStageActor['slot']): Point {
  const { frame } = ctx
  const portrait = frame.orientation === 'portrait'
  const u = frame.unit
  const portraitSlots: Record<SpecStageActor['slot'], Point> = {
    'top-left': { x: -250 * u, y: -430 * u },
    'top-right': { x: 250 * u, y: -430 * u },
    middle: { x: 0, y: -95 * u },
    'bottom-left': { x: -250 * u, y: 190 * u },
    'bottom-right': { x: 250 * u, y: 190 * u },
    footer: { x: 0, y: 450 * u },
  }
  const landscapeSlots: Record<SpecStageActor['slot'], Point> = {
    'top-left': { x: -540 * u, y: -220 * u },
    'top-right': { x: 540 * u, y: -220 * u },
    middle: { x: 0, y: -20 * u },
    'bottom-left': { x: -540 * u, y: 250 * u },
    'bottom-right': { x: 540 * u, y: 250 * u },
    footer: { x: 0, y: 340 * u },
  }
  return (portrait ? portraitSlots : landscapeSlots)[slot]
}

function actorSize(ctx: BuildContext, kind: SpecStageActor['kind']) {
  const u = ctx.frame.unit
  if (kind === 'app-screen') return { width: 350 * u, height: 380 * u }
  if (kind === 'lifetime-bars') return { width: 500 * u, height: 210 * u }
  return { width: 400 * u, height: 230 * u }
}

function actorStates(actor: SpecStageActor) {
  const declared = actor.states ?? {}
  if (!Object.keys(declared).length) return { default: { label: actor.title, lines: actor.lines, tone: 'neutral' as const } }
  return declared
}

/** Pure: an actor enters just before its first action; unused actors enter with the stage. */
export function actorEntryFrames(actors: SpecStageActor[], actions: ScheduledStageAction[], stageStart: number) {
  const entry = new Map<string, number>()
  for (const actor of actors) entry.set(actor.id, Number.POSITIVE_INFINITY)
  for (const { action, frame } of actions) {
    for (const id of [action.from, action.to, action.target, action.replacement]) {
      if (id && entry.has(id)) entry.set(id, Math.min(entry.get(id)!, frame))
    }
  }
  for (const actor of actors) if (actor.spotlight) entry.set(actor.id, Number.NEGATIVE_INFINITY)
  for (const [id, frame] of entry) entry.set(id, Number.isFinite(frame) ? Math.max(stageStart, frame - ENTRY_LEAD_FRAMES) : stageStart)
  return entry
}

/** Pure state reduction shared by rendering and its tests. */
export function actorStateChanges(actors: SpecStageActor[], actions: ScheduledStageAction[]) {
  const result = new Map<string, Array<{ frame: number; state: string }>>()
  for (const actor of actors) result.set(actor.id, [{ frame: 0, state: actor.initialState ?? Object.keys(actorStates(actor))[0] }])
  const set = (id: string | undefined, frame: number, state: string | undefined) => {
    if (id && state && result.has(id)) result.get(id)!.push({ frame, state })
  }
  for (const event of [...actions].sort((a, b) => a.frame - b.frame || a.action.id.localeCompare(b.action.id))) {
    const { action, frame } = event
    if (action.kind === 'rotate-credential') {
      set(action.target, frame, action.state)
      set(action.replacement, frame, action.replacementState)
    } else if (action.kind !== 'send') {
      set(action.target, frame, action.state)
    }
  }
  for (const changes of result.values()) changes.sort((a, b) => a.frame - b.frame)
  return result
}

function stateKeyframes(start: number, end: number, state: string, changes: Array<{ frame: number; state: string }>): Keyframe[] {
  const initial = changes[0]?.state === state ? 1 : 0
  const frames: Keyframe[] = [{ frame: start, easing: 'linear', props: { ...DEFAULT_TRANSFORM, opacity: initial } }]
  let current = changes[0]?.state
  for (const change of changes.slice(1)) {
    const at = Math.max(start, Math.min(end - 1, change.frame))
    if (current === state) frames.push({ frame: at, easing: 'ease-in', props: { ...DEFAULT_TRANSFORM, opacity: 1 } }, { frame: Math.min(end, at + FADE_FRAMES), easing: 'ease-in', props: { ...DEFAULT_TRANSFORM, opacity: 0 } })
    if (change.state === state) frames.push({ frame: at, easing: 'ease-out', props: { ...DEFAULT_TRANSFORM, opacity: 0 } }, { frame: Math.min(end, at + FADE_FRAMES), easing: 'ease-out', props: { ...DEFAULT_TRANSFORM, opacity: 1 } })
    current = change.state
  }
  return frames
}

/** Hero opening position and size: large and centred, then a glide into the slot. */
function spotlightKeyframes(ctx: BuildContext, slot: Point, start: number, end: number, leaveFrame: number): Keyframe[] {
  const portrait = ctx.frame.orientation === 'portrait'
  const u = ctx.frame.unit
  const hero = { x: 0, y: (portrait ? -170 : -40) * u, scale: portrait ? 1.55 : 1.3 }
  const moveEnd = Math.max(start + FADE_FRAMES + 1, Math.min(end, leaveFrame))
  const moveStart = Math.max(start + FADE_FRAMES, moveEnd - SPOTLIGHT_MOVE_FRAMES)
  return [
    { frame: start, easing: 'ease-out', props: { ...DEFAULT_TRANSFORM, ...hero, opacity: 0, scale: hero.scale * 0.94 } },
    { frame: Math.min(end, start + FADE_FRAMES), easing: 'spring', props: { ...DEFAULT_TRANSFORM, ...hero } },
    { frame: moveStart, easing: 'ease-in-out', props: { ...DEFAULT_TRANSFORM, ...hero } },
    { frame: moveEnd, easing: 'ease-out', props: { ...DEFAULT_TRANSFORM, x: slot.x, y: slot.y, scale: 1 } },
  ]
}

function actorLayers(ctx: BuildContext, actor: SpecStageActor, changes: Array<{ frame: number; state: string }>, start: number, end: number, leaveSpotlight?: number): Layer[] {
  const { theme, frame } = ctx
  const size = actorSize(ctx, actor.kind)
  const inset = actor.kind === 'app-screen' ? 22 * frame.unit : 0
  const point = stageSlotPoint(ctx, actor.slot)
  const id = `stage_${actor.id}`
  const timing = { startFrame: start, endFrame: end }
  const surface: StageSurface = actor.kind === 'app-screen' ? 'light' : 'dark'
  const { panel: panelFill, ink: panelText, edge: panelEdge } = STAGE_SURFACE[surface]
  const group = baseLayer(theme, 'group', {
    id, name: actor.title, width: size.width, height: size.height, ...timing,
    keyframes: leaveSpotlight === undefined
      ? [
          { frame: start, easing: 'ease-out', props: { ...DEFAULT_TRANSFORM, x: point.x, y: point.y, opacity: 0, scale: 0.94 } },
          { frame: Math.min(end, start + FADE_FRAMES), easing: 'spring', props: { ...DEFAULT_TRANSFORM, x: point.x, y: point.y } },
        ]
      : spotlightKeyframes(ctx, point, start, end, leaveSpotlight),
  })
  const layers: Layer[] = [
    group,
    baseLayer(theme, 'rectangle', {
      id: `${id}__panel`, name: `${actor.title} panel`, parentId: id, width: size.width, height: size.height,
      fillColor: panelFill, strokeEnabled: true, strokeColor: panelEdge, strokeWidth: 2, borderRadius: actor.kind === 'app-screen' ? 36 : 20,
      ...timing, keyframes: staticKeyframe(start, 0, 0),
    }),
    baseLayer(theme, 'text', {
      id: `${id}__title`, name: `${actor.title} title`, parentId: id, text: actor.title, width: size.width - 40 * frame.unit, height: 40 * frame.unit,
      fontSize: 25 * frame.unit, fontWeight: '700', textColor: panelText, textAlign: 'left', ...timing,
      keyframes: staticKeyframe(start, 0, -size.height / 2 + 34 * frame.unit + inset),
    }),
  ]
  if (actor.kind === 'app-screen') {
    layers.push(baseLayer(theme, 'rectangle', {
      id: `${id}__notch`, name: `${actor.title} device notch`, parentId: id, width: 78 * frame.unit, height: 14 * frame.unit,
      fillColor: '#050A16', borderRadius: 8 * frame.unit, ...timing, keyframes: staticKeyframe(start, 0, -size.height / 2 + 18 * frame.unit),
    }))
  }
  const states = actorStates(actor)
  for (const [state, content] of Object.entries(states)) {
    const colors = toneColors(content.tone, surface)
    const stateGroupId = `${id}__state_${state}`
    const text = (content.lines ?? actor.lines ?? []).join('\n')
    layers.push(
      baseLayer(theme, 'group', { id: stateGroupId, name: `${actor.title}: ${content.label}`, parentId: id, width: size.width, height: size.height, ...timing, keyframes: stateKeyframes(start, end, state, changes) }),
      ...(ALERT_TONES.includes(content.tone ?? 'neutral') ? [
      baseLayer(theme, 'rectangle', {
        id: `${stateGroupId}__edge`, name: `${content.label} edge`, parentId: stateGroupId, width: size.width, height: size.height,
        fillType: 'none', strokeEnabled: true, strokeColor: colors.accent, strokeWidth: 3, borderRadius: actor.kind === 'app-screen' ? 36 : 20,
        ...timing, keyframes: staticKeyframe(start, 0, 0),
      })
      ] : []),
      ...(actor.kind === 'app-screen' && content.ui?.length
        ? appUiLayers(ctx, stateGroupId, content.ui, size, 92 * frame.unit, timing, start)
        : [
      baseLayer(theme, 'rectangle', {
        id: `${stateGroupId}__badge`, name: `${content.label} badge`, parentId: stateGroupId, width: size.width - 44 * frame.unit, height: 38 * frame.unit,
        fillColor: colors.fill, strokeEnabled: true, strokeColor: colors.accent, strokeWidth: 2, borderRadius: 12, ...timing,
        keyframes: staticKeyframe(start, 0, -size.height / 2 + 84 * frame.unit + inset),
      }),
      baseLayer(theme, 'text', {
        id: `${stateGroupId}__label`, name: `${content.label} label`, parentId: stateGroupId, text: `${TONE_GLYPH[content.tone ?? 'neutral'] ?? ''}${content.label.toUpperCase()}`, width: size.width - 66 * frame.unit, height: 28 * frame.unit,
        fontFamily: theme.typography.mono, fontSize: 16 * frame.unit, fontWeight: '700', textColor: colors.accent, textAlign: 'center', ...timing,
        keyframes: staticKeyframe(start, 0, -size.height / 2 + 84 * frame.unit + inset),
      }),
      baseLayer(theme, 'text', {
        id: `${stateGroupId}__details`, name: `${content.label} details`, parentId: stateGroupId, text, width: size.width - 52 * frame.unit, height: size.height - 145 * frame.unit - inset,
        fontFamily: actor.kind === 'credential-card' || actor.kind === 'kv-table' ? theme.typography.mono : theme.typography.sans,
        fontSize: 20 * frame.unit, fontWeight: '600', lineHeight: 1.45, textColor: panelText, textAlign: 'left', ...timing,
        keyframes: staticKeyframe(start, 0, 34 * frame.unit + inset / 2),
      })
        ]),
    )
  }
  return layers
}

function actionChipLayers(ctx: BuildContext, event: ScheduledStageAction, actorById: Map<string, SpecStageActor>, start: number): Layer[] {
  const { action } = event
  if (!action.label) return []
  const from = action.from ? actorById.get(action.from) : action.target ? actorById.get(action.target) : undefined
  const to = action.to ? actorById.get(action.to) : action.target ? actorById.get(action.target) : undefined
  if (!from || !to) return []
  const fromPoint = stageSlotPoint(ctx, from.slot)
  const toPoint = stageSlotPoint(ctx, to.slot)
  const end = Math.min(event.endFrame - 1, event.frame + 28)
  if (end <= event.frame) return []
  const { theme, frame } = ctx
  const colors = toneColors(action.tone ?? (action.kind === 'revoke' ? 'danger' : action.kind === 'rotate-credential' ? 'renewal' : 'request'))
  const id = `stage_action_${action.id}`
  const shown = (x: number, y: number, opacity = 1) => ({ ...DEFAULT_TRANSFORM, x, y, opacity })
  return [
    baseLayer(theme, 'group', {
      id, name: action.label, width: Math.min(250 * frame.unit, Math.max(130 * frame.unit, action.label.length * 12 * frame.unit)), height: 44 * frame.unit,
      startFrame: start, endFrame: event.endFrame,
      keyframes: [
        { frame: start, easing: 'linear', props: shown(fromPoint.x, fromPoint.y, 0) },
        { frame: event.frame, easing: 'ease-out', props: shown(fromPoint.x, fromPoint.y, 0) },
        { frame: event.frame + 3, easing: 'ease-out', props: shown(fromPoint.x, fromPoint.y) },
        { frame: end - 3, easing: 'ease-in-out', props: shown(toPoint.x, toPoint.y) },
        { frame: end, easing: 'ease-in', props: shown(toPoint.x, toPoint.y, 0) },
      ],
    }),
    baseLayer(theme, 'rectangle', {
      id: `${id}__pill`, name: `${action.label} pill`, parentId: id, width: Math.min(250 * frame.unit, Math.max(130 * frame.unit, action.label.length * 12 * frame.unit)), height: 44 * frame.unit,
      fillColor: colors.fill, strokeEnabled: true, strokeColor: colors.accent, strokeWidth: 2, borderRadius: 999,
      startFrame: start, endFrame: event.endFrame, keyframes: staticKeyframe(start, 0, 0),
    }),
    baseLayer(theme, 'text', {
      id: `${id}__text`, name: `${action.label} text`, parentId: id, text: action.label, width: Math.min(230 * frame.unit, Math.max(110 * frame.unit, action.label.length * 12 * frame.unit)), height: 28 * frame.unit,
      fontFamily: theme.typography.mono, fontSize: 15 * frame.unit, fontWeight: '700', textColor: colors.accent, textAlign: 'center',
      startFrame: start, endFrame: event.endFrame, keyframes: staticKeyframe(start, 0, 0),
    }),
  ]
}

function portsBetween(ctx: BuildContext, from: SpecStageActor, to: SpecStageActor): { sourcePort: ConnectorPort; targetPort: ConnectorPort } {
  const a = stageSlotPoint(ctx, from.slot)
  const b = stageSlotPoint(ctx, to.slot)
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? { sourcePort: 'right', targetPort: 'left' } : { sourcePort: 'left', targetPort: 'right' }
  return dy >= 0 ? { sourcePort: 'bottom', targetPort: 'top' } : { sourcePort: 'top', targetPort: 'bottom' }
}

/** Sends and credential rotations draw a real arrow between their actors, pulse, then fade. */
export function stageConnectors(ctx: BuildContext, actors: SpecStageActor[], actions: ScheduledStageAction[]): Connector[] {
  const actorById = new Map(actors.map((actor) => [actor.id, actor]))
  const connectors: Connector[] = []
  for (const event of actions) {
    const { action } = event
    const fromId = action.kind === 'send' ? action.from : action.kind === 'rotate-credential' ? action.target : undefined
    const toId = action.kind === 'send' ? action.to : action.kind === 'rotate-credential' ? action.replacement : undefined
    const from = fromId ? actorById.get(fromId) : undefined
    const to = toId ? actorById.get(toId) : undefined
    if (!from || !to || from.id === to.id) continue
    const colors = toneColors(action.tone ?? (action.kind === 'rotate-credential' ? 'renewal' : 'request'))
    const drawEnd = Math.min(event.endFrame - 1, event.frame + CONNECTOR_DRAW_FRAMES)
    connectors.push({
      id: `stage_arrow_${action.id}`,
      sourceLayerId: `stage_${from.id}`,
      targetLayerId: `stage_${to.id}`,
      ...portsBetween(ctx, from, to),
      routing: 'bezier',
      lineStyle: 'solid',
      arrowStart: false,
      arrowEnd: true,
      color: colors.accent,
      strokeWidth: 5,
      drawStartFrame: event.frame,
      drawEndFrame: drawEnd,
      hideFrame: Math.min(event.endFrame, drawEnd + CONNECTOR_HOLD_FRAMES),
      pulseStartFrame: drawEnd,
      pulseEndFrame: Math.min(event.endFrame, drawEnd + CONNECTOR_HOLD_FRAMES),
      sketchEnabled: ctx.theme.sketch.connectors,
      sketchRoughness: ctx.theme.sketch.roughness,
    })
  }
  return connectors
}

/** Compiles generic actors, each appearing at its first use, and semantic action feedback into ordinary project layers. */
export function stageLayers(ctx: BuildContext, actors: SpecStageActor[], actions: ScheduledStageAction[], start: number, end: number): Layer[] {
  if (!actors.length) return []
  const changes = actorStateChanges(actors, actions)
  const entry = actorEntryFrames(actors, actions, start)
  const actorById = new Map(actors.map((actor) => [actor.id, actor]))
  // Top-level layers stack first-on-top, so travelling chips go first to pass over the actors.
  return [
    ...actions.flatMap((event) => actionChipLayers(ctx, event, actorById, Math.max(start, event.frame - 4))),
    ...actors.flatMap((actor) => {
      const leave = actor.spotlight ? actions.find((event) => event.action.id === actor.spotlight!.until)?.frame : undefined
      return actorLayers(ctx, actor, changes.get(actor.id) ?? [], entry.get(actor.id) ?? start, end, actor.spotlight ? leave ?? start + FADE_FRAMES + 1 : undefined)
    }),
  ]
}
