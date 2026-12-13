import { T, color, mix } from '../tokens'
import { ICONS } from '../icons/index.generated'
import { num, str, type ComponentDef } from '../types'

/**
 * Data and service pieces for request / credential stories (auth, API keys,
 * sessions, signed URLs, caches, routing). Each state is shown by colour AND a
 * glyph or word, never by colour alone.
 */

const STATES: Record<string, { text: string; glyph: string; tone: string; dim?: boolean; strike?: boolean }> = {
  valid: { text: 'VALID', glyph: '✓', tone: 'teal' },
  active: { text: 'ACTIVE', glyph: '✓', tone: 'teal' },
  stored: { text: 'STORED', glyph: '●', tone: 'violet' },
  stolen: { text: 'STOLEN COPY', glyph: '!', tone: 'red' },
  expired: { text: 'EXPIRED', glyph: '✗', tone: 'red', dim: true },
  used: { text: 'USED', glyph: '✗', tone: 'amber', dim: true },
  invalid: { text: 'INVALID', glyph: '✗', tone: 'red', dim: true, strike: true },
  revoked: { text: 'REVOKED', glyph: '✗', tone: 'red', dim: true, strike: true },
}

const Pill = ({ text, tone, size = 20 }: { text: string; tone: string; size?: number }) => {
  const c = color(tone)
  return (
    <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 999, background: c, color: T.bg0, fontFamily: T.fonts.mono, fontSize: size, fontWeight: 700, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
      {text}
    </span>
  )
}

export const tokenCard: ComponentDef = {
  name: 'tokenCard',
  description:
    'A credential as a visible object (session ID, access token, refresh token, API key, signed URL): kind header, monospace fields, and a lifecycle stamp. Switch `state` to show valid / stolen / expired / used / revoked.',
  props: {
    kind: 'header text, e.g. ACCESS TOKEN',
    fields: 'array of monospace lines',
    lit: 'index of a highlighted field, -1 for none',
    accent: 'colour role of the card',
    state: 'valid | active | stored | stolen | expired | used | invalid | revoked | "" (no stamp)',
    note: 'small line under the card, e.g. "in Orbit\'s secure storage"',
    width: 'px',
  },
  defaults: { kind: 'TOKEN', fields: [], lit: -1, accent: 'blue', state: '', note: '', width: 400 },
  box: (p) => ({ w: num(p.width, 400), h: 74 + (Array.isArray(p.fields) ? p.fields.length : 0) * 40 + 20 + (p.note ? 40 : 0) }),
  render: (p) => {
    const fields = Array.isArray(p.fields) ? (p.fields as string[]) : []
    const st = STATES[str(p.state)]
    const accent = color(str(p.accent), T.blue)
    const edge = st && st.tone !== 'teal' && st.tone !== 'violet' ? color(st.tone) : accent
    const lit = Math.round(num(p.lit, -1))
    return (
      <div style={{ width: num(p.width, 400), fontFamily: T.fonts.mono }}>
        <div style={{ borderRadius: 18, background: T.panel, border: `3px solid ${edge}`, overflow: 'hidden', boxShadow: `0 0 32px ${edge}44`, opacity: st?.dim ? 0.72 : 1, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '14px 16px', background: `${accent}2E` }}>
            <span style={{ color: accent, fontSize: 21, fontWeight: 700, letterSpacing: 0.5, whiteSpace: 'nowrap' }}>⬡ {str(p.kind)}</span>
            {st ? <Pill text={`${st.glyph} ${st.text}`} tone={st.tone} size={15} /> : null}
          </div>
          <div style={{ padding: '10px 18px 10px' }}>
            {fields.map((f, i) => (
              <div
                key={i}
                style={{
                  fontSize: 25,
                  lineHeight: '40px',
                  color: i === lit ? T.bg0 : T.text,
                  background: i === lit ? accent : 'transparent',
                  borderRadius: 8,
                  padding: '0 8px',
                  whiteSpace: 'pre',
                  textDecoration: st?.strike ? 'line-through' : undefined,
                  textDecorationColor: color(st?.tone),
                }}
              >
                {f}
              </div>
            ))}
          </div>
        </div>
        {p.note ? <div style={{ color: T.muted, fontFamily: T.fonts.sans, fontSize: 22, textAlign: 'center', marginTop: 10 }}>{str(p.note)}</div> : null}
      </div>
    )
  },
}

