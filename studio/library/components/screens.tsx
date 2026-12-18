import { T } from '../tokens'
import { num, str, type ComponentDef } from '../types'

const W = 560
const H = 1000

const Skeleton = ({ w, h, frame, r = 10, mt = 0 }: { w: number | string; h: number; frame: number; r?: number; mt?: number }) => {
  const shift = ((frame * 14) % 900) - 300
  return (
    <div
      style={{
        width: w,
        height: h,
        marginTop: mt,
        borderRadius: r,
        background: `linear-gradient(90deg, #E3E8F1 0%, #E3E8F1 ${shift}px, #F1F4F9 ${shift + 120}px, #E3E8F1 ${shift + 240}px)`,
      }}
    />
  )
}

type Post = [string, string]
const DEFAULT_POSTS: Post[] = [
  ['Shipped dark mode today', 'Took three tries and one long night.'],
  ['Notes on rate limiting', 'Token buckets are simpler than they look.'],
  ['Weekend build log', 'A tiny CLI for my grocery list.'],
]

/** Fictional app profile screen in a phone frame: loading skeleton -> loaded content. */
export const phone: ComponentDef = {
  name: 'phone',
  description:
    'Phone showing a fictional app: a profile screen (`loaded` crossfades skeleton -> content) and a sign-in screen (`login` crossfades it in, with prompt counter and notice banner). Ties what the user sees to backend state.',
  props: {
    app: 'fictional app name',
    name: 'profile name',
    handle: 'profile handle',
    initials: 'avatar initials',
    loaded: '0 = skeleton + spinner, 1 = content',
    posts: 'array of [title, subtitle] pairs (max 3)',
    login: '0..1 crossfades a sign-in screen over everything (tween it)',
    prompt: 'small counter on the sign-in screen, e.g. "prompt #3" ("" hides it)',
    notice: 'banner on the sign-in screen, e.g. "Session ended. Sign in again." ("" hides it)',
    noticeTone: 'banner colour role (amber, red, blue)',
    email: 'email shown in the sign-in field',
    loginTitle: 'heading of the sign-in screen',
    code: '0..1 crossfades a one-time-code screen over the sign-in screen (tween it)',
    codeDigits: 'the code, e.g. "482 913"',
    codeTyped: 'how many digits are filled in (tween it to type them)',
    codeHint: 'line above the code boxes',
    codeDone: 'true shows a green "Verified" line',
  },
  defaults: { app: 'Orbit', name: 'Ada Okafor', handle: '@ada.builds', initials: 'AO', loaded: 0, posts: DEFAULT_POSTS, login: 0, prompt: '', notice: '', noticeTone: 'amber', email: 'ada@orbit.app', loginTitle: 'Sign in', code: 0, codeDigits: '482913', codeTyped: 0, codeHint: 'Enter the code from your phone', codeDone: false },
  box: () => ({ w: W, h: H }),
  render: (p, { frame }) => {
    const loaded = num(p.loaded)
    const spin = (frame * 12) % 360
    const posts = (Array.isArray(p.posts) ? (p.posts as Post[]) : DEFAULT_POSTS).slice(0, 3)
    return (
      <div style={{ width: W, height: H, borderRadius: 72, background: '#050A16', padding: 16, boxSizing: 'border-box', boxShadow: '0 40px 120px rgba(0,0,0,0.55), 0 0 0 2px #22345A' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 58, background: T.paper, overflow: 'hidden', position: 'relative', fontFamily: T.fonts.sans }}>
          <div style={{ height: 56, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ width: 120, height: 30, borderRadius: 20, background: '#050A16' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 36px 18px', borderBottom: '1px solid #E2E7F0' }}>
            <div style={{ fontWeight: 700, fontSize: 34, color: T.ink, letterSpacing: -0.5 }}>
              <span style={{ display: 'inline-block', width: 22, height: 22, borderRadius: 11, border: `5px solid ${T.blue}`, marginRight: 10, verticalAlign: -2 }} />
              {str(p.app)}
            </div>
            <div style={{ width: 34, height: 34, borderRadius: 17, border: '5px solid #D5DCE8', borderTopColor: T.blue, transform: `rotate(${spin}deg)`, opacity: 1 - loaded, boxSizing: 'border-box' }} />
          </div>

          <div style={{ position: 'absolute', inset: '150px 36px 0', opacity: 1 - loaded }}>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
              <Skeleton w={120} h={120} r={60} frame={frame} />
              <div style={{ flex: 1 }}>
                <Skeleton w="80%" h={30} frame={frame} />
                <Skeleton w="50%" h={22} frame={frame} mt={14} />
              </div>
            </div>
            <Skeleton w="100%" h={84} frame={frame} mt={36} r={16} />
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ marginTop: 34 }}>
                <Skeleton w="92%" h={22} frame={frame} />
                <Skeleton w="70%" h={22} frame={frame} mt={12} />
                <Skeleton w="100%" h={120} frame={frame} mt={14} r={16} />
              </div>
            ))}
          </div>

          <div style={{ position: 'absolute', inset: '150px 36px 0', opacity: loaded, transform: `translateY(${(1 - loaded) * 18}px)` }}>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
              <div style={{ width: 120, height: 120, borderRadius: 60, background: `linear-gradient(135deg, ${T.blue}, ${T.teal})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 44 }}>
                {str(p.initials)}
              </div>
              <div>
                <div style={{ fontSize: 36, fontWeight: 700, color: T.ink }}>{str(p.name)}</div>
                <div style={{ fontSize: 24, color: '#5B6B88', marginTop: 4 }}>{str(p.handle)}</div>
              </div>
            </div>
            <div style={{ display: 'flex', marginTop: 36, background: 'white', borderRadius: 16, padding: '18px 0', boxShadow: '0 2px 0 #E2E7F0' }}>
              {[
                ['128', 'Posts'],
                ['4.2k', 'Followers'],
                ['311', 'Following'],
              ].map(([n, l]) => (
                <div key={l} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: 30, fontWeight: 700, color: T.ink }}>{n}</div>
                  <div style={{ fontSize: 20, color: '#5B6B88' }}>{l}</div>
                </div>
              ))}
            </div>
            {posts.map(([t, s], i) => (
              <div key={i} style={{ marginTop: 30 }}>
                <div style={{ fontSize: 26, fontWeight: 600, color: T.ink }}>{t}</div>
                <div style={{ fontSize: 22, color: '#5B6B88', marginTop: 6 }}>{s}</div>
                <div style={{ height: 120, marginTop: 14, borderRadius: 16, background: ['#DCE8FF', '#D7F5EE', '#FFEFD6'][i] }} />
              </div>
            ))}
          </div>
          <LoginScreen p={p} frame={frame} />
          <CodeScreen p={p} frame={frame} />
        </div>
      </div>
    )
  },
}

const Field = ({ label, value, focus }: { label: string; value: string; focus?: boolean }) => (
  <div style={{ marginTop: 22 }}>
    <div style={{ fontSize: 20, color: '#5B6B88', marginBottom: 8 }}>{label}</div>
    <div style={{ height: 64, borderRadius: 14, border: `2px solid ${focus ? T.blue : '#D5DCE8'}`, background: 'white', display: 'flex', alignItems: 'center', padding: '0 18px', fontSize: 26, color: T.ink, boxShadow: focus ? `0 0 0 4px ${T.blue}33` : 'none' }}>{value}</div>
  </div>
)

const LoginScreen = ({ p, frame }: { p: Record<string, unknown>; frame: number }) => {
  const k = num(p.login)
  if (k <= 0.001) return null
  const caret = Math.floor(frame / 15) % 2 === 0 ? '|' : ' '
  const tone = { amber: T.amber, red: T.red, blue: T.blue, teal: T.teal }[str(p.noticeTone, 'amber')] ?? T.amber
  return (
    <div style={{ position: 'absolute', inset: '126px 0 0', background: T.paper, opacity: k, padding: '30px 36px', boxSizing: 'border-box', transform: `translateY(${(1 - k) * 18}px)` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: T.ink }}>{str(p.loginTitle, 'Sign in')}</div>
        {p.prompt ? <div style={{ padding: '6px 14px', borderRadius: 999, background: `${T.red}22`, color: '#C23545', fontSize: 22, fontWeight: 700 }}>{str(p.prompt)}</div> : null}
      </div>
      {p.notice ? (
        <div style={{ marginTop: 22, padding: '16px 18px', borderRadius: 14, background: `${tone}26`, border: `2px solid ${tone}`, color: T.ink, fontSize: 23, lineHeight: 1.35 }}>{str(p.notice)}</div>
      ) : null}
      <Field label="Email" value={str(p.email)} />
      <Field label="Password" value={`••••••••${caret}`} focus />
      <div style={{ marginTop: 34, height: 70, borderRadius: 16, background: T.blue, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700 }}>Sign in</div>
      <div style={{ marginTop: 26, textAlign: 'center', color: '#5B6B88', fontSize: 22 }}>Forgot password?</div>
    </div>
  )
}

const CodeScreen = ({ p, frame }: { p: Record<string, unknown>; frame: number }) => {
  const k = num(p.code)
  if (k <= 0.001) return null
  const digits = str(p.codeDigits, '482913').replace(/\s/g, '').split('')
  const typed = Math.floor(num(p.codeTyped) + 1e-6)
  const caret = Math.floor(frame / 15) % 2 === 0
  return (
    <div style={{ position: 'absolute', inset: '126px 0 0', background: T.paper, opacity: k, padding: '30px 36px', boxSizing: 'border-box', transform: `translateY(${(1 - k) * 18}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 700, color: T.ink }}>{str(p.loginTitle, 'Sign in')}</div>
      <div style={{ marginTop: 18, fontSize: 25, color: '#5B6B88', lineHeight: 1.35 }}>{str(p.codeHint)}</div>
      <div style={{ display: 'flex', gap: 10, marginTop: 34 }}>
        {digits.map((d, i) => {
          const on = i < typed
          const focus = i === typed && caret && !p.codeDone
          return (
            <div key={i} style={{ flex: 1, height: 92, borderRadius: 14, border: `2px solid ${on || focus ? T.blue : '#D5DCE8'}`, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.fonts.mono, fontSize: 46, fontWeight: 700, color: T.ink }}>
              {on ? d : focus ? '|' : ''}
            </div>
          )
        })}
      </div>
      {p.codeDone ? (
        <div style={{ marginTop: 30, padding: '16px 18px', borderRadius: 14, background: `${T.teal}2E`, border: `2px solid ${T.teal}`, color: T.ink, fontSize: 26, fontWeight: 700, textAlign: 'center' }}>✓ Verified</div>
      ) : (
        <div style={{ marginTop: 34, height: 70, borderRadius: 16, background: T.blue, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700 }}>Verify</div>
      )}
    </div>
  )
}

