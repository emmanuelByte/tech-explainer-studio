import { COMPONENTS } from '../library/registry'
import { ICONS } from '../library/icons/index.generated'
import { COLOR_ROLES, isHex } from '../library/tokens'
import { SOUNDS } from '../library/sounds'
import { FORMATS, compile, SpecError } from './compile'
import type { Action, NarrationManifest, Recipe, VideoSpec } from './types'

export interface Problem {
  level: 'error' | 'warning'
  where: string
  message: string
}

const ACTIONS = ['enter', 'exit', 'move', 'set', 'pulse', 'draw', 'highlight', 'send', 'stream', 'badge', 'write', 'recipe', 'fx', 'shake', 'camera', 'sfx']
const ID = /^[A-Za-z0-9_-]+$/

/** Every problem in a video.json, with where it is and what to do. Errors stop a render; warnings do not. */
export function validateVideo(spec: VideoSpec, recipes: Record<string, Recipe>, narration?: NarrationManifest, dir?: string): Problem[] {
  const out: Problem[] = []
  const err = (where: string, message: string) => out.push({ level: 'error', where, message })
  const warn = (where: string, message: string) => out.push({ level: 'warning', where, message })

  if (!spec.id || !ID.test(spec.id)) err('id', 'id must use only letters, digits, "-" and "_".')
  if (dir && spec.id !== dir) err('id', `id "${spec.id}" must equal its folder name "${dir}".`)
  if (spec.format !== undefined && !(spec.format in FORMATS)) err('format', `format must be one of ${Object.keys(FORMATS).join(', ')}.`)
  if (spec.outro !== undefined && typeof spec.outro !== 'boolean') {
    const o = spec.outro
    if (typeof o !== 'object' || o === null) err('outro', 'outro must be true, false or { line?, handle?, seconds? }.')
    else {
      if (o.seconds !== undefined && !(o.seconds >= 2)) err('outro.seconds', 'outro.seconds must be at least 2 (the card needs ~2 s to build).')
      if (o.line !== undefined && (typeof o.line !== 'string' || o.line.length > 60)) err('outro.line', 'outro.line must be a short line (60 characters at most).')
    }
  }
  if (!Array.isArray(spec.beats) || spec.beats.length === 0) err('beats', 'A video needs at least one beat.')

  const beatIds = new Set<string>()
  for (const [i, b] of (spec.beats ?? []).entries()) {
    const w = `beats[${i}] (${b.id})`
    if (!b.id || !ID.test(b.id)) err(w, 'Beat id must use only letters, digits, "-" and "_".')
    if (beatIds.has(b.id)) err(w, `Duplicate beat id "${b.id}".`)
    beatIds.add(b.id)
    if (!b.say?.trim()) err(w, '"say" is empty. It holds the approved narration word for word.')
    if (b.speak !== undefined && !b.speak.trim()) err(w, '"speak" is empty. Remove it to speak "say".')
    if (b.key && !b.say.includes(b.key)) err(w, `key "${b.key}" does not appear in say. Copy the phrase exactly.`)
    if (b.keyColor) checkColor(b.keyColor, w + '.keyColor')
    if (b.seconds !== undefined && !(b.seconds > 0)) err(w, 'seconds must be > 0.')
    const t = b.audio
    if (t && ((t.trimStart ?? 0) < 0 || (t.trimEnd ?? 0) < 0)) err(w, 'Audio trims must be >= 0 seconds.')
    if (narration && !narration.beats[b.id] && !b.seconds) warn(w, 'No narration clip yet; length is estimated from the words. Run studio:narrate.')
    if (narration?.beats[b.id] && narration.beats[b.id].text !== (b.speak ?? b.say)) warn(w, 'Narration clip was recorded from different words. Run studio:narrate again.')
  }

  const actors = spec.actors ?? {}
  for (const [id, a] of Object.entries(actors)) {
    const w = `actors.${id}`
    const def = COMPONENTS[a.use]
    if (!def) {
      err(w, `Unknown component "${a.use}". Known: ${Object.keys(COMPONENTS).join(', ')}. Add new ones to studio/library (see CATALOG.md).`)
      continue
    }
    if (!Array.isArray(a.at) || a.at.length !== 2) err(w, 'at must be [x, y].')
    for (const k of Object.keys(a.props ?? {})) if (!(k in def.props)) warn(w, `"${a.use}" has no prop "${k}". Props: ${Object.keys(def.props).join(', ')}.`)
    for (const k of ['icon', 'name'] as const) {
      const v = a.props?.[k]
      if ((a.use === 'service' && k === 'icon') || (a.use === 'icon' && k === 'name')) {
        if (typeof v === 'string' && !(v in ICONS)) err(w, `Icon "${v}" is not in studio/library/icons. Known: ${Object.keys(ICONS).join(', ')}.`)
      }
    }
  }

  const links = spec.links ?? {}
  for (const [id, l] of Object.entries(links)) {
    if (!(l.from in actors)) err(`links.${id}`, `from "${l.from}" is not an actor.`)
    if (!(l.to in actors)) err(`links.${id}`, `to "${l.to}" is not an actor.`)
    if (l.color) checkColor(l.color, `links.${id}.color`)
  }

  function checkColor(c: string, where: string) {
    if (!(COLOR_ROLES as readonly string[]).includes(c) && !isHex(c)) warn(where, `"${c}" is not a colour role (${COLOR_ROLES.join(', ')}) or #hex.`)
  }

  const checkActions = (list: Action[], where: string, inRecipe: boolean) => {
    for (const [i, a] of list.entries()) {
      const w = `${where}[${i}] (${a.do})`
      if (!ACTIONS.includes(a.do)) {
        err(w, `Unknown action "${a.do}". Use one of ${ACTIONS.join(', ')}.`)
        continue
      }
      if (a.at === undefined) err(w, 'at is required.')
      const isParam = (v: unknown) => inRecipe && typeof v === 'string' && v.startsWith('$')
      if ('target' in a && a.target !== undefined && !isParam(a.target) && !(a.target in actors)) err(w, `target "${a.target}" is not an actor.`)
      if ('link' in a && a.link !== undefined && !isParam(a.link) && !(a.link in links)) err(w, `link "${a.link}" is not a link.`)
      for (const t of a.targets ?? []) if (!isParam(t) && !(t in actors)) err(w, `targets: "${t}" is not an actor.`)
      for (const l of a.links ?? []) if (!isParam(l) && !(l in links)) err(w, `links: "${l}" is not a link.`)
      if (a.do === 'badge' && !a.target && !a.link && !a.targets && !a.links) err(w, 'badge needs a target (actor) or a link.')
      if (a.do === 'camera' && a.focus !== undefined && !isParam(a.focus) && !(a.focus in actors)) err(w, `focus "${a.focus}" is not an actor.`)
      if (a.do === 'camera' && a.zoom !== undefined && !(a.zoom >= 0.5 && a.zoom <= 4)) err(w, 'camera zoom must be between 0.5 and 4.')
      if (a.do === 'sfx' && !isParam(a.sound) && !(SOUNDS as readonly string[]).includes(a.sound)) err(w, `Unknown sound "${a.sound}". Use one of ${SOUNDS.join(', ')}.`)
      if (a.do === 'fx' && !['rewind', 'flash'].includes(a.kind)) err(w, 'fx kind must be "rewind" or "flash".')
      if (a.do === 'stream' && !(a.every > 0)) err(w, 'stream needs every > 0 (seconds between chips).')
      if (a.do === 'set' && !inRecipe) {
        for (const t of a.targets ?? [a.target]) {
          const def = t in actors ? COMPONENTS[actors[t].use] : undefined
          if (def) for (const k of Object.keys(a.props ?? {})) if (!(k in def.props)) warn(w, `"${def.name}" has no prop "${k}".`)
        }
      }
      if ('color' in a && typeof a.color === 'string' && !isParam(a.color)) checkColor(a.color, w)
      if (a.do === 'recipe') {
        const r = recipes[a.name]
        if (!r) err(w, `Unknown recipe "${a.name}". Known: ${Object.keys(recipes).join(', ') || 'none'}.`)
        else {
          for (const p of Object.keys(r.params)) if (!(p in (a.args ?? {}))) err(w, `Recipe "${a.name}" needs argument "${p}" (${r.params[p]}).`)
          for (const p of Object.keys(a.args ?? {})) if (!(p in r.params)) warn(w, `Recipe "${a.name}" has no parameter "${p}".`)
        }
      }
    }
  }
  checkActions(spec.timeline ?? [], 'timeline', false)

  // Time references, recipe expansion and ranges are checked by compiling.
  if (!out.some((p) => p.level === 'error')) {
    try {
      const plan = compile(spec, recipes, narration)
      for (const a of plan.actions) {
        if (a.start < 0) err(`timeline (${a.do} at ${JSON.stringify(a.at)})`, 'starts before the video does.')
        else if (a.start > plan.durationInFrames) warn(`timeline (${a.do} at ${JSON.stringify(a.at)})`, 'starts after the video ends.')
        // recipe bodies were substituted: check their targets now
        if ('target' in a && a.target && !(a.target in actors)) err(`recipe action ${a.do}`, `target "${a.target}" is not an actor (check the recipe arguments).`)
        if ('link' in a && a.link && !(a.link in links)) err(`recipe action ${a.do}`, `link "${a.link}" is not a link (check the recipe arguments).`)
      }
    } catch (e) {
      if (e instanceof SpecError) err('timeline', e.message)
      else throw e
    }
  }
  return out
}

export function validateRecipe(r: Recipe, file: string): Problem[] {
  const out: Problem[] = []
  if (!r.name || !ID.test(r.name)) out.push({ level: 'error', where: file, message: 'Recipe needs a name of letters, digits, "-" and "_".' })
  if (!r.description) out.push({ level: 'error', where: file, message: 'Recipe needs a description (it goes into CATALOG.md).' })
  const used = new Set((JSON.stringify(r.actions).match(/\$(\w+)/g) ?? []).map((m) => m.slice(1)))
  for (const u of used) if (!(u in (r.params ?? {}))) out.push({ level: 'error', where: file, message: `"$${u}" is used but not declared in params.` })
  for (const p of Object.keys(r.params ?? {})) if (!used.has(p)) out.push({ level: 'warning', where: file, message: `param "${p}" is never used.` })
  return out
}
