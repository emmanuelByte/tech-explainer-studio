import type { ViteDevServer } from 'vite'
import { createReadStream, existsSync } from 'node:fs'
import { mkdir, readFile, readdir, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { readBody, sendError, sendJson } from './http'
import { atomicWriteFile } from './atomicFile'

/**
 * The studio review page (/watch): lists videos, serves a video's spec and narration fresh
 * from disk, its audio, and the timestamped notes Emmanuel leaves while watching
 * (videos/<dir>/notes.json, read by `npm run studio:notes <video>`).
 */
const DIR = /^[0-9]{2}-[a-z0-9-]+$/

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

export function studioPlugin() {
  return {
    name: 'studio-review',
    configureServer(server: ViteDevServer) {
      const videos = resolve(server.config.root, 'videos')

      // Narration audio, at the paths staticFile() gives inside the Player: /<dir>/audio/<beat>.wav
      server.middlewares.use(async (req, res, next) => {
        const m = req.url?.split('?')[0].match(/^\/([0-9]{2}-[a-z0-9-]+)\/(audio\/[A-Za-z0-9_.-]+\.wav)$/)
        if (!m) return next()
        const file = resolve(videos, m[1], m[2])
        if (!file.startsWith(videos) || !existsSync(file)) return next()
        const { size } = await stat(file)
        res.setHeader('Content-Type', 'audio/wav')
        res.setHeader('Content-Length', size)
        res.setHeader('Accept-Ranges', 'bytes')
        createReadStream(file).pipe(res)
      })

      server.middlewares.use('/api/studio', async (req, res, next) => {
        const parts = new URL(req.url ?? '/', 'http://localhost').pathname.split('/').filter(Boolean)
        try {
          if (parts[0] === 'videos' && parts.length === 1 && req.method === 'GET') {
            const dirs = (await readdir(videos, { withFileTypes: true })).filter((d) => d.isDirectory() && DIR.test(d.name) && existsSync(resolve(videos, d.name, 'video.json')))
            const list = await Promise.all(dirs.map(async (d) => ({ dir: d.name, title: (JSON.parse(await readFile(resolve(videos, d.name, 'video.json'), 'utf-8')) as { title?: string }).title ?? d.name })))
            return sendJson(res, 200, list.sort((a, b) => a.dir.localeCompare(b.dir)))
          }
          const dir = parts[1]
          if (!dir || !DIR.test(dir)) return next()
          const base = resolve(videos, dir)
          if (parts[0] === 'videos' && req.method === 'GET') {
            const spec = JSON.parse(await readFile(resolve(base, 'video.json'), 'utf-8'))
            const nPath = resolve(base, 'narration.json')
            const narration = existsSync(nPath) ? JSON.parse(await readFile(nPath, 'utf-8')) : undefined
            return sendJson(res, 200, { dir, spec, narration })
          }
          if (parts[0] === 'notes') {
            const path = resolve(base, 'notes.json')
            if (req.method === 'GET') {
              if (!existsSync(path)) return sendJson(res, 200, { notes: [] })
              return sendJson(res, 200, JSON.parse(await readFile(path, 'utf-8')))
            }
            if (req.method === 'PUT') {
              const body = JSON.parse((await readBody(req)) || '{}') as { notes?: StudioNote[] }
              if (!Array.isArray(body.notes)) return sendError(res, 400, 'Expected { notes: [] }.')
              const notes = body.notes
                .filter((n) => typeof n.text === 'string' && n.text.trim() && Number.isFinite(n.t))
                .map((n) => ({ id: String(n.id), t: Math.round(n.t * 10) / 10, frame: Math.round(n.frame), beat: n.beat, text: n.text.trim(), status: n.status === 'done' ? 'done' : 'open', created: n.created }))
                .sort((a, b) => a.t - b.t)
              await mkdir(base, { recursive: true })
              await atomicWriteFile(path, `${JSON.stringify({ notes }, null, 2)}\n`)
              return sendJson(res, 200, { notes })
            }
          }
          return next()
        } catch (error) {
          sendError(res, 500, error instanceof Error ? error.message : 'Studio request failed.')
        }
      })
    },
  }
}
