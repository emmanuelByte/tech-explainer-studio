import { useMemo } from 'react'
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion'
import { COMPONENTS } from '../library/registry'
import { RECIPES } from '../library/recipes/index.generated'
import { Outro } from '../library/brand/Outro'
import { StudioNotes } from '../review/StudioNotes'
import { Background, Caption, Chip, Handwriting, Link } from '../library/overlays'
import { T, color, easeInOut, lerp, pop, type Pt } from '../library/tokens'
import { compile, type Plan, type Resolved } from './compile'
import { actorState, arrivalFlash, cameraState, linkEnds, linkState, type ActorState } from './state'
import { soundFile } from '../library/sounds'
import type { NarrationManifest, VideoSpec } from './types'

export interface VideoProps {
  spec: VideoSpec
  narration?: NarrationManifest
  /** Folder under videos/ (served as the public dir), for audio files. */
  dir: string
  [key: string]: unknown
}

type Send = Extract<Resolved, { do: 'send' }>
type Stream = Extract<Resolved, { do: 'stream' }>
type Badge = Extract<Resolved, { do: 'badge' }>
type Write = Extract<Resolved, { do: 'write' }>
type Fx = Extract<Resolved, { do: 'fx' }>
type Sfx = Extract<Resolved, { do: 'sfx' }>

/** Whole-screen effects: a flashback "rewind" (tint, rolling scanlines, ◀◀) or a short flash. */
const ScreenFx = ({ fx, frame }: { fx: Fx; frame: number }) => {
  if (frame < fx.start || frame > fx.end) return null
  const t = (frame - fx.start) / Math.max(1, fx.end - fx.start)
  const env = Math.sin(Math.PI * t)
  const c = color(fx.color, fx.kind === 'flash' ? '#FFFFFF' : T.blue)
  if (fx.kind === 'flash') return <AbsoluteFill style={{ background: c, opacity: 0.55 * env, pointerEvents: 'none' }} />
  const roll = (frame - fx.start) * 38
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: `${c}`, opacity: 0.22 * env, mixBlendMode: 'screen' }} />
      <AbsoluteFill
        style={{
          opacity: 0.5 * env,
          backgroundImage: `repeating-linear-gradient(0deg, ${c}55 0px, ${c}55 3px, transparent 3px, transparent 9px)`,
          backgroundPosition: `0 ${-roll}px`,
        }}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: `${(1 - t) * 100}%`, height: 90, background: `linear-gradient(180deg, transparent, ${c}88, transparent)`, opacity: env }} />
      <div style={{ position: 'absolute', top: 150, left: 70, color: T.text, fontFamily: T.fonts.mono, fontSize: 54, fontWeight: 700, opacity: env, textShadow: `0 0 20px ${c}` }}>◀◀</div>
    </AbsoluteFill>
  )
}

const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

/** A chip moving along a link at `frame`, or null when it is not in flight. */
function travelling(key: string, frame: number, ends: [Pt, Pt], start: number, dur: number, label: string, col: string, reverse = false, scale = 1) {
  if (frame < start || frame > start + dur) return null
  const [a, b] = reverse ? [ends[1], ends[0]] : ends
  const t = lerp(frame, [start, start + dur], [0, 1], easeInOut)
  const fade = Math.min(1, (frame - start) / 4, (start + dur - frame) / 4)
  return <Chip key={key} x={a.x + (b.x - a.x) * t} y={a.y + (b.y - a.y) * t} text={label} color={col} scale={scale} opacity={fade} />
}

