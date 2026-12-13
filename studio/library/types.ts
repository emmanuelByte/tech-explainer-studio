import type { ReactNode } from 'react'

export type Props = Record<string, unknown>

export interface RenderCtx {
  frame: number
  fps: number
}

/**
 * A library component. Videos place it as an actor (`"use": "<name>"`) and the
 * engine animates its props over time. Components are pure functions of props:
 * no timing logic inside, so every video can drive them differently.
 */
export interface ComponentDef {
  name: string
  /** One line for the catalog: what it shows and when to use it. */
  description: string
  /** Animatable / settable props with a short description each (written to the catalog). */
  props: Record<string, string>
  defaults: Props
  /** Unscaled size in px, centred on the actor position. Links attach to this box. */
  box: (p: Props) => { w: number; h: number }
  render: (p: Props, ctx: RenderCtx) => ReactNode
}

export const str = (v: unknown, d = ''): string => (v === undefined || v === null ? d : String(v))
export const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
