import { T, color } from '../tokens'
import { ICONS } from '../icons/index.generated'
import { num, str, type ComponentDef } from '../types'

const glowOf = (g: unknown) => (g ? color(str(g)) : undefined)

export const server: ComponentDef = {
  name: 'server',
  description: 'Application server panel (rack lights + label). The thing your code runs on.',
  props: { label: 'text', glow: 'colour role or empty; border + halo' },
  defaults: { label: 'App server' },
  box: () => ({ w: 340, h: 116 }),
  render: (p) => {
    const glow = glowOf(p.glow)
    return (
      <div
        style={{
          width: 340,
          height: 116,
          borderRadius: 22,
          background: T.panel,
          border: `2px solid ${glow ?? '#35507F'}`,
          boxShadow: glow ? `0 0 40px ${glow}55` : 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '0 28px',
          boxSizing: 'border-box',
          fontFamily: T.fonts.sans,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 54, height: 14, borderRadius: 4, border: `2px solid ${T.blue}`, position: 'relative' }}>
              <div style={{ position: 'absolute', right: 5, top: 3, width: 4, height: 4, borderRadius: 2, background: T.teal }} />
            </div>
          ))}
        </div>
        <div style={{ color: T.text, fontSize: 34, fontWeight: 600, whiteSpace: 'nowrap' }}>{str(p.label)}</div>
      </div>
    )
  },
}

export const database: ComponentDef = {
  name: 'database',
  description: 'Database cylinder with label. Glow red to show pressure.',
  props: { label: 'text', color: 'body colour role', glow: 'colour role or empty' },
  defaults: { label: 'Database', color: 'blue' },
  box: () => ({ w: 200, h: 232 }),
  render: (p) => {
    const w = 200
    const h = 176
    const ry = 26
    const glow = glowOf(p.glow)
    return (
      <div style={{ width: w, height: h + 56, fontFamily: T.fonts.sans }}>
        <svg width={w} height={h} style={{ overflow: 'visible', filter: glow ? `drop-shadow(0 0 26px ${glow})` : undefined }}>
          <path d={`M2 ${ry} V${h - ry} A${w / 2 - 2} ${ry} 0 0 0 ${w - 2} ${h - ry} V${ry}`} fill={color(str(p.color), T.blue)} />
          {[0.38, 0.66].map((t) => (
            <path key={t} d={`M2 ${h * t} A${w / 2 - 2} ${ry} 0 0 0 ${w - 2} ${h * t}`} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={3} />
          ))}
          <ellipse cx={w / 2} cy={ry} rx={w / 2 - 2} ry={ry} fill="#8DB6FF" />
        </svg>
        <div style={{ textAlign: 'center', color: T.text, fontSize: 32, fontWeight: 600, marginTop: 10 }}>{str(p.label)}</div>
      </div>
    )
  },
}

export const cache: ComponentDef = {
  name: 'cache',
  description: 'In-memory cache drawn as a memory module, with a stored key/value entry that can appear (Redis, Memcached).',
  props: { label: 'text under the module', title: 'small text inside', entry: 'stored key text', stored: '0..1 shows the entry', glow: 'colour role or empty' },
  defaults: { label: 'Cache', title: 'in memory', entry: 'profile:42 ✓', stored: 0 },
  box: () => ({ w: 270, h: 206 }),
  render: (p) => {
    const w = 270
    const h = 150
    const glow = glowOf(p.glow)
    const stored = num(p.stored)
    return (
      <div style={{ width: w, height: h + 56, fontFamily: T.fonts.sans }}>
        <div
          style={{
            width: w,
            height: h,
            borderRadius: 20,
            background: '#0C2B33',
            border: `3px solid ${T.teal}`,
            boxShadow: glow ? `0 0 44px ${glow}66` : 'none',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} style={{ position: 'absolute', bottom: -14, left: 26 + i * 33, width: 14, height: 12, background: T.teal, borderRadius: 2 }} />
          ))}
          <div style={{ color: T.teal, fontSize: 22, fontFamily: T.fonts.mono, opacity: 0.85 }}>{str(p.title)}</div>
          <div
            style={{
              marginTop: 10,
              padding: '6px 14px',
              borderRadius: 10,
              background: 'rgba(47,213,181,0.16)',
              color: '#BFF5EA',
              fontFamily: T.fonts.mono,
              fontSize: 24,
              opacity: stored,
              transform: `scale(${0.7 + 0.3 * stored})`,
            }}
          >
            {str(p.entry)}
          </div>
        </div>
        <div style={{ textAlign: 'center', color: T.text, fontSize: 32, fontWeight: 600, marginTop: 22 }}>{str(p.label)}</div>
      </div>
    )
  },
}

export const service: ComponentDef = {
  name: 'service',
  description: 'Generic system component: a panel with a library icon and a label (gateway, queue, worker, CDN, load balancer...). Use when no dedicated component exists.',
  props: { label: 'text', icon: 'icon name from the library', tint: 'icon colour role', sub: 'optional small line under the label', glow: 'colour role or empty' },
  defaults: { label: 'Service', icon: 'application-server', tint: 'blue', sub: '' },
  box: () => ({ w: 300, h: 220 }),
  render: (p) => {
    const glow = glowOf(p.glow)
    const svg = ICONS[str(p.icon)] ?? ''
    return (
      <div
        style={{
          width: 300,
          height: 220,
          borderRadius: 24,
          background: T.panel,
          border: `2px solid ${glow ?? '#35507F'}`,
          boxShadow: glow ? `0 0 40px ${glow}55` : 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          fontFamily: T.fonts.sans,
        }}
      >
        <div style={{ width: 160, height: 100, color: color(str(p.tint), T.blue) }} dangerouslySetInnerHTML={{ __html: svg }} />
        <div style={{ color: T.text, fontSize: 30, fontWeight: 600, marginTop: 8, whiteSpace: 'nowrap' }}>{str(p.label)}</div>
        {p.sub ? <div style={{ color: T.muted, fontSize: 20, fontFamily: T.fonts.mono, marginTop: 4 }}>{str(p.sub)}</div> : null}
      </div>
    )
  },
}

export const icon: ComponentDef = {
  name: 'icon',
  description: 'A bare library icon with an optional label, for light-weight actors (clients, users, devices).',
  props: { name: 'icon name', tint: 'colour role', label: 'optional text', size: 'width in px (default 220)' },
  defaults: { name: 'client-group', tint: 'blue', label: '', size: 220 },
  box: (p) => ({ w: num(p.size, 220), h: num(p.size, 220) * 0.625 + (p.label ? 50 : 0) }),
  render: (p) => {
    const w = num(p.size, 220)
    return (
      <div style={{ width: w, textAlign: 'center', fontFamily: T.fonts.sans }}>
        <div style={{ width: w, height: w * 0.625, color: color(str(p.tint), T.blue) }} dangerouslySetInnerHTML={{ __html: ICONS[str(p.name)] ?? '' }} />
        {p.label ? <div style={{ color: T.text, fontSize: 30, fontWeight: 600, marginTop: 8 }}>{str(p.label)}</div> : null}
      </div>
    )
  },
}
