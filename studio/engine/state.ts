import { EASINGS, color, isHex, lerp, mix, pop, type Pt } from '../library/tokens'
import { COMPONENTS } from '../library/registry'
import type { Plan, Resolved } from './compile'
import type { VideoSpec } from './types'

type SetAction = Extract<Resolved, { do: 'set' }>

const isColorLike = (v: unknown) => typeof v === 'string' && (isHex(v) || isHex(color(v)))

/** Value of one prop at `frame`, folding every `set` on it in time order. */
function propAt(base: unknown, sets: SetAction[], key: string, frame: number, k = sets.length - 1): unknown {
  if (k < 0) return base
  const s = sets[k]
  if (!(key in s.props)) return propAt(base, sets, key, frame, k - 1)
  if (frame < s.start) return propAt(base, sets, key, frame, k - 1)
  const prev = propAt(base, sets, key, s.start, k - 1)
  if (s.untilFrame !== undefined && frame >= s.untilFrame) return propAt(base, sets, key, frame, k - 1)
  const target = s.props[key]
  const ez = EASINGS[s.easing ?? 'ease']
  if (s.end > s.start) {
    if (typeof prev === 'number' && typeof target === 'number') return lerp(frame, [s.start, s.end], [prev, target], ez)
    if (isColorLike(prev) && isColorLike(target)) {
      const t = lerp(frame, [s.start, s.end], [0, 1], ez)
      return t >= 1 ? target : mix(String(prev), String(target), t)
    }
  }
  return target
}

export interface ActorState {
  id: string
  x: number
  y: number
  scale: number
  opacity: number
  props: Record<string, unknown>
  /** Scale without the entrance pop: links and badges attach to the full-size box. */
  baseScale: number
  /** Unscaled box. */
  boxW: number
  boxH: number
  /** Box at baseScale. */
  w: number
  h: number
}

export function actorState(spec: VideoSpec, plan: Plan, id: string, frame: number): ActorState {
  const a = spec.actors[id]
  const def = COMPONENTS[a.use]
  const mine = plan.actions.filter((x) => 'target' in x && x.target === id && x.start <= frame)

  // visibility
  let opacity = a.visible ? 1 : 0
  let appear = a.visible ? 1 : 0
  let fly: Pt = { x: 0, y: 0 }
  for (const x of mine) {
    if (x.do === 'enter' && x.from) {
      // fly in: slide from the offset, fading in over the first third
      const t = lerp(frame, [x.start, x.end], [0, 1], EASINGS.ease)
      fly = { x: x.from[0] * (1 - t), y: x.from[1] * (1 - t) }
      appear = 1
      opacity = Math.min(1, lerp(frame, [x.start, x.start + (x.end - x.start) / 3], [0, 1]))
    } else if (x.do === 'enter') {
      appear = x.style === 'fade' ? lerp(frame, [x.start, x.end], [0, 1]) : pop(frame, x.start, plan.fps)
      opacity = x.style === 'fade' ? appear : Math.min(1, appear)
      if (x.style === 'fade') appear = 1
    } else if (x.do === 'exit') {
      const k = lerp(frame, [x.start, x.end], [1, 0])
      opacity *= k
    }
  }

  // position and scale
  let pos: Pt = { x: a.at[0], y: a.at[1] }
  let scale = a.scale ?? 1
  for (const x of mine) {
    if (x.do !== 'move') continue
    const t = lerp(frame, [x.start, x.end], [0, 1], EASINGS[x.easing ?? 'ease'])
    if (x.to) pos = { x: pos.x + (x.to[0] - pos.x) * t, y: pos.y + (x.to[1] - pos.y) * t }
    if (x.scale !== undefined) scale = scale + (x.scale - scale) * t
  }
  for (const x of mine) {
    if (x.do !== 'pulse') continue
    scale *= 1 + (x.amount ?? 0.08) * Math.max(0, 1 - (frame - x.start) / Math.max(1, x.end - x.start))
  }
  pos = { x: pos.x + fly.x, y: pos.y + fly.y }
  for (const x of mine) {
    if (x.do !== 'shake' || frame > x.end) continue
    const t = (frame - x.start) / Math.max(1, x.end - x.start)
    const amp = (x.amount ?? 14) * (1 - t)
    pos = { x: pos.x + amp * Math.sin(t * Math.PI * 9), y: pos.y + amp * 0.35 * Math.cos(t * Math.PI * 7) }
  }

  const sets = plan.actions.filter((x): x is SetAction => x.do === 'set' && x.target === id)
  const base = { ...def.defaults, ...(a.props ?? {}) }
  const keys = new Set([...Object.keys(base), ...sets.flatMap((s) => Object.keys(s.props))])
  const props: Record<string, unknown> = {}
  for (const k of keys) props[k] = propAt(base[k], sets, k, frame)

  // glow on stream arrival
  for (const s of plan.actions) {
    if (s.do !== 'stream' || !s.onArrive?.glow) continue
    const link = spec.links?.[s.link]
    if (!link) continue
    const dest = s.reverse ? link.from : link.to
    if (dest === id && arrivalFlash(s, frame, plan.fps) > 0) props.glow = s.onArrive.glow
  }

  const box = def.box(props)
  return {
    id,
    x: pos.x,
    y: pos.y,
    scale: scale * appear || 0,
    opacity,
    props,
    baseScale: scale,
    boxW: box.w,
    boxH: box.h,
    w: box.w * scale,
    h: box.h * scale,
  }
}