const ActorView = ({ s, use, frame, fps }: { s: ActorState; use: string; frame: number; fps: number }) => {
  if (s.opacity <= 0.001 || s.scale <= 0.001) return null
  return (
    <div
      style={{
        position: 'absolute',
        left: s.x - s.boxW / 2,
        top: s.y - s.boxH / 2,
        width: s.boxW,
        height: s.boxH,
        transform: `scale(${s.scale})`,
        opacity: Math.min(1, s.opacity),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {COMPONENTS[use].render(s.props, { frame, fps })}
    </div>
  )
}

export function usePlan(spec: VideoSpec, narration?: NarrationManifest): Plan {
  return useMemo(() => compile(spec, RECIPES, narration), [spec, narration])
}

export const VideoComposition = ({ spec, narration, dir }: VideoProps) => {
  const frame = useCurrentFrame()
  const plan = usePlan(spec, narration)
  const { fps, width, height } = plan
  const cam = cameraState(spec, plan, frame)

  const ids = Object.keys(spec.actors)
  const states: Record<string, ActorState> = {}
  for (const id of ids) states[id] = actorState(spec, plan, id, frame)
  const ends: Record<string, [Pt, Pt]> = {}
  for (const id of Object.keys(spec.links ?? {})) ends[id] = linkEnds(spec, states, id)

  const live = plan.actions.filter((a) => a.start <= frame && frame <= a.end + 1)
  const chips: React.ReactNode[] = []
  for (const a of live) {
    if (a.do === 'send') {
      const s = a as Send
      chips.push(travelling(`s${s.start}${s.link}`, frame, ends[s.link], s.start, s.end - s.start, s.label, color(s.color, T.blue), s.reverse, s.scale ?? 1))
    } else if (a.do === 'stream') {
      const s = a as Stream
      const every = Math.max(1, Math.round(s.every * fps))
      const dur = s.end - (s.untilFrame ?? s.start)
      for (let t = s.start; t <= (s.untilFrame ?? s.start); t += every) {
        chips.push(travelling(`st${s.link}${t}`, frame, ends[s.link], t, dur, s.label, color(s.color, T.blue), s.reverse, s.scale ?? 0.8))
      }
    }
  }

  // stream arrival badges (HIT flashes)
  const flashes: React.ReactNode[] = []
  for (const a of plan.actions) {
    if (a.do !== 'stream' || !a.onArrive?.badge || frame < a.start) continue
    const k = arrivalFlash(a, frame, fps)
    if (k <= 0) continue
    const link = spec.links![a.link]
    const dest = states[a.reverse ? link.from : link.to]
    const off = a.onArrive.badge.offset ?? [0, -dest.h / 2 - 10]
    flashes.push(<Chip key={`f${a.start}`} x={dest.x + off[0]} y={dest.y + off[1]} text={a.onArrive.badge.text} color={color(a.onArrive.badge.color, T.teal)} solid scale={0.9 + 0.15 * k} />)
  }

  const badges = live
    .filter((a): a is Badge => a.do === 'badge')
    .map((b, i) => {
      let at: Pt
      if (b.link) at = mid(...ends[b.link])
      else {
        const s = states[b.target!]
        at = { x: s.x, y: s.y - (b.offset ? 0 : s.h / 2 + 10) }
      }
      const off = b.offset ?? [0, 0]
      const p = pop(frame, b.start, fps)
      const out = b.untilFrame !== undefined ? lerp(frame, [b.untilFrame - 6, b.untilFrame], [1, 0]) : 1
      if (frame >= (b.untilFrame ?? Infinity)) return null
      return <Chip key={`b${i}${b.start}`} x={at.x + off[0]} y={at.y + off[1]} text={b.text} color={color(b.color, T.amber)} solid scale={(b.scale ?? 0.9) * p} opacity={out} />
    })

  const writes = plan.actions
    .filter((a): a is Write => a.do === 'write')
    .map((w, i) => (
      <Handwriting key={`w${i}`} frame={frame} start={w.start} end={w.untilFrame ?? Infinity} x={w.pos[0]} y={w.pos[1]} text={w.text} color={color(w.color, T.amber)} size={w.size ?? 50} rotate={w.rotate ?? -3} />
    ))

  const beat = plan.beats.find((b) => frame >= b.from && frame < b.to)
  // Captions are opt-in: by default the whole frame belongs to the visuals.
  const cap = spec.captions || undefined
  const captionsOn = !!cap
  const capY = cap?.y ?? Math.round(height * 0.88)
  const capSize = cap?.size ?? (height > width ? 54 : 46)

  const layer = (z: (n: number) => boolean) =>
    ids.filter((id) => z(spec.actors[id].z ?? 0)).map((id) => <ActorView key={id} s={states[id]} use={spec.actors[id].use} frame={frame} fps={fps} />)

  return (
    <AbsoluteFill style={{ fontFamily: T.fonts.sans, overflow: 'hidden' }}>
      <Background />
      {spec.brand ? (
        <div style={{ position: 'absolute', top: 56, left: 0, right: 0, textAlign: 'center', color: T.muted, fontSize: 26, letterSpacing: 1, opacity: 0.8 }}>{spec.brand}</div>
      ) : null}
      {spec.brandFooter ? (
        <div style={{ position: 'absolute', bottom: 26, left: 0, right: 0, textAlign: 'center', color: T.muted, fontSize: 22, fontWeight: 600, letterSpacing: 1.5, opacity: 0.55 }}>{spec.brandFooter}</div>
      ) : null}

      <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${width / 2 - cam.cx * cam.zoom}px, ${height / 2 - cam.cy * cam.zoom}px) scale(${cam.zoom})` }}>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {Object.keys(spec.links ?? {}).map((id) => {
          const st = linkState(spec, plan, id, frame)
          if (st.draw <= 0) return null
          const [a, b] = ends[id]
          // a link fades with its ends: no dangling lines when an actor exits
          const l = spec.links![id]
          const fade = Math.min(1, states[l.from].opacity, states[l.to].opacity)
          if (fade <= 0.001) return null
          return <Link key={id} from={a} to={b} draw={st.draw} color={st.color} active={st.active} dashed={st.dashed} opacity={fade} />
        })}
      </svg>

      {layer((z) => z <= 0)}
      {chips}
      {badges}
      {flashes}
      {layer((z) => z > 0)}
      </AbsoluteFill>
      {writes}
      {plan.actions.filter((a): a is Fx => a.do === 'fx').map((fx, i) => <ScreenFx key={`fx${i}`} fx={fx} frame={frame} />)}
      {plan.outro && frame >= plan.outro.from ? (
        <Outro frame={frame - plan.outro.from} fps={fps} width={width} height={height} line={plan.outro.line} handle={plan.outro.handle} />
      ) : null}

      {captionsOn && beat && beat.beat.caption !== false ? (
        <Caption frame={frame} fps={fps} y={capY} size={capSize} cue={{ from: beat.from, to: beat.to, text: beat.beat.say, key: beat.beat.key, color: beat.beat.keyColor ? color(beat.beat.keyColor) : undefined }} />
      ) : null}

      <StudioNotes dir={dir} plan={plan} />
      {plan.actions
        .filter((a): a is Sfx => a.do === 'sfx')
        .map((a, i) => (
          <Sequence key={`sfx${i}`} name={`sfx: ${a.sound}`} from={a.start} durationInFrames={Math.round(fps * 1.5)} layout="none" showInTimeline={false}>
            <Audio src={staticFile(soundFile(a.sound))} volume={a.volume ?? 0.5} showInTimeline={false} />
          </Sequence>
        ))}
      {plan.beats.map((b) =>
        b.audio ? (
          <Sequence key={b.id} name={`voice: ${b.id}`} from={b.from} durationInFrames={Math.max(1, (b.audio.endAt ?? b.to - b.from + b.audio.startFrom) - b.audio.startFrom)} layout="none">
            <Audio src={staticFile(`${dir}/${b.audio.file}`)} trimBefore={b.audio.startFrom || undefined} trimAfter={b.audio.endAt} volume={b.audio.volume} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  )
}
