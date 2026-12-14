import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getRemotionEnvironment, getStaticFiles, staticFile, useCurrentFrame } from 'remotion'
import { seek, writeStaticFile } from '@remotion/studio'
import type { Plan } from '../engine/compile'
import { frameAtTarget, timelineFound, timelineRoot } from './studioTimeline'

/**
 * Review notes inside Remotion Studio (no separate page).
 *
 * Right-click the timeline -> "Note at 0:24.3" box -> Add. Notes collect in a panel at
 * the top right; "Save notes" writes them to videos/<dir>/notes.json, which the agent
 * reads with `npm run studio:notes <video>` (time, frame, beat and its narration).
 *
 * Studio has no API for timeline menus, so right-click relies on Studio internals, kept in
 * ./studioTimeline.ts and guarded by its test. If a Remotion upgrade breaks them, "+ Note"
 * and ⌥N still add a note at the playhead, and the panel says right-click is unavailable.
 * Only mounted in the Studio, never in renders.
 */

export interface StudioNote {
  id: string
  /** Seconds from the start of the video. */
  t: number
  frame: number
  beat?: string
  text: string
  status: 'open' | 'done'
  created: string
}


const fmt = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`

export const StudioNotes = (props: { dir: string; plan: Plan }) => {
  const env = getRemotionEnvironment()
  if (!env.isStudio || env.isRendering) return null
  return <NotesUI {...props} />
}

const NotesUI = ({ dir, plan }: { dir: string; plan: Plan }) => {
  const frame = useCurrentFrame()
  const playhead = useRef(frame)
  playhead.current = frame
  const [notes, setNotes] = useState<StudioNote[]>([])
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState(true)
  const [draft, setDraft] = useState<{ frame: number; x: number; y: number; text: string } | null>(null)
  const file = `${dir}/notes.json`

  // load saved notes
  useEffect(() => {
    let live = true
    if (!getStaticFiles().some((f) => f.name === file)) return
    fetch(`${staticFile(file)}?t=${Date.now()}`)
      .then((r) => (r.ok ? r.json() : { notes: [] }))
      .then((j: { notes?: StudioNote[] }) => live && setNotes(j.notes ?? []))
      .catch(() => live && setNotes([]))
    return () => {
      live = false
    }
  }, [file])

  // right-click on the timeline opens the note box
  useEffect(() => {
    const onMenu = (e: MouseEvent) => {
      const el = e.target as Element | null
      if (!el || !timelineRoot(el)) return
      e.preventDefault()
      e.stopPropagation()
      const f = frameAtTarget(el, e.clientX, plan.durationInFrames) ?? playhead.current
      seek(f)
      setDraft({ frame: f, x: Math.min(e.clientX, window.innerWidth - 380), y: Math.max(12, e.clientY - 190), text: '' })
    }
    // fallback that never depends on Studio internals: ⌥N adds a note at the playhead
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable)) return
      if (e.altKey && e.code === 'KeyN') {
        e.preventDefault()
        atPlayhead()
      }
    }
    window.addEventListener('contextmenu', onMenu, true)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('contextmenu', onMenu, true)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [plan.durationInFrames]) // eslint-disable-line react-hooks/exhaustive-deps

  // is right-click available? (the timeline renders a moment after the canvas)
  const [rightClick, setRightClick] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setRightClick(timelineFound()), 2500)
    return () => clearTimeout(t)
  }, [])

  function atPlayhead() {
    setDraft({ frame: playhead.current, x: window.innerWidth - 400, y: 220, text: '' })
  }

  const beatAt = useCallback((f: number) => plan.beats.find((b) => f >= b.from && f < b.to)?.id, [plan.beats])

  const add = () => {
    if (!draft || !draft.text.trim()) return setDraft(null)
    const n: StudioNote = {
      id: `n${Date.now().toString(36)}`,
      t: +(draft.frame / plan.fps).toFixed(2),
      frame: draft.frame,
      beat: beatAt(draft.frame),
      text: draft.text.trim(),
      status: 'open',
      created: new Date().toISOString(),
    }
    setNotes((xs) => [...xs, n].sort((a, b) => a.frame - b.frame))
    setDirty(true)
    setOpen(true)
    setDraft(null)
  }

  const save = async () => {
    setStatus('saving…')
    try {
      await writeStaticFile({ filePath: file, contents: `${JSON.stringify({ notes }, null, 2)}\n` })
      setDirty(false)
      setStatus(`saved ${notes.length} note${notes.length === 1 ? '' : 's'}`)
    } catch (err) {
      setStatus(`not saved: ${(err as Error).message}`)
    }
  }

  const remove = (id: string) => {
    setNotes((xs) => xs.filter((n) => n.id !== id))
    setDirty(true)
  }
  const toggleDone = (id: string) => {
    setNotes((xs) => xs.map((n) => (n.id === id ? { ...n, status: n.status === 'open' ? 'done' : 'open' } : n)))
    setDirty(true)
  }

  const openCount = notes.filter((n) => n.status === 'open').length

  return createPortal(
    <div style={{ fontFamily: 'system-ui, sans-serif', fontSize: 13, color: '#E8ECF4' }}>
      {draft ? (
        <div style={{ ...box, position: 'fixed', left: draft.x, top: draft.y, width: 360, zIndex: 100000 }} onContextMenu={(e) => e.preventDefault()}>
          <div style={{ marginBottom: 8, fontWeight: 600 }}>
            Note at {fmt(draft.frame / plan.fps)} <span style={{ color: '#8EA0C2', fontWeight: 400 }}>· frame {draft.frame}{beatAt(draft.frame) ? ` · ${beatAt(draft.frame)}` : ''}</span>
          </div>
          <textarea
            autoFocus
            value={draft.text}
            placeholder="What is wrong here? (e.g. narration lags the picture)"
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            onKeyDown={(e) => {
              e.stopPropagation() // keep Studio shortcuts (space, arrows) out of the text box
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) add()
              if (e.key === 'Escape') setDraft(null)
            }}
            style={{ width: '100%', height: 90, boxSizing: 'border-box', background: '#0B1428', color: '#E8ECF4', border: '1px solid #2A3F6B', borderRadius: 6, padding: 8, font: 'inherit', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button style={btn} onClick={() => setDraft(null)}>Cancel</button>
            <button style={{ ...btn, background: '#38BDF8', color: '#06101F', borderColor: '#38BDF8' }} onClick={add}>Add note (⌘↵)</button>
          </div>
        </div>
      ) : null}

      <div style={{ ...box, position: 'fixed', top: 52, right: 16, width: open ? 340 : 'auto', zIndex: 99999, maxHeight: '60vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button style={{ ...btn, border: 'none', padding: 0, background: 'none', fontWeight: 600 }} onClick={() => setOpen(!open)}>
            {open ? '▾' : '▸'} Notes {openCount ? `(${openCount})` : ''}
          </button>
          <span style={{ flex: 1, color: dirty ? '#FBBF24' : '#8EA0C2', fontSize: 12 }}>{dirty ? 'unsaved' : status}</span>
          <button style={btn} title="Add a note at the playhead (⌥N)" onClick={atPlayhead}>
            + Note
          </button>
          <button style={{ ...btn, background: dirty ? '#38BDF8' : btn.background, color: dirty ? '#06101F' : btn.color }} onClick={save} disabled={!dirty}>
            Save notes
          </button>
        </div>
        {!rightClick ? (
          <div style={{ marginTop: 8, color: '#FBBF24', fontSize: 12 }}>
            Right-click on the timeline is unavailable (Remotion Studio changed). Use + Note or ⌥N at the playhead.
            Fix: studio/README.md, “If right-click notes stop working”.
          </div>
        ) : null}
        {open ? (
          <div style={{ overflowY: 'auto', marginTop: 8 }}>
            {notes.length === 0 ? <div style={{ color: '#8EA0C2' }}>Right-click the timeline (or + Note / ⌥N at the playhead) to add a note.</div> : null}
            {notes.map((n) => (
              <div key={n.id} style={{ display: 'flex', gap: 8, padding: '6px 0', borderTop: '1px solid #1E2C4A', opacity: n.status === 'done' ? 0.5 : 1 }}>
                <button style={{ ...btn, padding: '2px 6px', fontVariantNumeric: 'tabular-nums' }} title="Go to this moment" onClick={() => seek(n.frame)}>
                  {fmt(n.t)}
                </button>
                <div style={{ flex: 1, textDecoration: n.status === 'done' ? 'line-through' : 'none' }}>
                  {n.text}
                  {n.beat ? <div style={{ color: '#8EA0C2', fontSize: 11 }}>{n.beat}</div> : null}
                </div>
                <button style={{ ...btn, padding: '2px 6px' }} title={n.status === 'open' ? 'Mark done' : 'Reopen'} onClick={() => toggleDone(n.id)}>
                  {n.status === 'open' ? '✓' : '↺'}
                </button>
                <button style={{ ...btn, padding: '2px 6px' }} title="Delete" onClick={() => remove(n.id)}>
                  ✕
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}

const box: React.CSSProperties = { background: '#111A2E', border: '1px solid #2A3F6B', borderRadius: 8, padding: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.45)' }
const btn = { background: '#1A2744', color: '#E8ECF4', border: '1px solid #2A3F6B', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', font: 'inherit' } as const