export interface NoteRow {
  id: string
  title: string
  preview?: string
  rev?: string
  state?: 'normal' | 'struck' | 'flash' | 'new'
}

const WifiBadge = ({ connected }: { connected: boolean }) => {
  const c = connected ? T.teal : T.amber
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 12, background: `${c}20`, border: `1.5px solid ${c}88` }}>
      <svg width={20} height={18} viewBox="0 0 24 20" fill="none">
        <path d="M2 7C7.5 2 16.5 2 22 7" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M5.5 11C9.2 7.6 14.8 7.6 18.5 11" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
        <circle cx={12} cy={16} r={2} fill={c} />
        {!connected ? <line x1={3} y1={17} x2={21} y2={3} stroke={T.red} strokeWidth={2.6} strokeLinecap="round" /> : null}
      </svg>
      <span style={{ fontSize: 16, fontWeight: 700, color: T.ink, letterSpacing: 0.4 }}>{connected ? 'ONLINE' : 'OFFLINE'}</span>
    </div>
  )
}

const NoteGlyph = ({ id }: { id: string }) => {
  const isToast = id.toUpperCase() === 'T'
  return isToast ? (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <path d="M4 20h4l10.5-10.5a2 2 0 0 0-2.8-2.8L5.2 17.2 4 20z" stroke={T.blue} strokeWidth={2.2} strokeLinejoin="round" />
    </svg>
  ) : (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <path d="M5 10h14l-1.5 9h-11L5 10z" stroke={T.amber} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M9 10l3-5 3 5" stroke={T.amber} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export const notesDevice: ComponentDef = {
  name: 'notesDevice',
  description:
    'Phone or laptop outline displaying a notes app (e.g. Orbit Notes) with online/offline status and syncable note cards (ID, title, optional preview, revision, normal/struck/flash/new state).',
  props: {
    device: '"phone" | "laptop"',
    app: 'app label, e.g. "Orbit Notes"',
    connected: 'true = online (teal Wi-Fi), false = offline (slashed Wi-Fi)',
    awake: 'true = screen lit, false = sleeping laptop screen',
    rows: 'array of { id, title, preview?, rev?, state? ("normal"|"struck"|"flash"|"new") }',
    active: 'id of highlighted row ("" for none)',
  },
  defaults: {
    device: 'phone',
    app: 'Orbit Notes',
    connected: true,
    awake: true,
    rows: [{ id: 'S', title: 'Shopping list', rev: 'v1', state: 'normal' }],
    active: '',
  },
  box: (p) => (p.device === 'laptop' ? { w: 460, h: 350 } : { w: 360, h: 460 }),
  render: (p) => {
    const isLaptop = p.device === 'laptop'
    const w = isLaptop ? 460 : 360
    const h = isLaptop ? 350 : 460
    const connected = p.connected !== false
    const awake = p.awake !== false
    const rows = Array.isArray(p.rows) ? (p.rows as NoteRow[]) : []
    const active = str(p.active)

    const screenContent = !awake ? (
      <div style={{ width: '100%', height: '100%', background: '#0A1328', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: T.muted, fontFamily: T.fonts.sans }}>
        <div style={{ fontSize: 24, fontWeight: 600 }}>Laptop asleep</div>
        <div style={{ fontSize: 18, marginTop: 6, opacity: 0.7 }}>closed · offline</div>
      </div>
    ) : (
      <div style={{ width: '100%', height: '100%', background: T.paper, display: 'flex', flexDirection: 'column', fontFamily: T.fonts.sans }}>
        {!isLaptop ? (
          <div style={{ height: 30, display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
            <div style={{ width: 78, height: 16, borderRadius: 10, background: '#050A16' }} />
          </div>
        ) : null}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: isLaptop ? '14px 18px 10px' : '6px 18px 10px', borderBottom: '1px solid #E2E7F0' }}>
          <div style={{ fontWeight: 700, fontSize: 22, color: T.ink, letterSpacing: -0.3 }}>{str(p.app, 'Orbit Notes')}</div>
          <WifiBadge connected={connected} />
        </div>
        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
          {rows.length === 0 ? (
            <div style={{ margin: 'auto', color: '#7D8BA6', fontSize: 20, fontWeight: 600 }}>No notes</div>
          ) : (
            rows.map((r) => {
              const st = r.state ?? 'normal'
              const isStruck = st === 'struck'
              const isFlash = st === 'flash'
              const isNew = st === 'new'
              const isActive = active !== '' && active === r.id
              const borderColor = isFlash ? T.red : isNew ? T.teal : isActive ? T.blue : '#DCE3EF'
              const bg = isFlash ? `${T.red}18` : isNew ? `${T.teal}18` : 'white'
              return (
                <div
                  key={r.id}
                  style={{
                    borderRadius: 14,
                    padding: '12px 14px',
                    background: bg,
                    border: `2px solid ${borderColor}`,
                    boxShadow: isFlash ? `0 0 18px ${T.red}44` : isActive ? `0 0 16px ${T.blue}33` : '0 2px 8px rgba(15,27,51,0.06)',
                    opacity: isStruck ? 0.55 : 1,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <NoteGlyph id={r.id} />
                      <span
                        style={{
                          fontSize: 23,
                          fontWeight: 700,
                          color: isFlash ? '#A81828' : T.ink,
                          textDecoration: isStruck ? 'line-through' : 'none',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {r.title}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span style={{ fontFamily: T.fonts.mono, fontSize: 16, fontWeight: 700, color: T.ink, background: '#E8EEF8', padding: '2px 7px', borderRadius: 6 }}>{r.id}</span>
                      {r.rev ? <span style={{ fontFamily: T.fonts.mono, fontSize: 15, color: '#5B6B88' }}>{r.rev}</span> : null}
                    </div>
                  </div>
                  {r.preview ? (
                    <div style={{ marginTop: 6, fontSize: 18, color: '#5B6B88', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.preview}
                    </div>
                  ) : null}
                </div>
              )
            })
          )}
        </div>
      </div>
    )

    if (isLaptop) {
      return (
        <div style={{ width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: w - 24, height: h - 24, borderRadius: 22, background: '#050A16', padding: 12, boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 0 2px #22345A' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden' }}>{screenContent}</div>
          </div>
          <div style={{ width: w, height: 22, borderRadius: '4px 4px 14px 14px', background: 'linear-gradient(180deg, #2B3B5E 0%, #16233F 100%)', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', boxShadow: '0 10px 24px rgba(0,0,0,0.45)' }}>
            <div style={{ width: 68, height: 6, borderRadius: '0 0 6px 6px', background: '#415580' }} />
          </div>
        </div>
      )
    }

    return (
      <div style={{ width: w, height: h, borderRadius: 44, background: '#050A16', padding: 12, boxSizing: 'border-box', boxShadow: '0 28px 70px rgba(0,0,0,0.55), 0 0 0 2px #22345A' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 34, overflow: 'hidden' }}>{screenContent}</div>
      </div>
    )
  },
}
