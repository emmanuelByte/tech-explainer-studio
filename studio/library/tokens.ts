import { Easing, interpolate, spring } from 'remotion'

/**
 * House style. Every component and every video draws its colours, type and
 * motion from here. Specs refer to colours by ROLE name (blue, teal, ...),
 * never by hex, so a restyle happens in one place.
 */
export const T = {
  bg0: '#060D1F',
  bg1: '#12244A',
  line: '#2A3F6B',
  panel: '#0E1C3A',
  text: '#EAF0FA',
  muted: '#8EA0C2',
  blue: '#4C8DFF',
  teal: '#2FD5B5',
  amber: '#FFB547',
  red: '#FF5A6A',
  violet: '#A98BFF',
  paper: '#F5F7FB',
  ink: '#0F1B33',
  fonts: {
    sans: '"IBM Plex Sans", system-ui, sans-serif',
    hand: 'Kalam, "Comic Neue", cursive',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  },
} as const

/** Colour roles a spec may use. Meaning: blue = request, teal = cache/healthy, amber = attention, red = pressure/error. */
export const COLOR_ROLES = ['blue', 'teal', 'amber', 'red', 'violet', 'text', 'muted', 'line', 'ink', 'paper'] as const
export type ColorRole = (typeof COLOR_ROLES)[number]

/** Role name or #hex -> hex. Unknown strings pass through (so CSS colours still work). */
export const color = (c: string | undefined, fallback: string = T.text): string => {
  if (!c) return fallback
  if ((COLOR_ROLES as readonly string[]).includes(c)) return T[c as ColorRole]
  return c
}

export const ease = Easing.bezier(0.22, 1, 0.36, 1)
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1)
export const linear = (t: number) => t

/** Named easings a spec may use on any timed action. */
export const EASINGS = { ease, easeInOut, linear } as const
export type EasingName = keyof typeof EASINGS

/** Clamped interpolate: the workhorse for every state change. */
export const lerp = (f: number, input: number[], output: number[], easing: (t: number) => number = ease) =>
  interpolate(f, input, output, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing })

/** Springy 0 -> 1 entrance with a little overshoot. */
export const pop = (f: number, start: number, fps: number) =>
  f < start ? 0 : spring({ frame: f - start, fps, config: { damping: 13, stiffness: 170, mass: 0.8 } })

const hex = (h: string) => {
  const rgb = h.match(/^rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]
  const s = h.replace('#', '')
  const full = s.length === 3 ? s.split('').map((c) => c + c).join('') : s
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
}
export const isHex = (s: unknown): s is string => typeof s === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)

/** Mix two colours (role names, hex or rgb()). Returns #rrggbb so callers can append an alpha byte. */
export const mix = (a: string, b: string, t: number) => {
  const [x, y] = [hex(color(a)), hex(color(b))]
  const k = Math.min(1, Math.max(0, t))
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')
}

/** Motion presets: durations in seconds the engine uses when a spec does not say. */
export const MOTION = {
  enter: 0.6,
  exit: 0.3,
  move: 1.2,
  draw: 0.7,
  send: 0.75,
  set: 0.8,
  badgeHold: 2,
  write: 0.75,
} as const

export type Pt = { x: number; y: number }
