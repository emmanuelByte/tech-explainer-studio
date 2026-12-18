import { T, color, mix } from '../tokens'
import { num, str, type ComponentDef } from '../types'

/** Replace `{prop}` in a template with that numeric prop, rounded to `step` and comma-grouped. */
const fill = (tpl: string, p: Record<string, unknown>, step = 1) =>
  tpl.replace(/\{(\w+)\}/g, (_, k) => {
    const v = p[k]
    return typeof v === 'number' ? (Math.round(v / step) * step).toLocaleString('en-US') : str(v)
  })

export const meter: ComponentDef = {
  name: 'meter',
  description: 'Labelled bar with a live percentage. tone "load" goes teal -> amber -> red as it fills; tone "good" stays teal. Use for DB load, CPU, hit rate, queue depth.',
  props: {
    label: 'text',
    value: '0..100 (tweens)',
    tone: '"load" | "good"',
    sub: 'optional line; may contain {subValue}',
    subValue: 'number used in sub (tweens)',
    subStep: 'round subValue to this step',
  },
  defaults: { label: 'Load', value: 0, tone: 'load', sub: '', subValue: 0, subStep: 1 },
  box: (p) => ({ w: 270, h: p.sub ? 90 : 56 }),
  render: (p) => {
    const value = num(p.value)
    const color =
      p.tone === 'good' ? T.teal : value > 75 ? T.red : value > 45 ? mix(T.amber, T.red, (value - 45) / 30) : mix(T.teal, T.amber, value / 45)
    return (
      <div style={{ width: 270, fontFamily: T.fonts.sans }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: T.muted, fontSize: 24, marginBottom: 8 }}>
          <span>{str(p.label)}</span>
          <span style={{ color, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{Math.round(value)}%</span>
        </div>
        <div style={{ height: 16, borderRadius: 8, background: '#1A2B4F', overflow: 'hidden' }}>
          <div style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: '100%', borderRadius: 8, background: color, boxShadow: `0 0 18px ${color}` }} />
        </div>
        {p.sub ? <div style={{ color: T.muted, fontSize: 22, marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>{fill(str(p.sub), p, num(p.subStep, 1))}</div> : null}
      </div>
    )
  },
}

export const bigNumber: ComponentDef = {
  name: 'bigNumber',
  description: 'The one memorable number (latency, requests/s, cost). Counts when `value` tweens, can shift colour, pulse on payoff and show a struck-through "was" value.',
  props: {
    value: 'number (tweens = counting)',
    unit: 'text after the number',
    label: 'small caption under it',
    color: 'colour role or hex (tweens between hex/roles)',
    size: 'font size px (tweens)',
    was: 'struck-through previous value text',
    wasOpacity: '0..1',
    decimals: 'digits after the point',
  },
  defaults: { value: 0, unit: '', label: '', color: 'amber', size: 120, was: '', wasOpacity: 0, decimals: 0 },
  box: (p) => ({ w: num(p.size, 120) * 3, h: num(p.size, 120) * 1.7 }),
  render: (p) => {
    const size = num(p.size, 120)
    const c = color(str(p.color), T.amber)
    const d = num(p.decimals)
    const v = num(p.value).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
    return (
      <div style={{ width: size * 3, textAlign: 'center', fontFamily: T.fonts.sans }}>
        <div style={{ fontSize: size, fontWeight: 700, color: c, fontVariantNumeric: 'tabular-nums', lineHeight: 1, textShadow: `0 0 40px ${c}` }}>
          {v}
          {p.unit ? <span style={{ fontSize: size * 0.42, marginLeft: 8 }}>{str(p.unit)}</span> : null}
        </div>
        {p.label ? <div style={{ color: T.muted, fontSize: size * 0.24, marginTop: 10 }}>{str(p.label)}</div> : null}
        {p.was ? <div style={{ color: T.muted, fontSize: size * 0.26, marginTop: 6, textDecoration: 'line-through', opacity: num(p.wasOpacity) }}>{str(p.was)}</div> : null}
      </div>
    )
  },
}

export const text: ComponentDef = {
  name: 'text',
  description: 'A line of text: titles, labels, brand line, chapter headings. style "hand" uses the handwriting font.',
  props: { text: 'content', size: 'font size px', color: 'colour role', style: '"sans" | "mono" | "hand"', weight: 'font weight', width: 'box width px' },
  defaults: { text: '', size: 40, color: 'text', style: 'sans', weight: 600, width: 900 },
  box: (p) => ({ w: num(p.width, 900), h: num(p.size, 40) * 1.3 }),
  render: (p) => (
    <div
      style={{
        width: num(p.width, 900),
        textAlign: 'center',
        fontFamily: T.fonts[(str(p.style, 'sans') as 'sans' | 'mono' | 'hand')] ?? T.fonts.sans,
        fontSize: num(p.size, 40),
        fontWeight: num(p.weight, 600),
        color: color(str(p.color), T.text),
        lineHeight: 1.3,
      }}
    >
      {str(p.text)}
    </div>
  ),
}

export const card: ComponentDef = {
  name: 'card',
  description: 'A panel with a title and monospace lines: request/response payloads, a key/value row, a token, a config snippet. `lit` highlights one line.',
  props: { title: 'header text', lines: 'array of strings', lit: 'index of highlighted line, -1 for none', accent: 'colour role', width: 'px' },
  defaults: { title: '', lines: [], lit: -1, accent: 'blue', width: 520 },
  box: (p) => ({ w: num(p.width, 520), h: 80 + (Array.isArray(p.lines) ? p.lines.length : 0) * 44 }),
  render: (p) => {
    const lines = Array.isArray(p.lines) ? (p.lines as string[]) : []
    const accent = color(str(p.accent), T.blue)
    return (
      <div style={{ width: num(p.width, 520), borderRadius: 20, background: T.panel, border: `2px solid ${accent}`, overflow: 'hidden', fontFamily: T.fonts.mono, boxShadow: `0 0 30px ${accent}33` }}>
        {p.title ? <div style={{ padding: '12px 20px', background: `${accent}26`, color: accent, fontSize: 24, fontWeight: 600 }}>{str(p.title)}</div> : null}
        <div style={{ padding: '10px 20px 14px' }}>
          {lines.map((l, i) => (
            <div key={i} style={{ fontSize: 26, lineHeight: '44px', color: i === Math.round(num(p.lit, -1)) ? T.bg0 : T.text, background: i === Math.round(num(p.lit, -1)) ? accent : 'transparent', borderRadius: 8, padding: '0 8px', whiteSpace: 'pre' }}>
              {l}
            </div>
          ))}
        </div>
      </div>
    )
  },
}

const CURVE_PRESETS: Record<string, number[]> = {
  spike: [0.06, 0.06, 0.07, 0.08, 0.14, 0.55, 0.96, 0.55, 0.14, 0.08, 0.07, 0.06, 0.06],
  spread: [0.08, 0.14, 0.22, 0.30, 0.36, 0.39, 0.40, 0.39, 0.36, 0.30, 0.22, 0.14, 0.08],
  flat: [0.12, 0.13, 0.12, 0.13, 0.12, 0.13, 0.12, 0.13, 0.12, 0.13, 0.12, 0.13, 0.12],
}

const resolveCurve = (spec: unknown): number[] => {
  if (Array.isArray(spec) && spec.length >= 2) return spec.map((v) => Math.max(0, Math.min(1, Number(v) || 0)))
  const key = str(spec)
  return CURVE_PRESETS[key] ?? CURVE_PRESETS.spike
}

const curvePoints = (vals: number[], w: number, h: number, padX: number, padY: number): [number, number][] =>
  vals.map((v, i) => [
    padX + (i / (vals.length - 1)) * (w - padX * 2),
    h - padY - v * (h - padY * 2),
  ])

const toSmoothPath = (pts: [number, number][]): string => {
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[i + 1]
    const cx = ((x0 + x1) / 2).toFixed(1)
    d += ` C ${cx} ${y0.toFixed(1)}, ${cx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`
  }
  return d
}

