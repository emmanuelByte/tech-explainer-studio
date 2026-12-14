/**
 * Everything the review notes rely on from Remotion Studio's INTERNALS, in one place.
 *
 * Studio has no API for timeline menus, so right-click notes find the timeline in the
 * page by its class names and map the mouse x to a frame with Studio's own padding.
 * A Remotion upgrade can change these. `studioTimeline.test.ts` checks them against the
 * installed @remotion/studio and fails (in CI too) when they drift; the repair steps are
 * in studio/README.md ("If right-click notes stop working") and docs/adr/0002.
 *
 * If they do break, notes still work: "+ Note" in the panel and ⌥N add a note at the
 * playhead, and the panel says right-click is unavailable.
 */

/** The @remotion/studio version these values were checked against. */
export const VERIFIED_STUDIO_VERSION = '4.0.463'

/**
 * Timeline root (Timeline.js: 'css-reset ' + VERTICAL_SCROLLBAR_CLASSNAME). The render queue
 * uses the same classes, so a root only counts when it contains the tracks (timelineRoot).
 */
export const TIMELINE_SELECTOR = '.css-reset.__remotion-vertical-scrollbar'
/** Scrollable tracks area (TimelineScrollable.js: HORIZONTAL_SCROLLBAR_CLASSNAME). */
export const TRACKS_SELECTOR = '.__remotion-horizontal-scrollbar'
/** Studio's TIMELINE_PADDING (helpers/timeline-layout.js), px on each side of the tracks. */
export const TIMELINE_PADDING = 16

/** The raw class names / constants the test looks for in Studio's code. */
export const STUDIO_CONTRACT = {
  verticalScrollbarClass: '__remotion-vertical-scrollbar',
  horizontalScrollbarClass: '__remotion-horizontal-scrollbar',
  timelinePadding: TIMELINE_PADDING,
} as const

export interface TracksBox {
  left: number
  scrollLeft: number
  scrollWidth: number
}

/** Frame under clientX on a tracks area, Studio's getFrameFromX maths (clamped). */
export function frameFromX(clientX: number, box: TracksBox, durationInFrames: number): number | null {
  const span = box.scrollWidth - TIMELINE_PADDING * 2
  if (span <= 0 || durationInFrames < 1) return null
  const x = clientX - box.left + box.scrollLeft - TIMELINE_PADDING
  return Math.max(0, Math.min(durationInFrames - 1, Math.round((x / span) * (durationInFrames - 1))))
}

/** The timeline panel `el` is inside, or null (other panels share its classes). */
export function timelineRoot(el: Element): Element | null {
  const root = el.closest(TIMELINE_SELECTOR)
  return root && root.querySelector(TRACKS_SELECTOR) ? root : null
}

/** Frame under the mouse on Studio's timeline tracks, or null when the click is not on them. */
export function frameAtTarget(target: Element, clientX: number, durationInFrames: number): number | null {
  const tracks = target.closest(TRACKS_SELECTOR)
  if (!tracks || !timelineRoot(tracks)) return null
  const r = tracks.getBoundingClientRect()
  return frameFromX(clientX, { left: r.left, scrollLeft: tracks.scrollLeft, scrollWidth: tracks.scrollWidth }, durationInFrames)
}

/** Is the timeline in the page with the structure right-click notes expect? */
export const timelineFound = (doc: Document = document) => !!doc.querySelector(`${TIMELINE_SELECTOR} ${TRACKS_SELECTOR}`)
