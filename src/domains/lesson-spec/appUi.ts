import type { Layer } from '../../types'
import { baseLayer, staticKeyframe, type BuildContext } from './layerKit'
import { STAGE_PALETTE, STAGE_SURFACE } from './palette'
import type { SpecUiElement, StageTone } from './types'

const GAP = 12
const HEIGHTS: Record<SpecUiElement['kind'], number> = { banner: 38, field: 54, button: 50, avatar: 66, row: 34 }
const GLYPH: Partial<Record<StageTone, string>> = { positive: '✓ ', attention: '! ', danger: '✕ ' }
const FIELD_FILL = '#EEF2F9'
const MUTED_INK = '#475569'

export interface UiRow { element: SpecUiElement; top: number; height: number }

/** Pure vertical stack in unscaled units; the caller scales by the frame unit. */
export function layoutAppUi(elements: SpecUiElement[]): { rows: UiRow[]; height: number } {
  let top = 0
  const rows = elements.map((element) => {
    const row = { element, top, height: HEIGHTS[element.kind] }
    top += row.height + GAP
    return row
  })
  return { rows, height: Math.max(0, top - GAP) }
}

/** Room a phone screen leaves for UI under its title (unscaled units): keep in step with stage.ts sizing. */
export const APP_UI_ROOM = 268

/**
 * Draws a screen's UI as ordinary layers inside a state group. Everything sits on the light
 * surface palette, so text and fills inherit the contrast guarantees tested in stage.test.ts.
 */
export function appUiLayers(
  ctx: BuildContext, parentId: string, elements: SpecUiElement[], size: { width: number; height: number },
  topOffset: number, timing: { startFrame: number; endFrame: number }, start: number,
): Layer[] {
  const { theme, frame } = ctx
  const u = frame.unit
  const light = STAGE_PALETTE.light
  const ink = STAGE_SURFACE.light.ink
  const edge = STAGE_SURFACE.light.edge
  const inner = size.width - 44 * u
  const { rows } = layoutAppUi(elements)
  const layers: Layer[] = []
  let n = 0
  const yOf = (row: UiRow, within = 0) => -size.height / 2 + topOffset + (row.top + within) * u
  const box = (row: UiRow, props: Record<string, unknown>) => baseLayer(theme, 'rectangle', {
    id: `${parentId}__ui${n++}`, name: `${row.element.kind} box`, parentId, width: inner, height: row.height * u, borderRadius: 12 * u,
    ...timing, keyframes: staticKeyframe(start, 0, yOf(row, row.height / 2)), ...props,
  } as Parameters<typeof baseLayer>[2])
  const label = (row: UiRow, within: number, height: number, text: string, props: Record<string, unknown>, x = 0, width = inner - 28 * u) => baseLayer(theme, 'text', {
    id: `${parentId}__ui${n++}`, name: `${row.element.kind} text`, parentId, text, width, height: height * u,
    fontFamily: theme.typography.sans, textAlign: 'left', ...timing, keyframes: staticKeyframe(start, x, yOf(row, within)), ...props,
  } as Parameters<typeof baseLayer>[2])

  for (const row of rows) {
    const el = row.element
    if (el.kind === 'banner') {
      const tone = light[el.tone ?? 'neutral']
      layers.push(
        box(row, { fillColor: tone.fill, strokeEnabled: true, strokeColor: tone.accent, strokeWidth: 2 }),
        label(row, row.height / 2, 26, `${GLYPH[el.tone ?? 'neutral'] ?? ''}${el.text}`, { fontSize: 17 * u, fontWeight: '700', textColor: tone.accent }),
      )
    } else if (el.kind === 'field') {
      const focus = el.focus ? light[el.focus] : undefined
      const value = el.masked ? '•'.repeat(el.value.length || 8) : el.value
      layers.push(
        box(row, { fillColor: FIELD_FILL, strokeEnabled: true, strokeColor: focus?.accent ?? edge, strokeWidth: focus ? 3 : 2 }),
        label(row, 15, 20, el.label, { fontSize: 13 * u, fontWeight: '600', textColor: MUTED_INK }),
        label(row, 36, 28, value, { fontSize: 20 * u, fontWeight: '600', textColor: ink, fontFamily: el.masked ? theme.typography.mono : theme.typography.sans }),
      )
    } else if (el.kind === 'button') {
      const tone = light[el.tone ?? 'request']
      layers.push(
        box(row, { fillColor: tone.accent, borderRadius: 14 * u }),
        label(row, row.height / 2, 28, el.label, { fontSize: 19 * u, fontWeight: '700', textColor: STAGE_SURFACE.light.panel, textAlign: 'center' }),
      )
    } else if (el.kind === 'avatar') {
      const tone = light.request
      layers.push(
        baseLayer(theme, 'ellipse', {
          id: `${parentId}__ui${n++}`, name: 'avatar', parentId, width: 56 * u, height: 56 * u, fillColor: tone.fill, strokeEnabled: true, strokeColor: tone.accent, strokeWidth: 2,
          ...timing, keyframes: staticKeyframe(start, -inner / 2 + 28 * u, yOf(row, row.height / 2)),
        } as Parameters<typeof baseLayer>[2]),
        label(row, row.height / 2, 30, el.initials, { fontSize: 24 * u, fontWeight: '700', textColor: tone.accent, textAlign: 'center' }, -inner / 2 + 28 * u, 56 * u),
        label(row, el.detail ? 22 : row.height / 2, 28, el.name, { fontSize: 21 * u, fontWeight: '700', textColor: ink }, 38 * u, inner - 84 * u),
        ...(el.detail ? [label(row, 48, 20, el.detail, { fontSize: 15 * u, fontWeight: '600', textColor: MUTED_INK }, 38 * u, inner - 84 * u)] : []),
      )
    } else {
      layers.push(
        label(row, row.height / 2 - 2, 24, el.label, { fontSize: 16 * u, fontWeight: '600', textColor: MUTED_INK }, -inner / 4, inner / 2 - 8 * u),
        label(row, row.height / 2 - 2, 24, el.value, { fontSize: 17 * u, fontWeight: '700', textColor: ink, textAlign: 'right' }, inner / 4, inner / 2 - 8 * u),
        baseLayer(theme, 'rectangle', {
          id: `${parentId}__ui${n++}`, name: 'row divider', parentId, width: inner, height: 1.5 * u, fillColor: edge,
          ...timing, keyframes: staticKeyframe(start, 0, yOf(row, row.height - 1)),
        } as Parameters<typeof baseLayer>[2]),
      )
    }
  }
  return layers
}