export const panel: ComponentDef = {
  name: 'panel',
  description:
    'A named service (API, auth server, gateway, worker) with a status pill and a checklist that ticks as it works: validation steps, handshake steps, pipeline stages. `checked` tweens to tick rows in order; `failed` marks one row ✗.',
  props: {
    title: 'service name',
    icon: 'library icon name ("" for none)',
    tint: 'icon colour role',
    rows: 'array of check names',
    checked: 'how many rows are ticked (tween it to tick them one by one)',
    failed: 'index of a failed row, -1 for none',
    status: 'status pill text ("" hides it), e.g. 200 OK, 401',
    tone: 'status colour role; amber/red also colour the border',
    width: 'px',
  },
  defaults: { title: 'Service', icon: 'application-server', tint: 'blue', rows: [], checked: 0, failed: -1, status: '', tone: 'teal', width: 380 },
  box: (p) => ({ w: num(p.width, 380), h: 112 + (Array.isArray(p.rows) && p.rows.length ? p.rows.length * 46 + 18 : 0) }),
  render: (p) => {
    const rows = Array.isArray(p.rows) ? (p.rows as string[]) : []
    const checked = Math.floor(num(p.checked) + 1e-6)
    const failed = Math.round(num(p.failed, -1))
    const tone = str(p.tone, 'teal')
    const hot = p.status && (tone === 'red' || tone === 'amber')
    const border = hot ? color(tone) : '#4A6496'
    const svg = ICONS[str(p.icon)] ?? ''
    return (
      <div style={{ width: num(p.width, 380), borderRadius: 22, background: T.panel, border: `2px solid ${border}`, boxShadow: hot ? `0 0 40px ${color(tone)}55` : 'none', fontFamily: T.fonts.sans, overflow: 'hidden' }}>
        <div style={{ height: 112, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', boxSizing: 'border-box' }}>
          {svg ? <div style={{ width: 68, height: 42, color: color(str(p.tint), T.blue), flex: 'none' }} dangerouslySetInnerHTML={{ __html: svg }} /> : null}
          <div style={{ color: T.text, fontSize: 30, fontWeight: 600, flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{str(p.title)}</div>
          {p.status ? <Pill text={str(p.status)} tone={tone} /> : null}
        </div>
        {rows.length ? (
          <div style={{ borderTop: `1px solid ${T.line}`, padding: '10px 22px 8px' }}>
            {rows.map((r, i) => {
              const bad = i === failed
              const ok = !bad && i < checked
              const c = bad ? T.red : ok ? T.teal : T.muted
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 46, fontSize: 26, color: bad || ok ? T.text : T.muted }}>
                  <span style={{ width: 30, height: 30, borderRadius: 15, border: `2px solid ${c}`, background: bad || ok ? c : 'transparent', color: T.bg0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, flex: 'none' }}>
                    {bad ? '✗' : ok ? '✓' : ''}
                  </span>
                  <span style={{ fontFamily: T.fonts.mono, fontSize: 24 }}>{r}</span>
                </div>
              )
            })}
          </div>
        ) : null}
      </div>
    )
  },
}

export const kvTable: ComponentDef = {
  name: 'kvTable',
  description:
    'A small key/value store the viewer can read (session store, cache entries, routing table, token family). `lit` highlights the row being looked up (teal match / red miss); `struck` crosses out revoked or deleted rows.',
  props: {
    title: 'store name',
    columns: '[key header, value header]',
    rows: 'array of [key, value] pairs',
    lit: 'index of the looked-up row, -1 for none',
    litTone: 'teal (match) | red (miss / reuse) | amber',
    struck: 'array of row indexes shown as revoked',
    width: 'px',
  },
  defaults: { title: 'Store', columns: ['key', 'value'], rows: [], lit: -1, litTone: 'teal', struck: [], width: 420 },
  box: (p) => ({ w: num(p.width, 420), h: 64 + 44 + (Array.isArray(p.rows) ? p.rows.length : 0) * 48 + 12 }),
  render: (p) => {
    const rows = Array.isArray(p.rows) ? (p.rows as [string, string][]) : []
    const cols = Array.isArray(p.columns) ? (p.columns as string[]) : ['key', 'value']
    const lit = Math.round(num(p.lit, -1))
    const tone = color(str(p.litTone, 'teal'))
    const struck = new Set(Array.isArray(p.struck) ? (p.struck as number[]) : [])
    return (
      <div style={{ width: num(p.width, 420), borderRadius: 18, background: T.panel, border: `2px solid #4A6496`, overflow: 'hidden', fontFamily: T.fonts.mono }}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', padding: '0 20px', color: T.text, fontFamily: T.fonts.sans, fontSize: 28, fontWeight: 600, background: '#16294F' }}>▤ {str(p.title)}</div>
        <div style={{ display: 'flex', height: 44, alignItems: 'center', padding: '0 20px', color: T.muted, fontSize: 20, borderBottom: `1px solid ${T.line}` }}>
          <span style={{ flex: 1 }}>{cols[0]}</span>
          <span style={{ flex: 1 }}>{cols[1]}</span>
        </div>
        <div style={{ padding: '6px 8px' }}>
          {rows.map(([k, v], i) => {
            const on = i === lit
            const off = struck.has(i)
            return (
              <div key={i} style={{ display: 'flex', height: 48, alignItems: 'center', padding: '0 12px', borderRadius: 10, background: on ? mix(T.panel, tone, 0.35) : 'transparent', border: `2px solid ${on ? tone : 'transparent'}`, boxSizing: 'border-box', fontSize: 24, color: off ? T.muted : T.text }}>
                <span style={{ flex: 1, textDecoration: off ? 'line-through' : undefined, textDecorationColor: T.red }}>{k}</span>
                <span style={{ flex: 1, textDecoration: off ? 'line-through' : undefined, textDecorationColor: T.red }}>{v}</span>
                {off ? <span style={{ color: T.red, fontWeight: 700 }}>✗</span> : on ? <span style={{ color: tone, fontWeight: 700 }}>◀</span> : null}
              </div>
            )
          })}
        </div>
      </div>
    )
  },
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export const lifetimeBar: ComponentDef = {
  name: 'lifetimeBar',
  description:
    'A countdown for anything that expires (token lifetime, lease, TTL, certificate): label, time left as m:ss, a draining bar (teal -> amber -> red) and EXPIRED at zero. Tween `remaining` to run the clock.',
  props: { label: 'what is expiring', total: 'full lifetime in seconds', remaining: 'seconds left (tween it)', note: 'small caveat, e.g. "illustrative lifetime"', width: 'px' },
  defaults: { label: 'Lifetime', total: 900, remaining: 900, note: '', width: 400 },
  box: (p) => ({ w: num(p.width, 400), h: p.note ? 104 : 76 }),
  render: (p) => {
    const total = Math.max(1, num(p.total, 900))
    const left = Math.max(0, num(p.remaining, total))
    const k = left / total
    const c = left <= 0 ? T.red : k > 0.5 ? T.teal : k > 0.2 ? mix(T.amber, T.teal, (k - 0.2) / 0.3) : mix(T.red, T.amber, k / 0.2)
    return (
      <div style={{ width: num(p.width, 400), fontFamily: T.fonts.sans }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: T.muted, fontSize: 24, marginBottom: 8 }}>
          <span>⏱ {str(p.label)}</span>
          <span style={{ color: c, fontWeight: 700, fontFamily: T.fonts.mono, fontSize: 26 }}>{left <= 0 ? '✗ EXPIRED' : `${clock(left)} left`}</span>
        </div>
        <div style={{ height: 18, borderRadius: 9, background: '#1A2B4F', overflow: 'hidden' }}>
          <div style={{ width: `${k * 100}%`, height: '100%', borderRadius: 9, background: c, boxShadow: `0 0 16px ${c}` }} />
        </div>
        {p.note ? <div style={{ color: T.muted, fontSize: 20, marginTop: 8, fontStyle: 'italic' }}>{str(p.note)}</div> : null}
      </div>
    )
  },
}
