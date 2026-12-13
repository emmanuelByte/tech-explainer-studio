import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Player, type PlayerRef } from '@remotion/player'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-sans/700.css'
import '@fontsource/kalam/700.css'
import '@fontsource/jetbrains-mono/600.css'
import { compile } from '../engine/compile'
import { VideoComposition, type VideoProps } from '../engine/VideoComposition'
import type { NarrationManifest, VideoSpec } from '../engine/types'
import { RECIPES } from '../library/recipes/index.generated'
import { T } from '../library/tokens'

/**
 * /watch/<video>: Emmanuel watches a studio video and pins notes to moments.
 * Click the timeline (or press N while watching) -> type what is wrong -> Enter.
 * Notes go to videos/<video>/notes.json; the agent reads them with `npm run studio:notes <video>`.
 */

type Note = { id: string; t: number; frame: number; beat?: string; text: string; status: 'open' | 'done'; created: string }
type Loaded = { dir: string; spec: VideoSpec; narration?: NarrationManifest }

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`
const ui = { bg: '#0A1328', panel: '#101D3A', line: '#263A66', text: '#EAF0FA', muted: '#8EA0C2' }

export function WatchScreen({ dir }: { dir?: string }) {
  const [videos, setVideos] = useState<{ dir: string; title: string }[]>([])
  const [video, setVideo] = useState<Loaded>()
  const [notes, setNotes] = useState<Note[]>([])
  const [frame, setFrame] = useState(0)
  const [draft, setDraft] = useState<{ frame: number; text: string }>()
  const [error, setError] = useState('')
  const player = useRef<PlayerRef>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/studio/videos').then((r) => r.json()).then(setVideos, () => setError('Could not list videos.'))
  }, [])

  useEffect(() => {
    if (!dir) return
    setVideo(undefined)
    Promise.all([fetch(`/api/studio/videos/${dir}`).then((r) => r.json()), fetch(`/api/studio/notes/${dir}`).then((r) => r.json())]).then(
      ([v, n]) => {
        if (v.error) return setError(v.error)
        setVideo(v)
        setNotes(n.notes ?? [])
      },
      () => setError(`Could not load ${dir}.`),
    )
  }, [dir])

  const [plan, planError] = useMemo(() => {
    if (!video) return [undefined, '']
    try {
      return [compile(video.spec, RECIPES, video.narration), '']
    } catch (e) {
      return [undefined, e instanceof Error ? e.message : String(e)]
    }
  }, [video])

  useEffect(() => {
    const p = player.current
    if (!p) return
    const on = (e: { detail: { frame: number } }) => setFrame(e.detail.frame)
    p.addEventListener('frameupdate', on)
    p.addEventListener('seeked', on)
    return () => {
      p.removeEventListener('frameupdate', on)
      p.removeEventListener('seeked', on)
    }
  }, [plan])

  const save = useCallback(
    (next: Note[]) => {
      setNotes(next)
      if (!dir) return
      fetch(`/api/studio/notes/${dir}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes: next }) })
        .then((r) => r.json())
        .then((r) => (r.error ? setError(r.error) : setNotes(r.notes)), () => setError('Saving the note failed.'))
    },
    [dir],
  )

  const startNote = useCallback((f: number) => {
    player.current?.pause()
    player.current?.seekTo(f)
    setDraft({ frame: f, text: '' })
    setTimeout(() => input.current?.focus(), 0)
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        startNote(player.current?.getCurrentFrame() ?? frame)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [frame, startNote])

  if (!dir || error || planError) {
    return (
      <Page>
        {error || planError ? <p style={{ color: T.red }}>{error || planError}</p> : null}
        <h1 style={{ fontSize: 22 }}>Watch & note: pick a video</h1>
        {videos.map((v) => (
          <a key={v.dir} href={`/watch/${v.dir}`} style={{ display: 'block', color: T.blue, fontSize: 18, margin: '10px 0' }}>
            {v.dir}: {v.title}
          </a>
        ))}
      </Page>
    )
  }
  if (!video || !plan) return <Page>Loading…</Page>

  const fps = plan.fps
  const total = plan.durationInFrames
  const beatAt = (f: number) => plan.beats.find((b) => f >= b.from && f < b.to) ?? plan.beats[plan.beats.length - 1]
  const addDraft = () => {
    if (!draft?.text.trim()) return setDraft(undefined)
    const b = beatAt(draft.frame)
    save([...notes, { id: `n${Date.now().toString(36)}`, t: draft.frame / fps, frame: draft.frame, beat: b?.id, text: draft.text.trim(), status: 'open', created: new Date().toISOString() }])
    setDraft(undefined)
  }
  const open = notes.filter((n) => n.status === 'open').length

  return (
    <Page>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 12 }}>
        <a href="/watch" style={{ color: ui.muted, fontSize: 14 }}>← videos</a>
        <h1 style={{ fontSize: 20, margin: 0 }}>{video.spec.title}</h1>
        <span style={{ color: ui.muted, fontSize: 14 }}>{dir} · {fmt(total / fps)} · {open} open note{open === 1 ? '' : 's'}</span>
        <span style={{ marginLeft: 'auto', color: ui.muted, fontSize: 13 }}>Click the timeline or press <b>N</b> to note the current moment</span>
      </div>

      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        <Player
          ref={player}
          component={VideoComposition as unknown as React.ComponentType<Record<string, unknown>>}
          inputProps={{ spec: video.spec, narration: video.narration, dir } satisfies VideoProps}
          durationInFrames={total}
          fps={fps}
          compositionWidth={plan.width}
          compositionHeight={plan.height}
          controls
          clickToPlay
          style={{ height: '68vh', aspectRatio: `${plan.width} / ${plan.height}`, borderRadius: 12, overflow: 'hidden', flex: 'none' }}
        />

        <div style={{ flex: 1, minWidth: 320, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ background: ui.panel, border: `1px solid ${draft ? T.amber : ui.line}`, borderRadius: 12, padding: 14 }}>
            <div style={{ fontSize: 13, color: ui.muted, marginBottom: 8 }}>
              {draft ? (
                <>
                  Note at <b style={{ color: T.amber }}>{fmt(draft.frame / fps)}</b> · beat <b>{beatAt(draft.frame)?.id}</b>: “{beatAt(draft.frame)?.beat.say}”
                </>
              ) : (
                <>Now at {fmt(frame / fps)} · beat <b>{beatAt(frame)?.id}</b></>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                ref={input}
                value={draft?.text ?? ''}
                placeholder="What's wrong here? e.g. narration lags the chip"
                onFocus={() => !draft && setDraft({ frame: player.current?.getCurrentFrame() ?? frame, text: '' })}
                onChange={(e) => setDraft((d) => ({ frame: d?.frame ?? frame, text: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addDraft()
                  if (e.key === 'Escape') setDraft(undefined)
                }}
                style={{ flex: 1, background: ui.bg, color: ui.text, border: `1px solid ${ui.line}`, borderRadius: 8, padding: '10px 12px', fontSize: 15 }}
              />
              <button onClick={addDraft} style={btn(T.amber)}>Add note</button>
            </div>
          </div>

          <div style={{ background: ui.panel, border: `1px solid ${ui.line}`, borderRadius: 12, padding: 6, maxHeight: '52vh', overflow: 'auto' }}>
            {notes.length === 0 ? <div style={{ color: ui.muted, padding: 10, fontSize: 14 }}>No notes yet.</div> : null}
            {notes.map((n) => (
              <div key={n.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 8px', borderBottom: `1px solid ${ui.line}`, opacity: n.status === 'done' ? 0.5 : 1 }}>
                <button onClick={() => player.current?.seekTo(n.frame)} style={{ ...btn(T.blue), minWidth: 64 }}>{fmt(n.t)}</button>
                <div style={{ flex: 1, fontSize: 14 }}>
                  <div style={{ textDecoration: n.status === 'done' ? 'line-through' : undefined }}>{n.text}</div>
                  <div style={{ color: ui.muted, fontSize: 12 }}>beat {n.beat}{n.status === 'done' ? ' · fixed' : ''}</div>
                </div>
                <button title="Mark fixed / reopen" onClick={() => save(notes.map((x) => (x.id === n.id ? { ...x, status: x.status === 'done' ? 'open' : 'done' } : x)))} style={btn(T.teal)}>
                  {n.status === 'done' ? '↺' : '✓'}
                </button>
                <button title="Delete" onClick={() => save(notes.filter((x) => x.id !== n.id))} style={btn(T.red)}>✕</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Timeline plan={plan} frame={frame} notes={notes} draft={draft?.frame} onPick={startNote} onSeek={(f) => player.current?.seekTo(f)} />
    </Page>
  )
}

function Timeline({ plan, frame, notes, draft, onPick, onSeek }: { plan: ReturnType<typeof compile>; frame: number; notes: Note[]; draft?: number; onPick: (f: number) => void; onSeek: (f: number) => void }) {
  const total = plan.durationInFrames
  const pct = (f: number) => `${(f / total) * 100}%`
  const pick = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    onPick(Math.max(0, Math.min(total - 1, Math.round(((e.clientX - r.left) / r.width) * total))))
  }
  return (
    <div style={{ marginTop: 18 }}>
      <div onClick={pick} title="Click to leave a note at this moment" style={{ position: 'relative', height: 74, background: ui.panel, borderRadius: 10, border: `1px solid ${ui.line}`, cursor: 'crosshair', overflow: 'hidden' }}>
        {plan.beats.map((b, i) => (
          <div key={b.id} title={b.beat.say} style={{ position: 'absolute', left: pct(b.from), width: pct(b.to - b.from), top: 0, bottom: 0, borderRight: `1px solid ${ui.line}`, background: i % 2 ? '#13254A' : 'transparent', padding: '6px 6px 0', boxSizing: 'border-box', overflow: 'hidden' }}>
            <div style={{ fontSize: 11, color: ui.muted, whiteSpace: 'nowrap' }}>{b.id}</div>
            {b.audio ? <div style={{ position: 'absolute', left: 4, right: 4, bottom: 8, height: 10, borderRadius: 3, background: `${T.teal}55` }} title="narration clip" /> : null}
          </div>
        ))}
        {notes.map((n) => (
          <div
            key={n.id}
            onClick={(e) => {
              e.stopPropagation()
              onSeek(n.frame)
            }}
            title={`${fmt(n.t)} ${n.text}`}
            style={{ position: 'absolute', left: pct(n.frame), top: 22, width: 14, height: 14, marginLeft: -7, borderRadius: 7, background: n.status === 'done' ? ui.muted : T.amber, border: `2px solid ${ui.bg}`, cursor: 'pointer' }}
          />
        ))}
        {draft !== undefined ? <div style={{ position: 'absolute', left: pct(draft), top: 0, bottom: 0, width: 2, background: T.amber }} /> : null}
        <div style={{ position: 'absolute', left: pct(frame), top: 0, bottom: 0, width: 2, background: T.text, pointerEvents: 'none' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: ui.muted, fontSize: 12, marginTop: 4 }}>
        <span>0:00</span>
        <span>teal bars = narration clips · amber dots = notes</span>
        <span>{fmt(total / plan.fps)}</span>
      </div>
    </div>
  )
}

const btn = (c: string): React.CSSProperties => ({ background: `${c}22`, color: c, border: `1px solid ${c}`, borderRadius: 8, padding: '8px 12px', fontSize: 14, cursor: 'pointer', fontWeight: 600 })

const Page = ({ children }: { children: React.ReactNode }) => (
  <div style={{ minHeight: '100vh', background: ui.bg, color: ui.text, fontFamily: '"IBM Plex Sans", system-ui, sans-serif', padding: '20px 28px', boxSizing: 'border-box' }}>{children}</div>
)

export default WatchScreen
