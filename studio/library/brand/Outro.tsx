import { AbsoluteFill } from 'remotion'
import { T, ease, lerp } from '../tokens'
import { BRAND, EMBLEM, WORDMARK } from './layerfathom'

export interface OutroProps {
  /** Frames since the outro started. */
  frame: number
  fps: number
  width: number
  height: number
  /** Closing line under the wordmark. Default: the tagline. */
  line?: string
  /** Handle shown last. Default "@layerfathom"; false hides it. */
  handle?: string | false
}

/** Seconds -> 0..1 progress, eased. */
const at = (frame: number, fps: number, from: number, dur: number) => lerp(frame / fps, [from, from + dur], [0, 1], ease)

/** Bounding box of the traced lettering inside the 2172x724 wordmark artwork. */
const LETTER_BOX = { x: 676, y: 256, w: 1242, h: 200 }

/**
 * The LayerFathom closing card. The scene dims to brand navy, the emblem builds
 * stratum by stratum while the cyan path draws down through it, then the wordmark,
 * the closing line and the handle arrive. Silent; about 3.5 s. Lays itself out for
 * portrait (stacked) or landscape (side by side).
 */
export const Outro = ({ frame, fps, width, height, line = BRAND.tagline, handle = BRAND.handle }: OutroProps) => {
  const portrait = height >= width
  const dim = at(frame, fps, 0, 0.45)
  const pathDraw = at(frame, fps, 0.35, 0.75)
  const word = at(frame, fps, 0.95, 0.55)
  const lineIn = at(frame, fps, 1.35, 0.5)
  const handleIn = at(frame, fps, 1.7, 0.5)

  const emblem = portrait ? 540 : 400
  const wordW = portrait ? 820 : 900
  const wordH = (wordW * LETTER_BOX.h) / LETTER_BOX.w
  const cx = width / 2
  const emblemPos = portrait ? { x: cx - emblem / 2, y: height * 0.5 - emblem - 30 } : { x: width * 0.1, y: height / 2 - emblem / 2 }
  const textX = portrait ? cx - wordW / 2 : width * 0.1 + emblem + 40
  const textY = portrait ? height * 0.5 + 10 : height / 2 - wordH / 2 - 40
  const align = portrait ? 'center' : 'left'
  const textW = portrait ? width : width - textX - 60

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: BRAND.navy, opacity: dim }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${portrait ? 42 : 50}%, ${BRAND.cyan}22, transparent 55%)`, opacity: dim }} />

      <svg viewBox="0 0 512 512" width={emblem} height={emblem} style={{ position: 'absolute', left: emblemPos.x, top: emblemPos.y, overflow: 'visible' }}>
        <defs>
          <clipPath id="lf-outro-path">
            <rect x={0} y={150} width={512} height={270 * pathDraw} />
          </clipPath>
        </defs>
        {EMBLEM.strata.map((pts, i) => {
          const p = at(frame, fps, 0.25 + i * 0.09, 0.5)
          return <polygon key={i} points={pts} fill={BRAND.white} opacity={p} transform={`translate(${(1 - p) * 60} ${(1 - p) * -30})`} />
        })}
        <polygon points={EMBLEM.path} fill={BRAND.cyan} clipPath="url(#lf-outro-path)" style={{ filter: `drop-shadow(0 0 ${12 * (1 - word)}px ${BRAND.cyan})` }} />
      </svg>

      <svg
        viewBox={`${LETTER_BOX.x} ${LETTER_BOX.y} ${LETTER_BOX.w} ${LETTER_BOX.h}`}
        width={wordW}
        height={wordH}
        style={{ position: 'absolute', left: textX, top: textY + (1 - word) * 24, opacity: word }}
      >
        <path d={WORDMARK.layer} fill={BRAND.white} fillRule="evenodd" />
        <path d={WORDMARK.fathom} fill={BRAND.cyan} fillRule="evenodd" />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: portrait ? 0 : textX,
          width: textW,
          top: textY + wordH + (portrait ? 44 : 30) + (1 - lineIn) * 16,
          textAlign: align,
          color: BRAND.white,
          opacity: lineIn * 0.92,
          fontFamily: T.fonts.sans,
          fontSize: portrait ? 50 : 44,
          fontWeight: 500,
          padding: portrait ? '0 80px' : 0,
          boxSizing: 'border-box',
        }}
      >
        {line}
      </div>

      {handle ? (
        <div
          style={{
            position: 'absolute',
            left: portrait ? 0 : textX,
            width: textW,
            top: textY + wordH + (portrait ? 150 : 110),
            textAlign: align,
            opacity: handleIn,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '14px 34px',
              borderRadius: 999,
              border: `2px solid ${BRAND.cyan}`,
              color: BRAND.cyan,
              fontFamily: T.fonts.mono,
              fontSize: portrait ? 40 : 34,
              fontWeight: 600,
              transform: `scale(${0.9 + 0.1 * handleIn})`,
            }}
          >
            {handle}
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  )
}
