import { AbsoluteFill } from 'remotion'
import { T, lerp, pop, type Pt } from './tokens'

/** Building blocks the engine draws itself (chips, links, captions, handwriting, background). */

export const Background = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 45%, ${T.bg1} 0%, ${T.bg0} 75%)` }}>
    <svg width="100%" height="100%" style={{ position: 'absolute', opacity: 0.09 }}>
      <defs>
        <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="2" fill="#9DB4E0" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)' }} />
  </AbsoluteFill>
)

export const Chip = ({ x, y, text, color, scale = 1, opacity = 1, solid }: { x: number; y: number; text: string; color: string; scale?: number; opacity?: number; solid?: boolean }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) scale(${scale})`,
      opacity,
      padding: '8px 16px',
      borderRadius: 999,
      whiteSpace: 'nowrap',
      fontFamily: T.fonts.mono,
      fontSize: 24,
      fontWeight: 600,
      color: solid ? T.bg0 : color,
      background: solid ? color : `${color}26`,
      border: `2px solid ${color}`,
      boxShadow: `0 0 22px ${color}55`,
    }}
  >
    {text}
  </div>
)

export const Link = ({ from, to, draw, color = T.line, active = 0, dashed, opacity = 1 }: { from: Pt; to: Pt; draw: number; color?: string; active?: number; dashed?: boolean; opacity?: number }) => {
  const len = Math.hypot(to.x - from.x, to.y - from.y)
  return (
    <g opacity={opacity}>
      <line
        x1={from.x}
        y1={from.y}
        x2={from.x + (to.x - from.x) * draw}
        y2={from.y + (to.y - from.y) * draw}
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={dashed ? '14 12' : undefined}
      />
      {active > 0 && len > 0 ? <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} strokeWidth={14} strokeLinecap="round" opacity={0.18 * active} /> : null}
    </g>
  )
}

export type CaptionCue = { from: number; to: number; text: string; key?: string; color?: string }

export const Caption = ({ frame, fps, cue, y, size = 54 }: { frame: number; fps: number; cue: CaptionCue | undefined; y: number; size?: number }) => {
  if (!cue) return null
  const s = pop(frame, cue.from, fps)
  const out = Math.min(1, (cue.to - frame) / 5)
  const parts = cue.key && cue.text.includes(cue.key) ? cue.text.split(cue.key) : [cue.text]
  const before = parts[0]
  const after = parts.slice(1).join(cue.key ?? '')
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        right: 80,
        top: y,
        textAlign: 'center',
        fontFamily: T.fonts.sans,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.3,
        color: T.text,
        opacity: out,
        transform: `translateY(${(1 - s) * 24}px) scale(${0.94 + 0.06 * s})`,
        textShadow: '0 4px 24px rgba(0,0,0,0.6)',
      }}
    >
      {before}
      {parts.length > 1 ? (
        <span style={{ background: cue.color ?? T.amber, color: T.bg0, borderRadius: 12, padding: '0 14px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{cue.key}</span>
      ) : null}
      {after}
    </div>
  )
}

export const Handwriting = ({ frame, start, end, x, y, text, color = T.amber, size = 58, rotate = -3, writeFrames = 22 }: { frame: number; start: number; end: number; x: number; y: number; text: string; color?: string; size?: number; rotate?: number; writeFrames?: number }) => {
  if (frame < start || frame > end) return null
  const write = lerp(frame, [start, start + writeFrames], [0, 100])
  const line = lerp(frame, [start + writeFrames * 0.7, start + writeFrames * 1.35], [0, 1])
  const fade = Number.isFinite(end) ? lerp(frame, [end - 8, end], [1, 0]) : 1
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rotate}deg)`, opacity: fade, textAlign: 'center' }}>
      <div style={{ fontFamily: T.fonts.hand, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', clipPath: `inset(-20% ${100 - write}% -20% 0)` }}>{text}</div>
      <svg width="100%" height="24" viewBox="0 0 400 24" preserveAspectRatio="none" style={{ display: 'block' }}>
        <path d="M6 14 C 90 4, 200 22, 394 8" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
      </svg>
    </div>
  )
}
