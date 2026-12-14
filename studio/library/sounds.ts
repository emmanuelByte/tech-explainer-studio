/**
 * Sound effects. Generated in code by studio/scripts/make-sounds.mjs (no samples, no
 * licences), written to videos/_sfx/<name>.wav (the Studio's public folder).
 * Keep them quiet under the voice: they punctuate actions, they never carry meaning.
 */
export const SOUNDS = ['click', 'tick', 'pop', 'whoosh', 'lock', 'slam', 'stamp', 'alarm', 'ding', 'chime', 'rewind', 'swell'] as const
export type Sound = (typeof SOUNDS)[number]
export const soundFile = (s: string) => `_sfx/${s}.wav`

/** What each sound is for (CATALOG.md). */
export const SOUND_NOTES: Record<Sound, string> = {
  click: 'a short UI click (a tick on a checklist, a button)',
  tick: 'a lighter, higher click for fast runs (list items racing)',
  pop: 'something appears (a card, a badge)',
  whoosh: 'something flies or the camera moves fast',
  lock: 'a padlock snaps shut',
  slam: 'a heavy impact (a door, many locks at once)',
  stamp: 'a seal or approval lands',
  alarm: 'a warning: something is wrong',
  ding: 'a small success',
  chime: 'a bigger success / resolution (two notes)',
  rewind: 'a tape-rewind sweep (flashbacks)',
  swell: 'a soft rising swell into a reveal',
}
