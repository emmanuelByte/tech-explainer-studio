import type { StageTone } from './types'

export type StageSurface = 'dark' | 'light'

/**
 * The only colours the stage uses. Roles follow the hero tokens: blue = request, teal = healthy,
 * amber = attention, red = pressure/failure, violet = renewal. Light surfaces use darker inks so
 * every badge and label keeps at least 4.5:1 against its own fill (checked in stage.test.ts).
 */
export const STAGE_PALETTE: Record<StageSurface, Record<StageTone, { accent: string; fill: string }>> = {
  dark: {
    neutral: { accent: '#8EA0C2', fill: '#1E2D50' },
    request: { accent: '#6FA3FF', fill: '#1B3568' },
    positive: { accent: '#2FD5B5', fill: '#12433F' },
    attention: { accent: '#FFB547', fill: '#4A3A1C' },
    danger: { accent: '#FF7A86', fill: '#4D2330' },
    renewal: { accent: '#B9A4FF', fill: '#33295E' },
  },
  light: {
    neutral: { accent: '#475569', fill: '#E6EAF2' },
    request: { accent: '#1D4ED8', fill: '#DCE7FF' },
    positive: { accent: '#0B6B59', fill: '#D3F3EA' },
    attention: { accent: '#7A4800', fill: '#FFEBC7' },
    danger: { accent: '#B4233A', fill: '#FDDDE2' },
    renewal: { accent: '#5337B8', fill: '#E5DEFF' },
  },
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Panel and ink colours per surface; text on these is what the palette contrast test measures. */
export const STAGE_SURFACE = {
  dark: { panel: '#101C3A', ink: '#EAF0FA', edge: '#4A6AA8' },
  light: { panel: '#F5F7FB', ink: '#0F1B33', edge: '#B8C4DB' },
} as const

/** A second channel beside colour, so state never relies on hue alone. */
const TONE_GLYPH: Partial<Record<StageTone, string>> = { positive: '✓ ', attention: '! ', danger: '✕ ' }
/** Only alert tones spend the accent on the whole panel edge (60-30-10); others keep the neutral edge. */
const ALERT_TONES: StageTone[] = ['attention', 'danger']
