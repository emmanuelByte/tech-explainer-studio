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
