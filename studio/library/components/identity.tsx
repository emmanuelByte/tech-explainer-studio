import { T, color, mix } from '../tokens'
import { ICONS } from '../icons/index.generated'
import { num, str, type ComponentDef } from '../types'

/**
 * People, apps and access: who may get into what. Built for single sign-on, reused
 * for any "many services, one control point" story (gateways, permissions, tenants).
 * Every state shows a glyph or word as well as a colour.
 */

const TONES: Record<string, string> = { teal: T.teal, grey: '#7C8BA8', red: T.red, amber: T.amber, blue: T.blue, violet: T.violet }
const tone = (t: unknown, d = 'teal') => TONES[str(t, d)] ?? color(str(t, d))

/** A padlock whose shackle closes as `lock` goes 0 -> 1. */
const Padlock = ({ lock, c, size = 52 }: { lock: number; c: string; size?: number }) => {
  const k = Math.max(0, Math.min(1, lock))
  const lift = (1 - k) * 7
  const top = 19 - lift
  // open: the shackle rises and its right leg stops short of the body; closed: both legs sit in the body
  const right = 25 - (1 - k) * 12
  return (
    <svg width={size} height={size} viewBox="0 0 52 52">
      <circle cx="26" cy="26" r="25" fill={T.bg0} stroke={c} strokeWidth="3" />
      <path d={`M18 25V${top}a8 8 0 0 1 16 0V${right}`} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
      <rect x="14" y="24" width="24" height="17" rx="4" fill={c} />
      <circle cx="26" cy="32" r="2.6" fill={T.bg0} />
    </svg>
  )
}

const TILE = 184