/** Point where the segment from the box centre toward `toward` leaves the box (plus a gap). */
export function edgePoint(s: ActorState, toward: Pt, gap = 14): Pt {
  const dx = toward.x - s.x
  const dy = toward.y - s.y
  if (dx === 0 && dy === 0) return { x: s.x, y: s.y }
  const hw = s.w / 2 + gap
  const hh = s.h / 2 + gap
  const k = Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy))
  return { x: s.x + dx * k, y: s.y + dy * k }
}

export function linkEnds(spec: VideoSpec, states: Record<string, ActorState>, linkId: string): [Pt, Pt] {
  const l = spec.links![linkId]
  const a = states[l.from]
  const b = states[l.to]
  const anchor = (s: ActorState, off?: [number, number]) => (off ? { x: s.x + off[0] * s.baseScale, y: s.y + off[1] * s.baseScale } : undefined)
  const pa = anchor(a, l.fromAt)
  const pb = anchor(b, l.toAt)
  return [pa ?? edgePoint(a, pb ?? b), pb ?? edgePoint(b, pa ?? a)]
}

export function linkState(spec: VideoSpec, plan: Plan, linkId: string, frame: number) {
  const l = spec.links![linkId]
  let draw = l.visible ? 1 : 0
  let active = 0
  let col = color(l.color, color('line'))
  for (const x of plan.actions) {
    if (x.start > frame) break
    if (x.do === 'draw' && x.link === linkId) draw = lerp(frame, [x.start, x.end], [0, 1])
    if (x.do === 'highlight' && x.link === linkId && frame < (x.untilFrame ?? Infinity)) {
      const t = lerp(frame, [x.start, x.start + 8], [0, 1])
      active = t
      col = mix(color(l.color, color('line')), color(x.color, color('blue')), 0.6 * t)
    }
  }
  return { draw, active, color: col, dashed: l.dashed }
}

/** 0..1 flash for `window` frames after each chip in a stream arrives. */
export function arrivalFlash(s: Extract<Resolved, { do: 'stream' }>, frame: number, fps: number, window = 6) {
  const every = Math.max(1, Math.round(s.every * fps))
  const dur = Math.max(1, Math.round((s.over ?? 0.75) * fps))
  for (let t = s.start; t <= (s.untilFrame ?? s.start); t += every) {
    const a = t + dur
    if (frame >= a && frame < a + window) return 1 - (frame - a) / window
  }
  return 0
}

export interface CameraState {
  zoom: number
  cx: number
  cy: number
}

/** Camera at `frame`: each `camera` action eases from the previous camera to its own. */
export function cameraState(spec: VideoSpec, plan: Plan, frame: number): CameraState {
  let cam: CameraState = { zoom: 1, cx: plan.width / 2, cy: plan.height / 2 }
  for (const a of plan.actions) {
    if (a.do !== 'camera' || a.start > frame) continue
    const focus = a.focus ? spec.actors[a.focus] : undefined
    const goal: CameraState = {
      zoom: a.zoom ?? cam.zoom,
      cx: a.center ? a.center[0] : focus ? focus.at[0] : a.zoom === 1 ? plan.width / 2 : cam.cx,
      cy: a.center ? a.center[1] : focus ? focus.at[1] : a.zoom === 1 ? plan.height / 2 : cam.cy,
    }
    const t = lerp(frame, [a.start, a.end], [0, 1], EASINGS.easeInOut)
    cam = { zoom: cam.zoom + (goal.zoom - cam.zoom) * t, cx: cam.cx + (goal.cx - cam.cx) * t, cy: cam.cy + (goal.cy - cam.cy) * t }
  }
  // never show past the stage edge
  const halfW = plan.width / 2 / cam.zoom
  const halfH = plan.height / 2 / cam.zoom
  if (cam.zoom >= 1) {
    cam.cx = Math.min(plan.width - halfW, Math.max(halfW, cam.cx))
    cam.cy = Math.min(plan.height - halfH, Math.max(halfH, cam.cy))
  }
  return cam
}
