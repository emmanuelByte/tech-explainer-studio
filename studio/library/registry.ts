import type { ComponentDef } from './types'
import { cache, database, icon, server, service } from './components/nodes'
import { phone } from './components/screens'
import { bigNumber, card, meter, text } from './components/readouts'

/**
 * Every component a video can `use`. To add one: write it in components/,
 * add it here, run `npm run studio:sync` (updates CATALOG.md). Nothing else.
 */
export const COMPONENTS: Record<string, ComponentDef> = Object.fromEntries(
  [server, database, cache, service, icon, phone, meter, bigNumber, text, card].map((c) => [c.name, c]),
)
