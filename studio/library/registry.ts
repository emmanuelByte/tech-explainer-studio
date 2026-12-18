import type { ComponentDef } from './types'
import { cache, database, icon, server, service } from './components/nodes'
import { notesDevice, phone } from './components/screens'
import { bigNumber, card, curveChart, meter, text } from './components/readouts'
import { kvTable, lifetimeBar, panel, tokenCard } from './components/security'
import { appTile, calendar, clock, frontDoor, personCard, pill, stickyNote } from './components/identity'

/**
 * Every component a video can `use`. To add one: write it in components/,
 * add it here, run `npm run studio:sync` (updates CATALOG.md). Nothing else.
 */
export const COMPONENTS: Record<string, ComponentDef> = Object.fromEntries(
  [server, database, cache, service, icon, phone, notesDevice, meter, bigNumber, text, card, curveChart, panel, tokenCard, kvTable, lifetimeBar, appTile, frontDoor, personCard, calendar, clock, stickyNote, pill].map((c) => [c.name, c]),
)
