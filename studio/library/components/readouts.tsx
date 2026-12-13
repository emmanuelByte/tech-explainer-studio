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
