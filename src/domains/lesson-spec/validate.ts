import { THEME_IDS } from './theme'
import { TECHNICAL_COMPONENT_KINDS } from '../../types'
import { APP_UI_ROOM, layoutAppUi } from './appUi'
import { narrationCueProblems, parseNarration } from './narration'
import { BULLET_LIMITS, CARD_LIMITS, COMPARISON_LIMITS, SEQUENCE_LIMITS, SPEC_DEFAULTS, STAGE_ACTION_KINDS, STAGE_ACTOR_KINDS, STAGE_SLOTS, TITLE_LIMITS, UI_ELEMENT_KINDS, type LessonSpec, type SpecIssue, type SpecUiElement } from './types'

const KINDS = new Set<string>(TECHNICAL_COMPONENT_KINDS)
const ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/
const DATABASE_INDEX_DIAGRAM_MODES = new Set([
  'million-rows', 'sequential-scan', 'index-intro', 'btree-anatomy',
  'btree-traversal', 'comparison', 'write-amplification', 'planner', 'takeaway',
])
const STAGE_TONES = new Set(['neutral', 'positive', 'attention', 'danger', 'request', 'renewal'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

/** Structural and referential validation. Returns every problem, not just the first. */
export function validateLessonSpec(input: unknown): SpecIssue[] {
  const issues: SpecIssue[] = []
  const add = (path: string, message: string) => issues.push({ path, message })

  if (!isRecord(input)) return [{ path: '', message: 'Spec must be a JSON object.' }]
  if (input.version !== 1) add('version', 'Must be 1.')
  if (typeof input.id !== 'string' || !ID_PATTERN.test(input.id)) add('id', 'Required lowercase slug (a-z, 0-9, - or _).')
  if (typeof input.title !== 'string' || !input.title.trim()) add('title', 'Required.')

  if (input.theme !== undefined && !(THEME_IDS as readonly unknown[]).includes(input.theme)) add('theme', `Must be one of: ${THEME_IDS.join(', ')}.`)
  if (input.canvas !== undefined) {
    if (!isRecord(input.canvas)) add('canvas', 'Must be an object.')
    else {
      for (const key of ['width', 'height', 'fps'] as const) {
        const value = input.canvas[key]
        if (value !== undefined && (typeof value !== 'number' || !Number.isInteger(value) || value <= 0)) {
          add(`canvas.${key}`, 'Must be a positive integer.')
        }
      }
    }
  }

  for (const key of ['intro', 'outro'] as const) {
    const value = input[key]
    if (value === undefined) continue
    if (!isRecord(value)) { add(key, 'Must be an object.'); continue }
    const text = key === 'intro' ? value.subtitle : value.text
    const field = key === 'intro' ? 'subtitle' : 'text'
    if (key === 'outro' && (typeof text !== 'string' || !text.trim())) add(`${key}.text`, 'Required.')
    else if (text !== undefined && (typeof text !== 'string' || text.length > TITLE_LIMITS.subtitle)) add(`${key}.${field}`, `Text of ${TITLE_LIMITS.subtitle} characters or fewer.`)
    const seconds = value.seconds
    if (seconds !== undefined && (typeof seconds !== 'number' || seconds < TITLE_LIMITS.seconds[0] || seconds > TITLE_LIMITS.seconds[1])) {
      add(`${key}.seconds`, `A number from ${TITLE_LIMITS.seconds[0]} to ${TITLE_LIMITS.seconds[1]}.`)
    }
  }
  if (input.titleTag !== undefined && typeof input.titleTag !== 'boolean') add('titleTag', 'Must be true or false.')
  if (typeof input.title === 'string' && input.title.length > TITLE_LIMITS.title) add('title', `Text of ${TITLE_LIMITS.title} characters or fewer.`)

  const ids = new Map<string, 'node' | 'edge'>()
  const actorIds = new Set<string>()
  const actors = Array.isArray(input.actors) ? input.actors : null
  const actorById = new Map<string, Record<string, unknown>>()
  if (input.actors !== undefined && !actors) add('actors', 'Must be an array.')
  if (actors && actors.length > 6) add('actors', 'Use at most 6 persistent actors so the stage remains legible.')
  const occupiedSlots = new Set<string>()
  actors?.forEach((actor, index) => {
    const path = `actors[${index}]`
    if (!isRecord(actor)) return add(path, 'Must be an object.')
    if (typeof actor.id !== 'string' || !ID_PATTERN.test(actor.id)) add(`${path}.id`, 'Required lowercase slug.')
    else if (actorIds.has(actor.id)) add(`${path}.id`, `Duplicate actor id "${actor.id}".`)
    else { actorIds.add(actor.id); actorById.set(actor.id, actor) }
    if (typeof actor.kind !== 'string' || !(STAGE_ACTOR_KINDS as readonly string[]).includes(actor.kind)) add(`${path}.kind`, `Must be one of: ${STAGE_ACTOR_KINDS.join(', ')}.`)
    if (typeof actor.slot !== 'string' || !(STAGE_SLOTS as readonly string[]).includes(actor.slot)) add(`${path}.slot`, `Must be one of: ${STAGE_SLOTS.join(', ')}.`)
    else if (occupiedSlots.has(actor.slot)) add(`${path}.slot`, `Slot "${actor.slot}" is already occupied.`)
    else occupiedSlots.add(actor.slot)
    if (typeof actor.title !== 'string' || !actor.title.trim() || actor.title.length > 36) add(`${path}.title`, 'Required text of 36 characters or fewer.')
    if (actor.lines !== undefined) {
      if (!Array.isArray(actor.lines) || actor.lines.length > 6) add(`${path}.lines`, 'Must contain at most 6 lines.')
      else actor.lines.forEach((line, lineIndex) => { if (typeof line !== 'string' || line.length > 48) add(`${path}.lines[${lineIndex}]`, 'Text of 48 characters or fewer.') })
    }
    if (actor.states !== undefined) {
      if (!isRecord(actor.states) || !Object.keys(actor.states).length || Object.keys(actor.states).length > 10) add(`${path}.states`, 'Must contain 1 to 10 named states.')
      else Object.entries(actor.states).forEach(([state, value]) => {
        const statePath = `${path}.states.${state}`
        if (!ID_PATTERN.test(state)) add(statePath, 'State names must be lowercase slugs.')
        if (!isRecord(value)) return add(statePath, 'Must be an object.')
        if (typeof value.label !== 'string' || !value.label.trim() || value.label.length > 32) add(`${statePath}.label`, 'Required text of 32 characters or fewer.')
        if (value.lines !== undefined && (!Array.isArray(value.lines) || value.lines.length > 6 || value.lines.some((line) => typeof line !== 'string' || line.length > 48))) add(`${statePath}.lines`, 'Must contain at most 6 lines of 48 characters or fewer.')
        if (value.tone !== undefined && (typeof value.tone !== 'string' || !STAGE_TONES.has(value.tone))) add(`${statePath}.tone`, `Must be one of: ${[...STAGE_TONES].join(', ')}.`)
        if (value.ui !== undefined) {
          if (actor.kind !== 'app-screen') add(`${statePath}.ui`, 'Only app-screen actors can show a ui.')
          else if (!Array.isArray(value.ui) || !value.ui.length) add(`${statePath}.ui`, 'Must be a non-empty array.')
          else {
            const layout = layoutAppUi(value.ui.filter((el): el is SpecUiElement => isRecord(el) && (UI_ELEMENT_KINDS as readonly string[]).includes(String(el.kind))))
            if (layout.height > APP_UI_ROOM) add(`${statePath}.ui`, 'Too many elements to fit the screen; remove one.')
            value.ui.forEach((el, uiIndex) => {
              const uiPath = `${statePath}.ui[${uiIndex}]`
              if (!isRecord(el) || !(UI_ELEMENT_KINDS as readonly string[]).includes(String(el.kind))) return add(uiPath, `kind must be one of: ${UI_ELEMENT_KINDS.join(', ')}.`)
              for (const key of ['text', 'label', 'value', 'initials', 'name', 'detail']) {
                if (el[key] !== undefined && (typeof el[key] !== 'string' || (el[key] as string).length > 28)) add(`${uiPath}.${key}`, 'Text of 28 characters or fewer.')
              }
              const required = { banner: ['text'], field: ['label', 'value'], button: ['label'], avatar: ['initials', 'name'], row: ['label', 'value'] }[el.kind as SpecUiElement['kind']]
              for (const key of required) if (typeof el[key] !== 'string' || !(el[key] as string).trim()) add(`${uiPath}.${key}`, 'Required.')
              for (const key of ['tone', 'focus']) if (el[key] !== undefined && (typeof el[key] !== 'string' || !STAGE_TONES.has(el[key] as string))) add(`${uiPath}.${key}`, `Must be one of: ${[...STAGE_TONES].join(', ')}.`)
            })
          }
        }
      })
    }
    if (actor.initialState !== undefined && (typeof actor.initialState !== 'string' || !isRecord(actor.states) || !Object.prototype.hasOwnProperty.call(actor.states, actor.initialState))) add(`${path}.initialState`, 'Must name a declared actor state.')
  })
  const nodes = Array.isArray(input.nodes) ? input.nodes : null
  const edges = Array.isArray(input.edges) ? input.edges : null
  const rawScenes = Array.isArray(input.scenes) ? input.scenes : null
  const hasDatabaseIndexDiagram = rawScenes?.some((scene) => isRecord(scene) && scene.databaseIndex !== undefined) ?? false
  if (!nodes || (!nodes.length && !hasDatabaseIndexDiagram && !actors?.length)) add('nodes', 'Must be a non-empty array unless the lesson uses a databaseIndex diagram or persistent actors.')
  if (!edges) add('edges', 'Must be an array (may be empty).')

  nodes?.forEach((node, index) => {
    const path = `nodes[${index}]`
    if (!isRecord(node)) return add(path, 'Must be an object.')
    if (typeof node.id !== 'string' || !ID_PATTERN.test(node.id)) add(`${path}.id`, 'Required lowercase slug.')
    else if (ids.has(node.id)) add(`${path}.id`, `Duplicate id "${node.id}".`)
    else ids.set(node.id, 'node')
    if (typeof node.kind !== 'string' || !KINDS.has(node.kind)) add(`${path}.kind`, `Must be one of: ${[...KINDS].join(', ')}.`)
    if (typeof node.label !== 'string' || !node.label.trim()) add(`${path}.label`, 'Required.')
    else if (node.label.length > 16) add(`${path}.label`, 'Keep labels to 16 characters or fewer so they fit the component.')
  })

  edges?.forEach((edge, index) => {
    const path = `edges[${index}]`
    if (!isRecord(edge)) return add(path, 'Must be an object.')
    if (typeof edge.id !== 'string' || !ID_PATTERN.test(edge.id)) add(`${path}.id`, 'Required lowercase slug.')
    else if (ids.has(edge.id)) add(`${path}.id`, `Duplicate id "${edge.id}".`)
    else ids.set(edge.id, 'edge')
    for (const end of ['from', 'to'] as const) {
      const value = edge[end]
      if (typeof value !== 'string') add(`${path}.${end}`, 'Required node id.')
    }
    if (edge.style !== undefined && edge.style !== 'solid' && edge.style !== 'dashed') add(`${path}.style`, 'Must be "solid" or "dashed".')
    if (edge.label !== undefined && (typeof edge.label !== 'string' || edge.label.length > 28)) add(`${path}.label`, 'Text of 28 characters or fewer.')
  })

  edges?.forEach((edge, index) => {
    if (!isRecord(edge)) return
    for (const end of ['from', 'to'] as const) {
      const value = edge[end]
      if (typeof value === 'string' && ids.get(value) !== 'node') add(`edges[${index}].${end}`, `"${value}" is not a node id.`)
    }
    if (edge.from === edge.to) add(`edges[${index}]`, 'An edge cannot connect a node to itself.')
  })

  const scenes = Array.isArray(input.scenes) ? input.scenes : null
  if (!scenes || !scenes.length) add('scenes', 'Must be a non-empty array.')
  const sceneIds = new Set<string>()
  const revealed = new Set<string>()
  const hidden = new Set<string>()
  const overlayIds = new Set<string>()
  const flowing = new Set<string>()
  const actionIds = new Set<string>()
  scenes?.forEach((scene, index) => {
    const path = `scenes[${index}]`
    if (!isRecord(scene)) return add(path, 'Must be an object.')
    if (typeof scene.id !== 'string' || !ID_PATTERN.test(scene.id)) add(`${path}.id`, 'Required lowercase slug.')
    else if (sceneIds.has(scene.id)) add(`${path}.id`, `Duplicate scene id "${scene.id}".`)
    else sceneIds.add(scene.id)
    if (typeof scene.title !== 'string' || !scene.title.trim()) add(`${path}.title`, 'Required.')
    if (typeof scene.narration !== 'string' || !scene.narration.trim()) add(`${path}.narration`, 'Required.')
    if (scene.durationSeconds !== undefined && (typeof scene.durationSeconds !== 'number' || scene.durationSeconds < 1)) {
      add(`${path}.durationSeconds`, 'Must be a number of at least 1.')
    }
    const reveal = scene.reveal
    if (reveal !== undefined) {
      if (!Array.isArray(reveal)) add(`${path}.reveal`, 'Must be an array of ids.')
      else reveal.forEach((id, i) => {
        if (typeof id !== 'string' || !ids.has(id)) return add(`${path}.reveal[${i}]`, `Unknown id "${String(id)}".`)
        if (revealed.has(id)) return add(`${path}.reveal[${i}]`, `"${id}" is already revealed in an earlier scene or earlier in this one.`)
        revealed.add(id)
      })
    }
    const overlayCueIds: string[] = []
    if (scene.card !== undefined) {
      const card = scene.card
      if (!isRecord(card)) add(`${path}.card`, 'Must be an object.')
      else {
        if (typeof card.id !== 'string' || !ID_PATTERN.test(card.id)) add(`${path}.card.id`, 'Required lowercase slug.')
        else if (ids.has(card.id) || overlayIds.has(card.id)) add(`${path}.card.id`, `Duplicate id "${card.id}".`)
        else overlayIds.add(card.id)
        if (card.title !== undefined && (typeof card.title !== 'string' || card.title.length > CARD_LIMITS.titleLength)) {
          add(`${path}.card.title`, `Text of ${CARD_LIMITS.titleLength} characters or fewer.`)
        }
        const lines = card.lines
        if (!Array.isArray(lines) || !lines.length || lines.length > CARD_LIMITS.lines) {
          add(`${path}.card.lines`, `Must be 1 to ${CARD_LIMITS.lines} lines.`)
        } else {
          lines.forEach((line, i) => {
            if (typeof line !== 'string' || line.length > CARD_LIMITS.lineLength) {
              add(`${path}.card.lines[${i}]`, `Text of ${CARD_LIMITS.lineLength} characters or fewer.`)
            }
          })
          if (typeof card.id === 'string') lines.forEach((_, i) => overlayCueIds.push(`${card.id}.${i + 1}`))
        }
      }
    }
    if (scene.comparison !== undefined) {
      if (scene.card !== undefined) add(`${path}.comparison`, 'Use either card or comparison in a scene, not both.')
      const comparison = scene.comparison
      if (!isRecord(comparison)) add(`${path}.comparison`, 'Must be an object.')
      else {
        if (typeof comparison.id !== 'string' || !ID_PATTERN.test(comparison.id)) add(`${path}.comparison.id`, 'Required lowercase slug.')
        else if (ids.has(comparison.id) || overlayIds.has(comparison.id)) add(`${path}.comparison.id`, `Duplicate id "${comparison.id}".`)
        else overlayIds.add(comparison.id)
        for (const side of ['left', 'right'] as const) {
          const value = comparison[side]
          const sidePath = `${path}.comparison.${side}`
          if (!isRecord(value)) { add(sidePath, 'Must be an object.'); continue }
          if (typeof value.title !== 'string' || !value.title.trim() || value.title.length > COMPARISON_LIMITS.titleLength) {
            add(`${sidePath}.title`, `Required text of ${COMPARISON_LIMITS.titleLength} characters or fewer.`)
          }
          const lines = value.lines
          if (!Array.isArray(lines) || !lines.length || lines.length > COMPARISON_LIMITS.lines) {
            add(`${sidePath}.lines`, `Must be 1 to ${COMPARISON_LIMITS.lines} lines.`)
          } else {
            lines.forEach((line, i) => {
              if (typeof line !== 'string' || line.length > COMPARISON_LIMITS.lineLength) {
                add(`${sidePath}.lines[${i}]`, `Text of ${COMPARISON_LIMITS.lineLength} characters or fewer.`)
              }
            })
            if (typeof comparison.id === 'string') lines.forEach((_, i) => overlayCueIds.push(`${comparison.id}.${side}.${i + 1}`))
          }
        }
      }
    }
    if (scene.bullets !== undefined) {
      if (scene.card !== undefined || scene.comparison !== undefined) add(`${path}.bullets`, 'Use only one overlay: card, comparison or bullets.')
      const bullets = scene.bullets
      if (!isRecord(bullets)) add(`${path}.bullets`, 'Must be an object.')
      else {
        if (typeof bullets.id !== 'string' || !ID_PATTERN.test(bullets.id)) add(`${path}.bullets.id`, 'Required lowercase slug.')
        else if (ids.has(bullets.id) || overlayIds.has(bullets.id)) add(`${path}.bullets.id`, `Duplicate id "${bullets.id}".`)
        else overlayIds.add(bullets.id)
        if (typeof bullets.title !== 'string' || !bullets.title.trim() || bullets.title.length > BULLET_LIMITS.titleLength) add(`${path}.bullets.title`, `Required text of ${BULLET_LIMITS.titleLength} characters or fewer.`)
        if (!Array.isArray(bullets.items) || !bullets.items.length || bullets.items.length > BULLET_LIMITS.items) add(`${path}.bullets.items`, `Must be 1 to ${BULLET_LIMITS.items} items.`)
        else {
          bullets.items.forEach((item, i) => {
            if (typeof item !== 'string' || !item.trim() || item.length > BULLET_LIMITS.itemLength) add(`${path}.bullets.items[${i}]`, `Text of ${BULLET_LIMITS.itemLength} characters or fewer.`)
          })
          if (typeof bullets.id === 'string') bullets.items.forEach((_, i) => overlayCueIds.push(`${bullets.id}.${i + 1}`))
        }
        if (bullets.tone !== undefined && !['neutral', 'positive', 'negative'].includes(String(bullets.tone))) add(`${path}.bullets.tone`, 'Must be neutral, positive or negative.')
      }
    }
    if (scene.sequence !== undefined) {
      if (scene.card !== undefined || scene.comparison !== undefined || scene.bullets !== undefined) add(`${path}.sequence`, 'Use only one overlay: card, comparison, bullets or sequence.')
      const sequence = scene.sequence
      if (!isRecord(sequence)) add(`${path}.sequence`, 'Must be an object.')
      else {
        if (typeof sequence.id !== 'string' || !ID_PATTERN.test(sequence.id)) add(`${path}.sequence.id`, 'Required lowercase slug.')
        else if (ids.has(sequence.id) || overlayIds.has(sequence.id)) add(`${path}.sequence.id`, `Duplicate id "${sequence.id}".`)
        else overlayIds.add(sequence.id)
        const participantIds = new Set<string>()
        if (!Array.isArray(sequence.participants) || sequence.participants.length < 2 || sequence.participants.length > SEQUENCE_LIMITS.participants) add(`${path}.sequence.participants`, `Must contain 2 to ${SEQUENCE_LIMITS.participants} participants.`)
        else sequence.participants.forEach((participant, participantIndex) => {
          const participantPath = `${path}.sequence.participants[${participantIndex}]`
          if (!isRecord(participant)) return add(participantPath, 'Must be an object.')
          if (typeof participant.id !== 'string' || !ID_PATTERN.test(participant.id)) add(`${participantPath}.id`, 'Required lowercase slug.')
          else if (participantIds.has(participant.id)) add(`${participantPath}.id`, `Duplicate id "${participant.id}".`)
          else participantIds.add(participant.id)
          if (typeof participant.label !== 'string' || !participant.label.trim() || participant.label.length > SEQUENCE_LIMITS.participantLabelLength) add(`${participantPath}.label`, `Required text of ${SEQUENCE_LIMITS.participantLabelLength} characters or fewer.`)
        })
        const messageIds = new Set<string>()
        if (!Array.isArray(sequence.messages) || !sequence.messages.length || sequence.messages.length > SEQUENCE_LIMITS.messages) add(`${path}.sequence.messages`, `Must contain 1 to ${SEQUENCE_LIMITS.messages} messages.`)
        else sequence.messages.forEach((message, messageIndex) => {
          const messagePath = `${path}.sequence.messages[${messageIndex}]`
          if (!isRecord(message)) return add(messagePath, 'Must be an object.')
          if (typeof message.id !== 'string' || !ID_PATTERN.test(message.id)) add(`${messagePath}.id`, 'Required lowercase slug.')
          else if (messageIds.has(message.id)) add(`${messagePath}.id`, `Duplicate id "${message.id}".`)
          else { messageIds.add(message.id); if (typeof sequence.id === 'string') overlayCueIds.push(`${sequence.id}.${message.id}`) }
          if (typeof message.from !== 'string' || !participantIds.has(message.from)) add(`${messagePath}.from`, 'Must name a sequence participant.')
          if (typeof message.to !== 'string' || !participantIds.has(message.to)) add(`${messagePath}.to`, 'Must name a sequence participant.')
          if (message.from === message.to) add(messagePath, 'A message cannot target its sender.')
          if (typeof message.label !== 'string' || !message.label.trim() || message.label.length > SEQUENCE_LIMITS.messageLabelLength) add(`${messagePath}.label`, `Required text of ${SEQUENCE_LIMITS.messageLabelLength} characters or fewer.`)
          if (message.kind !== undefined && !['sync', 'async', 'response'].includes(String(message.kind))) add(`${messagePath}.kind`, 'Must be sync, async or response.')
        })
      }
    }
    if (scene.databaseIndex !== undefined) {
      const diagram = scene.databaseIndex
      if (!isRecord(diagram)) add(`${path}.databaseIndex`, 'Must be an object.')
      else {
        if (typeof diagram.mode !== 'string' || !DATABASE_INDEX_DIAGRAM_MODES.has(diagram.mode)) {
          add(`${path}.databaseIndex.mode`, `Must be one of: ${[...DATABASE_INDEX_DIAGRAM_MODES].join(', ')}.`)
        }
        if (diagram.treatment !== undefined && !['embedded-activity', 'palette-consistent'].includes(String(diagram.treatment))) {
          add(`${path}.databaseIndex.treatment`, 'Must be "embedded-activity" or "palette-consistent".')
        }
      }
    }
    const actionCueIds: string[] = []
    if (scene.actions !== undefined) {
      if (!actors?.length) add(`${path}.actions`, 'Requires top-level actors.')
      if (!Array.isArray(scene.actions) || !scene.actions.length || scene.actions.length > 12) add(`${path}.actions`, 'Must contain 1 to 12 actions.')
      else scene.actions.forEach((action, actionIndex) => {
        const actionPath = `${path}.actions[${actionIndex}]`
        if (!isRecord(action)) return add(actionPath, 'Must be an object.')
        if (typeof action.id !== 'string' || !ID_PATTERN.test(action.id)) add(`${actionPath}.id`, 'Required lowercase slug.')
        else if (actionIds.has(action.id)) add(`${actionPath}.id`, `Duplicate action id "${action.id}".`)
        else { actionIds.add(action.id); actionCueIds.push(action.id) }
        if (typeof action.kind !== 'string' || !(STAGE_ACTION_KINDS as readonly string[]).includes(action.kind)) { add(`${actionPath}.kind`, `Must be one of: ${STAGE_ACTION_KINDS.join(', ')}.`); return }
        if (action.label !== undefined && (typeof action.label !== 'string' || !action.label.trim() || action.label.length > 40)) add(`${actionPath}.label`, 'Text of 40 characters or fewer.')
        if (action.tone !== undefined && (typeof action.tone !== 'string' || !STAGE_TONES.has(action.tone))) add(`${actionPath}.tone`, `Must be one of: ${[...STAGE_TONES].join(', ')}.`)
        const actor = typeof action.target === 'string' ? actorById.get(action.target) : undefined
        const hasState = (target: Record<string, unknown> | undefined, state: unknown) => typeof state === 'string' && isRecord(target?.states) && Object.prototype.hasOwnProperty.call(target.states, state)
        if (action.kind === 'send') {
          if (typeof action.from !== 'string' || !actorById.has(action.from)) add(`${actionPath}.from`, 'Must name a declared actor.')
          if (typeof action.to !== 'string' || !actorById.has(action.to)) add(`${actionPath}.to`, 'Must name a declared actor.')
          if (action.from === action.to) add(actionPath, 'A send action cannot target its sender.')
          if (typeof action.label !== 'string' || !action.label.trim()) add(`${actionPath}.label`, 'Required payload label.')
        } else {
          if (!actor) add(`${actionPath}.target`, 'Must name a declared actor.')
          if (!hasState(actor, action.state)) add(`${actionPath}.state`, 'Must name a declared state on target.')
          if (action.kind === 'rotate-credential') {
            const replacement = typeof action.replacement === 'string' ? actorById.get(action.replacement) : undefined
            if (!replacement) add(`${actionPath}.replacement`, 'Must name a declared replacement actor.')
            if (!hasState(replacement, action.replacementState)) add(`${actionPath}.replacementState`, 'Must name a declared state on replacement.')
          }
        }
      })
    }
    const extraCueIds: string[] = []
    if (scene.emphasize !== undefined) {
      if (!Array.isArray(scene.emphasize)) add(`${path}.emphasize`, 'Must be an array of node ids.')
      else scene.emphasize.forEach((id, i) => {
        const here = Array.isArray(scene.reveal) && scene.reveal.includes(id)
        if (typeof id !== 'string' || ids.get(id) !== 'node') add(`${path}.emphasize[${i}]`, `"${String(id)}" is not a node id.`)
        else if (!revealed.has(id) && !here) add(`${path}.emphasize[${i}]`, `"${id}" is not revealed yet.`)
        else extraCueIds.push(`emphasize:${id}`)
      })
    }
    if (scene.flow !== undefined) {
      if (!Array.isArray(scene.flow)) add(`${path}.flow`, 'Must be an array of edge ids.')
      else scene.flow.forEach((id, i) => {
        const here = Array.isArray(scene.reveal) && scene.reveal.includes(id)
        if (typeof id !== 'string' || ids.get(id) !== 'edge') add(`${path}.flow[${i}]`, `"${String(id)}" is not an edge id.`)
        else if (!revealed.has(id) && !here) add(`${path}.flow[${i}]`, `"${id}" is not revealed yet.`)
        else if (flowing.has(id)) add(`${path}.flow[${i}]`, `"${id}" already flows in an earlier scene (an edge can have one flow range).`)
        else { flowing.add(id); extraCueIds.push(`flow:${id}`) }
      })
    }
    const hide = scene.hide
    if (hide !== undefined) {
      if (!Array.isArray(hide)) add(`${path}.hide`, 'Must be an array of ids.')
      else hide.forEach((id, i) => {
        if (typeof id !== 'string' || !ids.has(id)) return add(`${path}.hide[${i}]`, `Unknown id "${String(id)}".`)
        if (!revealed.has(id) || (Array.isArray(reveal) && reveal.includes(id))) {
          return add(`${path}.hide[${i}]`, `"${id}" must be revealed in an earlier scene before it can be hidden.`)
        }
        if (hidden.has(id)) return add(`${path}.hide[${i}]`, `"${id}" is already hidden.`)
        hidden.add(id)
      })
    }
    if (typeof scene.narration === 'string' && scene.narration.trim()) {
      for (const problem of narrationCueProblems(scene.narration)) add(`${path}.narration`, problem)
      const parsed = parseNarration(scene.narration)
      if (!parsed.plain) add(`${path}.narration`, 'Must contain spoken text, not only cues.')
      const allowed = new Set<string>([
        ...(Array.isArray(scene.reveal) ? scene.reveal : []),
        ...(Array.isArray(scene.hide) ? scene.hide : []),
        ...overlayCueIds,
        ...actionCueIds,
        ...extraCueIds,
      ].filter((id): id is string => typeof id === 'string'))
      const seen = new Set<string>()
      for (const cue of parsed.cues) {
        if (!allowed.has(cue.id)) add(`${path}.narration`, `Cue "[[${cue.id}]]" is not in this scene's reveal, hide or overlay list.`)
        else if (seen.has(cue.id)) add(`${path}.narration`, `Cue "[[${cue.id}]]" appears more than once.`)
        seen.add(cue.id)
      }
    }
    const focus = scene.focus
    if (focus !== undefined) {
      if (!Array.isArray(focus) || !focus.length) add(`${path}.focus`, 'Must be a non-empty array of node ids.')
      else focus.forEach((id, i) => {
        if (typeof id !== 'string' || ids.get(id) !== 'node') add(`${path}.focus[${i}]`, `"${String(id)}" is not a node id.`)
        else if (hidden.has(id)) add(`${path}.focus[${i}]`, `"${id}" is hidden by this or an earlier scene.`)
      })
    }
  })

  actors?.forEach((actor, index) => {
    const spotlight = actor.spotlight
    if (spotlight === undefined) return
    if (!isRecord(spotlight) || typeof spotlight.until !== 'string' || !actionIds.has(spotlight.until)) add(`actors[${index}].spotlight.until`, 'Must name a declared action id.')
  })

  // Every node and edge must be shown by some scene, or it would never appear.
  for (const [id] of ids) {
    if (!revealed.has(id)) add('scenes', `"${id}" is declared but never revealed by any scene.`)
  }

  // An edge can only appear after both of its nodes.
  if (!issues.length && scenes && edges) {
    const shown = new Set<string>()
    const gone = new Set<string>()
    for (const scene of scenes as Array<{ reveal?: string[]; hide?: string[] }>) {
      for (const id of scene.hide ?? []) gone.add(id)
      for (const id of scene.reveal ?? []) {
        const edge = (edges as Array<{ id: string; from: string; to: string }>).find((candidate) => candidate.id === id)
        if (edge && (!shown.has(edge.from) || !shown.has(edge.to))) {
          add('scenes', `Edge "${id}" is revealed before both its nodes ("${edge.from}", "${edge.to}").`)
        } else if (edge && (gone.has(edge.from) || gone.has(edge.to))) {
          add('scenes', `Edge "${id}" is revealed after one of its nodes was hidden.`)
        }
        shown.add(id)
      }
    }
  }

  if (nodes && !issues.length) {
    // Graph validity does not depend on the canvas: a cycle breaks every layout.
    const ranks = rankCount(input as unknown as LessonSpec)
    if (ranks === null) add('edges', 'Edges form a cycle; the layout needs a directed acyclic graph.')
    else {
      // Landscape lays ranks out as columns; portrait stacks them, so only landscape is width-limited.
      const canvas = isRecord(input.canvas) ? input.canvas : {}
      const width = typeof canvas.width === 'number' ? canvas.width : SPEC_DEFAULTS.width
      const height = typeof canvas.height === 'number' ? canvas.height : SPEC_DEFAULTS.height
      if (width >= height && (ranks - 1) * 400 + 240 + 80 > width) add('nodes', `The graph is ${ranks} columns deep and will not fit a ${width}px canvas.`)
    }
  }

  return issues
}

/** Number of left-to-right columns, or null when the edges contain a cycle. */
export function rankCount(spec: Pick<LessonSpec, 'nodes' | 'edges'>): number | null {
  const ranks = computeRanks(spec)
  if (!ranks) return null
  if (!ranks.size) return 0
  return Math.max(...ranks.values()) + 1
}

/** Longest-path ranking; null on a cycle. */
export function computeRanks(spec: Pick<LessonSpec, 'nodes' | 'edges'>): Map<string, number> | null {
  const rank = new Map<string, number>(spec.nodes.map((node) => [node.id, 0]))
  for (let pass = 0; pass <= spec.nodes.length; pass += 1) {
    let changed = false
    for (const edge of spec.edges) {
      const next = (rank.get(edge.from) ?? 0) + 1
      if (next > (rank.get(edge.to) ?? 0)) {
        rank.set(edge.to, next)
        changed = true
      }
    }
    if (!changed) return rank
  }
  return null
}