export const appTile: ComponentDef = {
  name: 'appTile',
  description:
    'One app in a grid of apps (SaaS tools, microservices, regions): an app-icon square with the official logo (or the name when no logo is allowed), its name, and a padlock in the corner. `lock` 0..1 closes the padlock; `tone` says what the lock means (teal open for the right person, grey locked, red danger).',
  props: {
    name: 'app name',
    logo: 'library icon name of the official logo ("" = name-only tile)',
    lock: '0 = open, 1 = locked (tween it to click the padlock shut)',
    tone: 'teal | grey | red | amber | blue: padlock and border colour',
    glow: 'colour role for a glow around the tile ("" for none)',
    dim: '0..1 fades the tile back (tween it)',
    showLock: 'false hides the padlock',
  },
  defaults: { name: 'App', logo: '', lock: 0, tone: 'teal', glow: '', dim: 0, showLock: true },
  box: () => ({ w: TILE, h: TILE + 46 }),
  render: (p) => {
    const c = tone(p.tone)
    const svg = ICONS[str(p.logo)]
    const name = str(p.name)
    const glow = p.glow ? color(str(p.glow)) : ''
    const dim = Math.max(0, Math.min(1, num(p.dim)))
    return (
      <div style={{ width: TILE, height: TILE + 46, position: 'relative', fontFamily: T.fonts.sans, opacity: 1 - dim * 0.6, filter: dim > 0 ? `saturate(${1 - dim * 0.7})` : undefined }}>
        <div
          style={{
            width: TILE,
            height: TILE,
            borderRadius: 34,
            background: T.panel,
            border: `3px solid ${mix(T.line, c, 0.75)}`,
            boxShadow: glow ? `0 0 46px ${glow}AA, inset 0 0 22px ${glow}55` : `0 10px 30px rgba(0,0,0,0.35)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ width: 112, height: 112, borderRadius: 26, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', padding: svg ? 20 : 8 }}>
            {svg ? (
              <div style={{ width: 72, height: 72 }} dangerouslySetInnerHTML={{ __html: svg }} />
            ) : (
              <div style={{ color: T.ink, fontWeight: 700, fontSize: Math.min(28, Math.floor(92 / (name.length * 0.6))), lineHeight: 1.05, textAlign: 'center', letterSpacing: -0.3, whiteSpace: 'nowrap' }}>{name}</div>
            )}
          </div>
        </div>
        {p.showLock !== false ? (
          <div style={{ position: 'absolute', right: -12, top: -12 }}>
            <Padlock lock={num(p.lock)} c={c} />
          </div>
        ) : null}
        <div style={{ marginTop: 8, textAlign: 'center', color: T.text, fontSize: name.length > 12 ? 20 : 24, fontWeight: 600, whiteSpace: 'nowrap' }}>{name}</div>
      </div>
    )
  },
}

export const frontDoor: ComponentDef = {
  name: 'frontDoor',
  description:
    'One door in front of many services: identity provider, API gateway, auth proxy, firewall. An arched doorway with a label; `open` swings the door, `glow` lights the frame, `status` shows a pill under it.',
  props: {
    label: 'name under the door, e.g. Identity provider',
    sub: 'small line under the label ("" hides it)',
    open: '0 = shut, 1 = wide open (tween it)',
    glow: 'colour role of the frame glow ("" for none)',
    status: 'pill text under the label ("" hides it), e.g. signed in ✓',
    statusTone: 'pill colour role',
  },
  defaults: { label: 'Identity provider', sub: '', open: 0, glow: 'teal', status: '', statusTone: 'teal' },
  box: () => ({ w: 360, h: 330 }),
  render: (p) => {
    const g = p.glow ? color(str(p.glow)) : T.blue
    const open = Math.max(0, Math.min(1, num(p.open)))
    return (
      <div style={{ width: 360, height: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: T.fonts.sans }}>
        <svg width="170" height="200" viewBox="0 0 170 200" style={{ overflow: 'visible', filter: p.glow ? `drop-shadow(0 0 22px ${g})` : undefined }}>
          <path d="M10 196V80a75 75 0 0 1 150 0v116" fill={T.bg0} stroke={g} strokeWidth="7" />
          <rect x="4" y="192" width="162" height="8" rx="4" fill={g} />
          <path d="M22 192V82a63 63 0 0 1 126 0v110" fill={mix(T.bg0, g, 0.35)} />
          <g style={{ transformOrigin: '22px 120px', transform: `perspective(400px) rotateY(${-open * 70}deg)` }}>
            <path d="M22 192V82a63 63 0 0 1 126 0v110z" fill={mix(T.panel, g, 0.18)} stroke={g} strokeWidth="3" />
            <path d="M44 120h82M44 150h82M44 178h82" stroke={mix(T.panel, g, 0.45)} strokeWidth="3" />
            <circle cx="128" cy="134" r="7" fill={g} />
          </g>
        </svg>
        <div style={{ marginTop: 10, color: T.text, fontSize: 32, fontWeight: 700, whiteSpace: 'nowrap' }}>{str(p.label)}</div>
        {p.sub ? <div style={{ color: T.muted, fontSize: 22, marginTop: 2 }}>{str(p.sub)}</div> : null}
        {p.status ? (
          <div style={{ marginTop: 8, padding: '4px 14px', borderRadius: 999, background: color(str(p.statusTone, 'teal')), color: T.bg0, fontFamily: T.fonts.mono, fontSize: 20, fontWeight: 700 }}>{str(p.status)}</div>
        ) : null}
      </div>
    )
  },
}

const PERSON: Record<string, { text: string; c: string; dim?: boolean; strike?: boolean }> = {
  active: { text: '● active', c: T.teal },
  new: { text: '✦ new', c: T.blue },
  leaving: { text: 'last day', c: T.amber },
  left: { text: 'left Lumen', c: T.amber, dim: true },
  disabled: { text: '⏻ disabled', c: T.red, dim: true, strike: true },
}

export const personCard: ComponentDef = {
  name: 'personCard',
  description:
    'A person or account (employee, user, tenant): avatar initials, name, role line, optional group pill, and a state (active, new, leaving, left, disabled). Switch `state` to show joining and leaving.',
  props: {
    name: 'person name',
    initials: 'avatar letters',
    role: 'small line, e.g. Sales · Lumen',
    group: 'group pill text ("" hides it)',
    state: 'active | new | leaving | left | disabled | "" (no stamp)',
    tint: 'avatar colour role',
  },
  defaults: { name: 'Sarah', initials: 'S', role: '', group: '', state: 'active', tint: 'violet' },
  box: () => ({ w: 380, h: 124 }),
  render: (p) => {
    const st = PERSON[str(p.state)]
    const tint = color(str(p.tint, 'violet'))
    return (
      <div style={{ width: 380, height: 124, borderRadius: 26, background: T.panel, border: `2px solid ${st?.dim ? '#3A4A6B' : '#4A6496'}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px', boxSizing: 'border-box', fontFamily: T.fonts.sans, opacity: st?.dim ? 0.75 : 1 }}>
        <div style={{ width: 78, height: 78, borderRadius: 39, background: st?.dim ? '#4A5873' : `linear-gradient(135deg, ${tint}, ${mix(tint, T.blue, 0.5)})`, color: 'white', fontWeight: 700, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
          {str(p.initials)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: T.text, fontSize: 32, fontWeight: 700, textDecoration: st?.strike ? 'line-through' : undefined, textDecorationColor: T.red }}>{str(p.name)}</span>
            {p.group ? <span style={{ padding: '2px 12px', borderRadius: 999, border: `2px solid ${T.blue}`, color: T.blue, fontSize: 18, fontWeight: 700 }}>{str(p.group)}</span> : null}
          </div>
          {p.role ? <div style={{ color: T.muted, fontSize: 21, marginTop: 2, whiteSpace: 'nowrap' }}>{str(p.role)}</div> : null}
          {st ? <div style={{ color: st.c, fontSize: 20, fontWeight: 700, marginTop: 4, fontFamily: T.fonts.mono }}>{st.text}</div> : null}
        </div>
      </div>
    )
  },
}

export const calendar: ComponentDef = {
  name: 'calendar',
  description: 'A tear-off calendar page for time jumps (last day, three months later, Monday, TTLs, billing cycles). Switch `day`/`month`/`weekday` with a set and pulse it.',
  props: { month: 'e.g. DEC', day: 'e.g. 13', weekday: 'e.g. FRIDAY', tint: 'header colour role', note: 'small line under the page ("" hides it)' },
  defaults: { month: 'DEC', day: '13', weekday: 'FRIDAY', tint: 'red', note: '' },
  box: (p) => ({ w: 190, h: p.note ? 236 : 200 }),
  render: (p) => {
    const tint = color(str(p.tint, 'red'))
    return (
      <div style={{ width: 190, fontFamily: T.fonts.sans, textAlign: 'center' }}>
        <div style={{ width: 190, height: 200, borderRadius: 24, background: T.paper, overflow: 'hidden', boxShadow: '0 12px 30px rgba(0,0,0,0.4)' }}>
          <div style={{ height: 52, background: tint, color: 'white', fontSize: 28, fontWeight: 700, letterSpacing: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{str(p.month)}</div>
          <div style={{ color: T.ink, fontSize: 92, fontWeight: 700, lineHeight: '104px', fontVariantNumeric: 'tabular-nums' }}>{str(p.day)}</div>
          <div style={{ color: '#5B6B88', fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>{str(p.weekday)}</div>
        </div>
        {p.note ? <div style={{ color: T.amber, fontSize: 24, marginTop: 8, fontFamily: T.fonts.hand }}>{str(p.note)}</div> : null}
      </div>
    )
  },
}

export const stickyNote: ComponentDef = {
  name: 'stickyNote',
  description: 'A paper sticky note with handwritten lines and a strip of tape: passwords on a monitor, a TODO, a bad habit made visible.',
  props: { lines: 'array of handwritten lines', tint: 'paper colour: amber | teal | violet | blue', rotate: 'degrees' },
  defaults: { lines: [], tint: 'amber', rotate: -4 },
  box: () => ({ w: 320, h: 320 }),
  render: (p) => {
    const lines = Array.isArray(p.lines) ? (p.lines as string[]) : []
    const paper = mix('#FFFFFF', color(str(p.tint, 'amber')), 0.55)
    return (
      <div style={{ width: 320, height: 320, position: 'relative', transform: `rotate(${num(p.rotate, -4)}deg)` }}>
        <div style={{ position: 'absolute', inset: 0, background: paper, borderRadius: 6, boxShadow: '0 18px 36px rgba(0,0,0,0.45)', padding: '46px 26px 20px', boxSizing: 'border-box' }}>
          {lines.map((l, i) => (
            <div key={i} style={{ fontFamily: T.fonts.hand, color: T.ink, fontSize: 34, lineHeight: '46px', whiteSpace: 'nowrap', borderBottom: '1px solid rgba(15,27,51,0.15)' }}>
              {l}
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', top: -14, left: 110, width: 100, height: 32, background: 'rgba(234,240,250,0.55)', transform: 'rotate(3deg)' }} />
      </div>
    )
  },
}

export const pill: ComponentDef = {
  name: 'pill',
  description: 'A small rounded label that links can attach to: a group (Sales), a role, a tag, a topic. `filled` makes it solid.',
  props: { text: 'label', icon: 'library icon name ("" for none)', tone: 'colour role', filled: 'true = solid background', width: 'px (0 = fit the text)' },
  defaults: { text: 'Group', icon: 'client-group', tone: 'blue', filled: false, width: 0 },
  box: (p) => ({ w: num(p.width) || Math.round(70 + str(p.text).length * 19 + (p.icon ? 56 : 0)), h: 70 }),
  render: (p) => {
    const c = color(str(p.tone, 'blue'))
    const svg = ICONS[str(p.icon)]
    const w = num(p.width) || Math.round(70 + str(p.text).length * 19 + (p.icon ? 56 : 0))
    return (
      <div style={{ width: w, height: 70, borderRadius: 35, border: `3px solid ${c}`, background: p.filled ? c : mix(T.bg0, c, 0.18), color: p.filled ? T.bg0 : T.text, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: T.fonts.sans, fontSize: 30, fontWeight: 700, boxSizing: 'border-box', whiteSpace: 'nowrap' }}>
        {svg ? <div style={{ width: 52, height: 34, color: p.filled ? T.bg0 : c }} dangerouslySetInnerHTML={{ __html: svg }} /> : null}
        {str(p.text)}
      </div>
    )
  },
}

const parseClockAngles = (timeStr: string): { hourDeg: number; minDeg: number } => {
  const m = timeStr.match(/(\d{1,2}):(\d{2})/)
  const hh = m ? Number(m[1]) % 12 : 9
  const mm = m ? Number(m[2]) % 60 : 0
  return { hourDeg: hh * 30 + mm * 0.5, minDeg: mm * 6 }
}

export const clock: ComponentDef = {
  name: 'clock',
  description: 'Wall clock badge with analog dial, digital time (e.g. 09:00) and day label (YESTERDAY, TODAY, TOMORROW). Use to anchor time-of-day incidents and day jumps.',
  props: {
    time: 'HH:MM text, e.g. "09:00"',
    day: 'day label, e.g. "TODAY", "YESTERDAY", "TOMORROW"',
    tone: 'colour role (amber, red, teal, blue)',
    sub: 'optional small note under the time',
  },
  defaults: { time: '09:00', day: 'TODAY', tone: 'amber', sub: '' },
  box: (p) => ({ w: 290, h: p.sub ? 132 : 112 }),
  render: (p) => {
    const accent = color(str(p.tone, 'amber'))
    const timeStr = str(p.time, '09:00')
    const { hourDeg, minDeg } = parseClockAngles(timeStr)
    const h = p.sub ? 132 : 112
    return (
      <div
        style={{
          width: 290,
          height: h,
          borderRadius: 20,
          background: T.panel,
          border: `2px solid ${accent}88`,
          boxShadow: `0 0 28px ${accent}26`,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '0 20px',
          boxSizing: 'border-box',
          fontFamily: T.fonts.sans,
        }}
      >
        <svg width={64} height={64} viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
          <circle cx={32} cy={32} r={28} fill={mix(T.bg0, accent, 0.12)} stroke={accent} strokeWidth={3} />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1={32}
              y1={7}
              x2={32}
              y2={12}
              stroke={T.muted}
              strokeWidth={2.5}
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <line x1={32} y1={32} x2={32} y2={17} stroke={T.text} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${hourDeg} 32 32)`} />
          <line x1={32} y1={32} x2={32} y2={11} stroke={accent} strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${minDeg} 32 32)`} />
          <circle cx={32} cy={32} r={3.5} fill={accent} />
        </svg>
        <div style={{ minWidth: 0 }}>
          {p.day ? (
            <div style={{ color: accent, fontSize: 20, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', lineHeight: 1.1 }}>
              {str(p.day)}
            </div>
          ) : null}
          <div style={{ color: T.text, fontFamily: T.fonts.mono, fontSize: 40, fontWeight: 700, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>
            {timeStr}
          </div>
          {p.sub ? <div style={{ color: T.muted, fontSize: 20, lineHeight: 1.15, marginTop: 2 }}>{str(p.sub)}</div> : null}
        </div>
      </div>
    )
  },
}
