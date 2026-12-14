import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { STUDIO_CONTRACT, VERIFIED_STUDIO_VERSION, frameFromX } from './studioTimeline'

/**
 * Guards right-click review notes against Remotion upgrades. If this fails, follow
 * studio/README.md, "If right-click notes stop working".
 */
const require = createRequire(import.meta.url)
const pkgPath = require.resolve('@remotion/studio/package.json')
const studioDir = dirname(pkgPath)
const version = (JSON.parse(readFileSync(pkgPath, 'utf-8')) as { version: string }).version
const esm = join(studioDir, 'dist', 'esm')
const code = readdirSync(esm)
  .filter((f) => /\.(m?js)$/.test(f))
  .map((f) => readFileSync(join(esm, f), 'utf-8'))
  .join('\n')

const REPAIR = 'Remotion Studio changed: see studio/README.md "If right-click notes stop working".'

describe('Remotion Studio timeline contract (right-click notes)', () => {
  it('runs on the @remotion/studio version it was checked against', () => {
    expect(version, `@remotion/studio is ${version}, notes were verified on ${VERIFIED_STUDIO_VERSION}. ${REPAIR}`).toBe(VERIFIED_STUDIO_VERSION)
  })
  it('still has the timeline class names', () => {
    expect(code.includes(STUDIO_CONTRACT.verticalScrollbarClass), REPAIR).toBe(true)
    expect(code.includes(STUDIO_CONTRACT.horizontalScrollbarClass), REPAIR).toBe(true)
    // the timeline root: className "css-reset " + VERTICAL_SCROLLBAR_CLASSNAME, with the tracks inside
    expect(/className: ["']css-reset ["'] \+ VERTICAL_SCROLLBAR_CLASSNAME/.test(code), REPAIR).toBe(true)
    expect(/className: HORIZONTAL_SCROLLBAR_CLASSNAME/.test(code), REPAIR).toBe(true)
  })
  it('still pads the timeline the same way', () => {
    expect(code.match(/TIMELINE_PADDING = (\d+)/)?.[1], REPAIR).toBe(String(STUDIO_CONTRACT.timelinePadding))
  })
})

describe('frameFromX', () => {
  const box = { left: 100, scrollLeft: 0, scrollWidth: 1032 } // 1000 px of track
  it('maps the track ends to the first and last frame', () => {
    expect(frameFromX(116, box, 301)).toBe(0)
    expect(frameFromX(1116, box, 301)).toBe(300)
    expect(frameFromX(616, box, 301)).toBe(150)
  })
  it('accounts for horizontal scroll and clamps', () => {
    expect(frameFromX(116, { ...box, scrollLeft: 500, scrollWidth: 2032 }, 301)).toBe(75)
    expect(frameFromX(0, box, 301)).toBe(0)
    expect(frameFromX(5000, box, 301)).toBe(300)
  })
})