export const curveChart: ComponentDef = {
  name: 'curveChart',
  description: 'Compact time-series curve with an optional ghost comparison trace behind it. Use for traffic spikes, cache-expiry spread (TTL jitter), and before/after load curves.',
  props: {
    title: 'chart header',
    xLabels: 'array of 3 axis labels, e.g. ["08:00", "09:00", "10:00"]',
    primary: 'preset "spike" | "spread" | "flat", or number[] (0..1)',
    ghost: 'optional comparison preset or number[] drawn dashed behind primary',
    primaryColor: 'colour role',
    ghostColor: 'colour role',
    peakLabel: 'optional callout near the peak, e.g. "20,000 q/s"',
    progress: '0..1 draw-in of primary curve (tweens)',
    blend: '0..1 morph from ghost shape to primary shape (tweens)',
  },
  defaults: {
    title: 'DB queries / s',
    xLabels: ['08:00', '09:00', '10:00'],
    primary: 'spike',
    ghost: '',
    primaryColor: 'red',
    ghostColor: 'muted',
    peakLabel: '',
    progress: 1,
    blend: 1,
  },
  box: () => ({ w: 460, h: 210 }),
  render: (p) => {
    const w = 460
    const h = 210
    const svgW = 420
    const svgH = 112
    const padX = 12
    const padY = 10
    const pColor = color(str(p.primaryColor, 'red'))
    const gColor = color(str(p.ghostColor, 'muted'))
    const primaryVals = resolveCurve(p.primary)
    const hasGhost = Boolean(p.ghost && (Array.isArray(p.ghost) ? p.ghost.length >= 2 : str(p.ghost).length > 0))
    const ghostVals = hasGhost ? resolveCurve(p.ghost) : null
    const blend = Math.max(0, Math.min(1, num(p.blend, 1)))
    const activeVals =
      ghostVals && blend < 1
        ? primaryVals.map((v, i) => {
            const gv = ghostVals[Math.min(i, ghostVals.length - 1)]
            return gv + (v - gv) * blend
          })
        : primaryVals
    const activePts = curvePoints(activeVals, svgW, svgH, padX, padY)
    const activePath = toSmoothPath(activePts)
    const areaPath = `${activePath} L ${(svgW - padX).toFixed(1)} ${(svgH - padY).toFixed(1)} L ${padX.toFixed(1)} ${(svgH - padY).toFixed(1)} Z`
    const ghostPath = ghostVals ? toSmoothPath(curvePoints(ghostVals, svgW, svgH, padX, padY)) : ''
    const progress = Math.max(0, Math.min(1, num(p.progress, 1)))
    const xLabels = Array.isArray(p.xLabels) ? (p.xLabels as string[]) : ['08:00', '09:00', '10:00']
    const clipId = `curve-clip-${str(p.title).replace(/\W+/g, '') || 'c'}`
    return (
      <div
        style={{
          width: w,
          height: h,
          borderRadius: 20,
          background: T.panel,
          border: `2px solid ${T.line}`,
          padding: '14px 20px 12px',
          boxSizing: 'border-box',
          fontFamily: T.fonts.sans,
          boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ color: T.muted, fontSize: 22, fontWeight: 600 }}>{str(p.title)}</span>
          {p.peakLabel ? (
            <span style={{ color: pColor, fontFamily: T.fonts.mono, fontSize: 22, fontWeight: 700 }}>{str(p.peakLabel)}</span>
          ) : null}
        </div>
        <svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} style={{ display: 'block' }}>
          <defs>
            <clipPath id={clipId}>
              <rect x={0} y={0} width={svgW * progress} height={svgH} />
            </clipPath>
          </defs>
          <line x1={svgW / 2} y1={padY} x2={svgW / 2} y2={svgH - padY} stroke={T.line} strokeWidth={1.5} strokeDasharray="4 4" />
          <line x1={padX} y1={svgH - padY} x2={svgW - padX} y2={svgH - padY} stroke={T.line} strokeWidth={1.5} />
          {ghostPath ? (
            <path d={ghostPath} fill="none" stroke={gColor} strokeWidth={3} strokeDasharray="7 6" opacity={0.65} />
          ) : null}
          <g clipPath={`url(#${clipId})`}>
            <path d={areaPath} fill={pColor} opacity={0.18} />
            <path d={activePath} fill="none" stroke={pColor} strokeWidth={4} strokeLinecap="round" />
          </g>
        </svg>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: T.muted, fontFamily: T.fonts.mono, fontSize: 20, marginTop: 4 }}>
          {xLabels.slice(0, 3).map((lbl, i) => (
            <span key={i}>{lbl}</span>
          ))}
        </div>
      </div>
    )
  },
}
