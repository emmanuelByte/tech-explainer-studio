import { useEffect, useRef } from 'react'
import { Audio, OffthreadVideo, Sequence, getRemotionEnvironment, useCurrentFrame, useVideoConfig } from 'remotion'
import { CameraTrack, CaptionSettings, Connector, ConnectorPort, Layer, GradientStop, FillType, Scene, ScriptDocument, VideoSegment } from '../types'
import { resolveLayersToGlobalFrames } from '../domains/scenes/layerTiming'
import { sceneOpacityFactors } from '../domains/scenes/transitions'
import { buildTransform, buildFilter, buildBoxShadow } from './interpolateProps'
import { useStore } from '../store'
import { resolveLayerAnimation } from '../animationProperties'
import { styledSvgDataUrl } from '../svgImage'
import { resolveConnector } from '../domains/connectors/resolve'
import { connectorDash, connectorDrawProgress, connectorLineDash, connectorPulses } from '../domains/connectors/draw'
import { pointAtDistance } from '../domains/connectors/geometry'
import { sketchPathVariants, sketchPolylineVariants, sketchPrimitiveVariants, type SketchPrimitive } from '../domains/sketch/geometry'
import { normalizedDrawStroke } from '../domains/sketch/draw'
import { cameraTransform, resolveCamera } from '../domains/camera/model'
import { captionOpacity, segmentAtFrame } from '../domains/narration/model'
import { isEffectivelyMuted } from '../domains/audio/mixing'
import { speedAtFrame } from './videoSegments'
import { captionMetrics } from '../domains/lesson-spec/frame'

function getBackground(fillType: FillType, fillColor: string, stops: GradientStop[], angle: number): string {
  if (fillType === 'none') return 'transparent'
  if (fillType === 'solid') return fillColor
  const stopsStr = stops.map((s) => `${s.color} ${s.position}%`).join(', ')
  if (fillType === 'linear-gradient') return `linear-gradient(${angle}deg, ${stopsStr})`
  if (fillType === 'radial-gradient') return `radial-gradient(circle, ${stopsStr})`
  return fillColor
}

function textStyleForIndex(layer: Layer, index: number) {
  return [...(layer.textSpans ?? [])].reverse().find((span) => index >= span.start && index < span.end)
}

function charRevealStyle(mode: Layer['textRevealMode'], progress: number): React.CSSProperties {
  const t = Math.max(0, Math.min(1, progress))
  if (mode === 'char-pop') {
    return {
      opacity: t,
      transform: `scale(${0.25 + t * 0.75}) translateY(${(1 - t) * 4}px)`,
      transformOrigin: '50% 80%',
    }
  }
  if (mode === 'char-fall') {
    return {
      opacity: t,
      transform: `translateY(${(1 - t) * -28}px) rotate(${(1 - t) * -10}deg)`,
      filter: t < 1 ? `blur(${(1 - t) * 2}px)` : undefined,
    }
  }
  if (mode === 'char-rise') {
    return {
      opacity: t,
      transform: `translateY(${(1 - t) * 20}px) scale(${0.92 + t * 0.08})`,
      filter: t < 1 ? `blur(${(1 - t) * 3}px)` : undefined,
    }
  }
  if (mode === 'char-spin') {
    return {
      opacity: t,
      transform: `rotateX(${(1 - t) * 90}deg) rotateZ(${(1 - t) * -18}deg) scale(${0.85 + t * 0.15})`,
      transformOrigin: '50% 60%',
    }
  }
  if (mode === 'char-blur') {
    return {
      opacity: t,
      transform: `translateY(${(1 - t) * 8}px)`,
      filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined,
    }
  }
  return {}
}

function wordRevealStyle(progress: number): React.CSSProperties {
  const t = Math.max(0, Math.min(1, progress))
  return {
    display: 'inline-block',
    opacity: t,
    transform: `translateY(${(1 - t) * 24}px)`,
    filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined,
    willChange: t < 1 ? 'transform, opacity, filter' : undefined,
  }
}

function styledTextRuns(layer: Layer, start: number, end: number) {
  const spans = (layer.textSpans ?? [])
    .filter((span) => span.end > start && span.start < end)
    .sort((a, b) => a.start - b.start)
  const runs: { text: string; style?: typeof spans[number] }[] = []
  let cursor = start
  spans.forEach((span) => {
    const runStart = Math.max(start, Math.min(end, span.start))
    const runEnd = Math.max(runStart, Math.min(end, span.end))
    if (runStart > cursor) runs.push({ text: layer.text.slice(cursor, runStart) })
    if (runEnd > runStart) runs.push({ text: layer.text.slice(runStart, runEnd), style: span })
    cursor = Math.max(cursor, runEnd)
  })
  if (cursor < end) runs.push({ text: layer.text.slice(cursor, end) })
  return runs.length ? runs : [{ text: layer.text.slice(start, end) }]
}

function renderStyledTextRange(layer: Layer, start: number, end: number) {
  return styledTextRuns(layer, start, end).map((run, idx) => (
    <span
      key={idx}
      style={{
        fontFamily: run.style?.fontFamily,
        fontSize: run.style?.fontSize,
        fontWeight: run.style?.fontWeight,
        color: run.style?.textColor,
        letterSpacing: run.style?.letterSpacing,
      }}
    >
      {run.text}
    </span>
  ))
}

function renderPlainTypewriterText(layer: Layer, charProgress: number) {
  const progress = Math.max(0, Math.min(1, charProgress))
  if (progress >= 0.999) return renderStyledTextRange(layer, 0, layer.text.length)
  const visible = Math.floor(layer.text.length * progress)
  return Array.from({ length: layer.text.length }, (_, index) => {
    const char = layer.text[index]
    if (char === '\n') return <br key={index} />
    const style = textStyleForIndex(layer, index)
    return (
      <span
        key={index}
        style={{
          visibility: index < visible ? 'visible' : 'hidden',
          fontFamily: style?.fontFamily,
          fontSize: style?.fontSize,
          fontWeight: style?.fontWeight,
          color: style?.textColor,
          letterSpacing: style?.letterSpacing,
        }}
      >
        {char}
      </span>
    )
  })
}

function renderAnimatedText(layer: Layer, charProgress: number) {
  const progress = Math.max(0, Math.min(1, charProgress))
  const mode = layer.textRevealMode ?? 'plain'
  if (mode === 'plain') {
    return renderPlainTypewriterText(layer, progress)
  }

  if (mode === 'word-rise') {
    const tokens = Array.from(layer.text.matchAll(/\s+|\S+/g))
    const wordCount = tokens.filter((token) => /\S/.test(token[0])).length
    const reveal = progress * Math.max(1, wordCount)
    let wordIndex = 0

    return tokens.map((token, index) => {
      const text = token[0]
      const start = token.index ?? 0
      const end = start + text.length
      if (!/\S/.test(text)) return <span key={index} style={{ whiteSpace: 'pre-wrap' }}>{text}</span>

      const wordT = Math.max(0, Math.min(1, reveal - wordIndex))
      wordIndex += 1
      return (
        <span key={index} style={wordRevealStyle(wordT)}>
          {renderStyledTextRange(layer, start, end)}
        </span>
      )
    })
  }

  const chars = Array.from(layer.text)
  const reveal = progress * chars.length
  return chars.map((char, index) => {
    if (char === '\n') return <br key={index} />
    const style = textStyleForIndex(layer, index)
    const charT = Math.max(0, Math.min(1, reveal - index))
    return (
      <span
        key={index}
        style={{
          display: 'inline-block',
          fontFamily: style?.fontFamily,
          fontSize: style?.fontSize,
          fontWeight: style?.fontWeight,
          color: style?.textColor,
          letterSpacing: style?.letterSpacing,
          willChange: charT < 1 ? 'transform, opacity, filter' : undefined,
          ...charRevealStyle(mode, charT),
        }}
      >
        {char}
      </span>
    )
  })
}

function renderWheelText(layer: Layer) {
  const mask = (value: string): React.CSSProperties => ({
    WebkitMaskImage: value,
    maskImage: value,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
  })
  const textBlock: React.CSSProperties = {
    width: '100%',
    textAlign: layer.textAlign,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        style={{
          ...textBlock,
          ...mask('linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.15) 24%, rgba(0,0,0,0.85) 52%, #000 100%)'),
        }}
      >
        {renderStyledTextRange(layer, 0, layer.text.length)}
      </div>
      <div
        aria-hidden
        style={{
          ...textBlock,
          ...mask('linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.65) 42%, transparent 74%, transparent 100%)'),
          position: 'absolute',
          inset: 0,
          filter: 'blur(8px)',
          opacity: 0.68,
          pointerEvents: 'none',
        }}
      >
        {renderStyledTextRange(layer, 0, layer.text.length)}
      </div>
    </div>
  )
}

function isGroupLayer(layer: Layer) {
  return layer.type === 'group' || layer.isGroup
}

function dispatchConnectorPortDrag(detail: {
  sourceLayerId: string
  sourcePort: ConnectorPort
  clientX: number
  clientY: number
  reassign?: { connectorId: string; endpoint: 'source' | 'target' }
}) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('tech-explainer:connector-port-drag-start', { detail }))
}

function layerBorderRadius(layer: Layer): number | string {
  const tl = layer.borderTopLeftRadius ?? layer.borderRadius
  const tr = layer.borderTopRightRadius ?? layer.borderRadius
  const br = layer.borderBottomRightRadius ?? layer.borderRadius
  const bl = layer.borderBottomLeftRadius ?? layer.borderRadius
  if (tl === tr && tr === br && br === bl) return tl
  return `${tl}px ${tr}px ${br}px ${bl}px`
}

function layerShapeClipStyle(layer: Layer): React.CSSProperties {
  if (layer.type === 'ellipse') return { borderRadius: '50%' }
  if (layer.type === 'triangle') return { clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }
  if (layer.type === 'path' && layer.pathClosed && layer.pathData) {
    return { clipPath: `path('${layer.pathData.replace(/'/g, "\\'")}')` }
  }
  return { borderRadius: layerBorderRadius(layer) }
}

function layerBorderStrokeStyle(layer: Layer): React.CSSProperties {
  if (!layer.strokeEnabled) return {}
  return {
    borderStyle: 'solid',
    borderColor: layer.strokeColor,
    borderTopWidth: layer.strokeTopWidth ?? layer.strokeWidth,
    borderRightWidth: layer.strokeRightWidth ?? layer.strokeWidth,
    borderBottomWidth: layer.strokeBottomWidth ?? layer.strokeWidth,
    borderLeftWidth: layer.strokeLeftWidth ?? layer.strokeWidth,
    boxSizing: 'border-box',
  }
}

function isLayerActive(layer: Layer, frame: number) {
  return layer.visible && frame >= (layer.startFrame ?? 0) && frame <= (layer.endFrame ?? Infinity)
}

function layerSize(layer: Layer, canvasWidth: number, canvasHeight: number) {
  return {
    width: layer.sizeMode === 'fill-canvas' ? canvasWidth : layer.width,
    height: layer.sizeMode === 'fill-canvas'
      ? canvasHeight
      : layer.type === 'line' ? layer.strokeWidth || 2 : layer.height,
  }
}

function layerCanCastSurfaceShadow(layer: Layer) {
  if (layer.type === 'image' || layer.type === 'video' || layer.type === 'line') return true
  return layer.fillType !== 'none' || !!layer.strokeEnabled
}

function buildLayerSurfaceShadow(layer: Layer, p: ReturnType<typeof resolveLayerAnimation>['transform']) {
  if (!layerCanCastSurfaceShadow(layer)) return 'none'
  return buildBoxShadow(p, layer.shadowColor, layer.shadowEnabled, !!layer.shadowFollowsPerspective)
}

function buildLayerDropShadow(layer: Layer, p: ReturnType<typeof resolveLayerAnimation>['transform']) {
  if (!layerCanCastSurfaceShadow(layer)) return undefined
  const shadow = buildBoxShadow(p, layer.shadowColor, layer.shadowEnabled, !!layer.shadowFollowsPerspective)
  if (shadow === 'none') return undefined
  const [x, y, blur] = shadow.split(' ')
  return `drop-shadow(${x} ${y} ${blur} ${layer.shadowColor})`
}

function activeSegmentAt(layer: Layer, frame: number) {
  return layer.videoSegments?.find((segment) =>
    frame >= segment.timelineStartFrame && frame < segment.timelineEndFrame
  ) ?? null
}

// Delegate to the shared integrator so segments with speed keyframes
// (including freeze / speed-ramp / 2× etc.) play back identically here
// as the panel UI displays them.
import { sourceTimeAt as integratedSourceTimeAt } from './videoSegments'
function sourceTimeAt(segment: VideoSegment, frame: number, fps: number) {
  if (fps <= 0) return 0
  return integratedSourceTimeAt(segment, frame, fps)
}

function TimelineSyncedVideo({ layerId, src, frame, segment, style }: {
  layerId: string
  src: string
  frame: number
  segment: VideoSegment
  style: React.CSSProperties
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { fps } = useVideoConfig()
  // Keep latest target in a ref so async metadata-ready listeners seek to
  // the CURRENT scrub position, not a stale one captured at mount.
  const pendingTargetRef = useRef(0)
  const reportedSourceDurationRef = useRef<number | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video || fps <= 0) return

    const targetTime = Math.max(0, sourceTimeAt(segment, frame, fps))
    pendingTargetRef.current = targetTime

    // duration === NaN means metadata isn't loaded yet; browsers silently
    // reject `currentTime = X` in that state. Wait for it via multiple
    // events because different containers fire different ones.
    const isReady = () =>
      Number.isFinite(video.duration) && video.duration > 0 && video.readyState >= 2;

    const updateSourceDuration = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return
      const sourceDurationFrames = Math.max(0, Math.round(video.duration * fps))
      if (reportedSourceDurationRef.current === sourceDurationFrames) return
      reportedSourceDurationRef.current = sourceDurationFrames
      useStore.getState().setLayerSourceDuration(layerId, sourceDurationFrames)
    }

    const seek = () => {
      updateSourceDuration()
      const target = pendingTargetRef.current
      if (!Number.isFinite(target)) return
      if (Number.isFinite(video.duration) && target > video.duration) return
      const tolerance = Math.min(0.005, 1 / (fps * 4))

      if (Math.abs(video.currentTime - target) <= tolerance) return
      try {
        video.currentTime = target
      } catch(e) {console.log(e);
        // Will be retried by the listeners below as buffer grows.
      }
    }

    if (isReady()) {
      seek()
      return
    }

    const onReady = () => { if (isReady()) seek() }
    video.addEventListener('loadedmetadata', onReady)
    video.addEventListener('durationchange', onReady)
    video.addEventListener('loadeddata', onReady)
    video.addEventListener('canplay', onReady)
    video.addEventListener('progress', onReady)

    // Some browsers wait for explicit play() before fetching metadata.
    // Force a load and ensure preload allows metadata fetching.
    if (video.preload === 'none') video.preload = 'metadata'
    if (video.readyState === 0) {
      try { video.load() } catch { /* ignore */ }
    }

    return () => {
      video.removeEventListener('loadedmetadata', onReady)
      video.removeEventListener('durationchange', onReady)
      video.removeEventListener('loadeddata', onReady)
      video.removeEventListener('canplay', onReady)
      video.removeEventListener('progress', onReady)
    }
  }, [fps, frame, layerId, src, segment.sourceStartFrame, segment.sourceEndFrame, segment.timelineStartFrame, segment.timelineEndFrame, segment.speedKeyframes])

  // Use a native <video> element instead of Remotion's <Video> because
  // Remotion auto-appends `#t=start,end` media fragment to the URL when
  // placed inside a <Sequence>, which makes the media non-seekable and
  // forces video.duration to NaN. We manage the seek ourselves via the
  // effect above, so Remotion's frame-sync isn't needed here.
  return (
    <video
      ref={videoRef}
      src={src}
      style={style}
      preload="auto"
      muted
      playsInline
      // disable native controls + native autoplay — we drive currentTime
      // manually from the composition frame.
    />
  )
}

/**
 * Audio counterpart of TimelineSyncedVideo. Same seek/sync logic, but
 * renders an HTMLAudioElement and respects `volume` + `muted` props.
 * Audio layers don't render visually — the parent LayerElement gives
 * this component zero-size container styles.
 */
function TimelineSyncedAudio({ layerId, src, frame, segment, volume, muted }: {
  layerId: string
  src: string
  frame: number
  segment: VideoSegment
  volume: number
  muted: boolean
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const { fps } = useVideoConfig()
  const pendingTargetRef = useRef(0)
  const reportedSourceDurationRef = useRef<number | null>(null)

  // Apply volume + muted whenever they change.
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = Math.max(0, Math.min(1, volume))
    audio.muted = muted
  }, [volume, muted])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || fps <= 0) return

    const targetTime = Math.max(0, sourceTimeAt(segment, frame, fps))
    pendingTargetRef.current = targetTime

    const isReady = () =>
      Number.isFinite(audio.duration) && audio.duration > 0 && audio.readyState >= 2

    const updateSourceDuration = () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return
      const sourceDurationFrames = Math.max(0, Math.round(audio.duration * fps))
      if (reportedSourceDurationRef.current === sourceDurationFrames) return
      reportedSourceDurationRef.current = sourceDurationFrames
      useStore.getState().setLayerSourceDuration(layerId, sourceDurationFrames)
    }

    const seek = () => {
      updateSourceDuration()
      const target = pendingTargetRef.current
      if (!Number.isFinite(target)) return
      if (Number.isFinite(audio.duration) && target > audio.duration) return
      const tolerance = Math.min(0.005, 1 / (fps * 4))
      if (Math.abs(audio.currentTime - target) <= tolerance) return
      try { audio.currentTime = target } catch { /* retry later */ }
    }

    if (isReady()) { seek(); return }

    const onReady = () => { if (isReady()) seek() }
    audio.addEventListener('loadedmetadata', onReady)
    audio.addEventListener('durationchange', onReady)
    audio.addEventListener('loadeddata', onReady)
    audio.addEventListener('canplay', onReady)
    audio.addEventListener('progress', onReady)

    if (audio.preload === 'none') audio.preload = 'metadata'
    if (audio.readyState === 0) { try { audio.load() } catch { /* ignore */ } }

    return () => {
      audio.removeEventListener('loadedmetadata', onReady)
      audio.removeEventListener('durationchange', onReady)
      audio.removeEventListener('loadeddata', onReady)
      audio.removeEventListener('canplay', onReady)
      audio.removeEventListener('progress', onReady)
    }
  }, [fps, frame, layerId, src, segment.sourceStartFrame, segment.sourceEndFrame, segment.timelineStartFrame, segment.timelineEndFrame, segment.speedKeyframes])

  return <audio ref={audioRef} src={src} preload="auto" />
}

function SketchOutline({ layer, width, height, drawProgress }: { layer: Layer; width: number; height: number; drawProgress: number }) {
  if (!layer.sketchEnabled) return null
  const roughness = layer.sketchRoughness ?? 1
  const variants = layer.type === 'path'
    ? sketchPathVariants(layer.pathData ?? '', layer.id, roughness)
    : sketchPrimitiveVariants(layer.type as SketchPrimitive, width, height, layer.id, roughness)
  const draw = normalizedDrawStroke(drawProgress)
  const strokeWidth = Math.max(1, layer.strokeWidth || 2)
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
      {variants.map((variant, index) => (
        <path
          key={index}
          d={variant.d}
          fill="none"
          stroke={layer.strokeColor}
          strokeWidth={strokeWidth * variant.widthScale}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={variant.opacity}
          {...draw}
        />
      ))}
    </svg>
  )
}

function LayerElement({ layer, frame, canvasWidth, canvasHeight, isSelected, onSelect, stackIndex, layers, sceneOpacity }: {
  layer: Layer
  frame: number
  canvasWidth: number
  canvasHeight: number
  isSelected: boolean
  onSelect: (multi: boolean) => void
  stackIndex: number
  layers: Layer[]
  sceneOpacity: Map<string, number>
}) {
  if (isGroupLayer(layer)) {
    return null
  }
  if (!isLayerActive(layer, frame)) return null

  const resolved = resolveLayerAnimation(layer, frame)
  const animatedLayer = resolved.layer
  const p = resolved.transform
  const bg = getBackground(animatedLayer.fillType, animatedLayer.fillColor, animatedLayer.gradientStops, animatedLayer.gradientAngle)
  const { width: layerWidth, height: layerHeight } = layerSize(animatedLayer, canvasWidth, canvasHeight)
  const crossfade = layer.scope === 'scene' && layer.sceneId ? sceneOpacity.get(layer.sceneId) ?? 1 : 1

  const wrapperStyle: React.CSSProperties = {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: layerWidth,
    height: layerHeight,
    marginLeft: -layerWidth / 2,
    marginTop: -layerHeight / 2,
    opacity: p.opacity * crossfade,
    transform: buildTransform(p),
    transformOrigin: `${p.originX}% ${p.originY}%`,
    filter: buildFilter(p),
    backdropFilter: p.backdropBlur > 0 ? `blur(${p.backdropBlur}px)` : undefined,
    cursor: 'pointer',
    outline: isSelected ? '2px solid #6366f1' : 'none',
    outlineOffset: '2px',
    pointerEvents: 'auto',
    zIndex: stackIndex,
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect(e.shiftKey || e.metaKey || e.ctrlKey)
  }

  if (animatedLayer.type === 'image' && animatedLayer.src) {
    const radius = layerBorderRadius(animatedLayer)
    const imageSrc = animatedLayer.imageKind === 'svg'
      ? styledSvgDataUrl(animatedLayer.src, animatedLayer)
      : animatedLayer.src
    return (
      <div
        data-layer-id={animatedLayer.id}
        style={{
          ...wrapperStyle,
          borderRadius: radius,
          overflow: 'hidden',
          ...layerBorderStrokeStyle(animatedLayer),
          boxShadow: buildLayerSurfaceShadow(animatedLayer, p),
        }}
        onClick={handleClick}
      >
        <img
          src={imageSrc}
          style={{ width: '100%', height: '100%', objectFit: animatedLayer.imageFit ?? 'contain', display: 'block', borderRadius: radius }}
          alt={animatedLayer.name}
        />
      </div>
    )
  }

  if (animatedLayer.type === 'audio' && animatedLayer.src) {
    const activeSegment = activeSegmentAt(animatedLayer, frame)
    if (!activeSegment) return null
    const durationInFrames = Math.max(1, (animatedLayer.endFrame ?? frame + 1) - (animatedLayer.startFrame ?? 0) + 1)
    const isRendering = getRemotionEnvironment().isRendering
    const activeSegmentDuration = Math.max(1, activeSegment.timelineEndFrame - activeSegment.timelineStartFrame)
    const muted = isEffectivelyMuted(animatedLayer, layers)
    return (
      // Audio has no visible footprint, but we still need the wrapper so
      // selection / clicks work. Use absolute 0×0 box positioned off-canvas
      // — Remotion's <Audio> plays via the parent Player's pause/play state.
      <div data-layer-id={animatedLayer.id} style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
        {isRendering || animatedLayer.audioRole === 'narration' ? (
          // Narration uses Remotion's <Audio> in the preview too: it follows the Player's play, pause and seek.
          // The synced element below only seeks, so it would never make a sound.
          <Sequence from={activeSegment.timelineStartFrame} durationInFrames={activeSegmentDuration} layout="none">
            <Audio
              src={animatedLayer.src}
              startFrom={Math.max(0, Math.round(activeSegment.sourceStartFrame))}
              endAt={Math.max(1, Math.round(activeSegment.sourceEndFrame))}
              playbackRate={Math.max(0.01, speedAtFrame(activeSegment, frame))}
              volume={Math.max(0, Math.min(1, animatedLayer.audioVolume ?? 1))}
              muted={muted}
            />
          </Sequence>
        ) : (
          <Sequence from={animatedLayer.startFrame ?? 0} durationInFrames={durationInFrames} layout="none">
            <TimelineSyncedAudio
              layerId={animatedLayer.id}
              src={animatedLayer.src}
              frame={frame}
              segment={activeSegment}
              volume={animatedLayer.audioVolume ?? 1}
              muted={muted}
            />
          </Sequence>
        )}
      </div>
    )
  }

  if (animatedLayer.type === 'video' && animatedLayer.src) {
    const activeSegment = activeSegmentAt(animatedLayer, frame)
    if (!activeSegment) return null
    const radius = layerBorderRadius(animatedLayer)
    const durationInFrames = Math.max(1, (animatedLayer.endFrame ?? frame + 1) - (animatedLayer.startFrame ?? 0) + 1)
    const isRendering = getRemotionEnvironment().isRendering
    const activeSegmentDuration = Math.max(1, activeSegment.timelineEndFrame - activeSegment.timelineStartFrame)
    return (
      <div
        data-layer-id={animatedLayer.id}
        style={{
          ...wrapperStyle,
          borderRadius: radius,
          overflow: 'hidden',
          ...layerBorderStrokeStyle(animatedLayer),
          boxShadow: buildLayerSurfaceShadow(animatedLayer, p),
        }}
        onClick={handleClick}
      >
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 'inherit', zIndex: 0 }}>
          {isRendering ? (
            <Sequence from={activeSegment.timelineStartFrame} durationInFrames={activeSegmentDuration} layout="none">
              <OffthreadVideo
                src={animatedLayer.src}
                startFrom={Math.max(0, Math.round(activeSegment.sourceStartFrame))}
                endAt={Math.max(1, Math.round(activeSegment.sourceEndFrame))}
                muted
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: animatedLayer.imageFit ?? 'contain',
                  display: 'block',
                  borderRadius: 'inherit',
                  pointerEvents: 'none',
                }}
              />
            </Sequence>
          ) : (
            <Sequence from={animatedLayer.startFrame ?? 0} durationInFrames={durationInFrames} layout="none">
              <TimelineSyncedVideo
                layerId={animatedLayer.id}
                src={animatedLayer.src}
                frame={frame}
                segment={activeSegment}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: animatedLayer.imageFit ?? 'contain',
                  display: 'block',
                  borderRadius: 'inherit',
                  pointerEvents: 'none',
                }}
              />
            </Sequence>
          )}
        </div>
      </div>
    )
  }

  if (animatedLayer.type === 'text') {
    const wheelFade = animatedLayer.textRevealMode === 'wheel-fade'
    const htmlText = !!animatedLayer.htmlText
    return (
          <div
          data-layer-id={animatedLayer.id}
          style={{
          ...wrapperStyle,
          boxShadow: buildLayerSurfaceShadow(animatedLayer, p),
          background: animatedLayer.fillType !== 'none' ? bg : 'transparent',
          display: htmlText ? 'block' : 'flex',
          alignItems: htmlText ? undefined : 'flex-start',
          justifyContent: 'stretch',
          fontFamily: `${animatedLayer.fontFamily}, sans-serif`,
          fontSize: animatedLayer.fontSize,
          fontWeight: animatedLayer.fontWeight,
          color: animatedLayer.textColor,
          letterSpacing: animatedLayer.letterSpacing,
          lineHeight: animatedLayer.lineHeight,
          padding: htmlText ? 0 : '0 8px',
          borderRadius: layerBorderRadius(animatedLayer),
          boxSizing: 'border-box',
          ...layerBorderStrokeStyle(animatedLayer),
          overflow: htmlText ? 'visible' : undefined,
          minWidth: 0,
        }}
        onClick={handleClick}
        onDoubleClick={(e) => {
          e.stopPropagation()
          onSelect(e.shiftKey || e.metaKey || e.ctrlKey)
          useStore.getState().setEditingTextLayerId(animatedLayer.id)
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            textAlign: animatedLayer.textAlign,
            whiteSpace: htmlText ? (animatedLayer.htmlWhiteSpace ?? 'normal') : 'pre-wrap',
            wordBreak: htmlText ? 'normal' : 'break-word',
            overflowWrap: htmlText ? 'normal' : 'anywhere',
            overflow: htmlText ? 'visible' : undefined,
          }}
        >
          {wheelFade ? renderWheelText(animatedLayer) : renderAnimatedText(animatedLayer, p.charProgress)}
        </div>
      </div>
    )
  }

  if (animatedLayer.type === 'ellipse') {
    return (
      <div
        data-layer-id={animatedLayer.id}
        style={{
          ...wrapperStyle,
          background: bg,
          borderRadius: '50%',
          border: animatedLayer.strokeEnabled && !animatedLayer.sketchEnabled ? `${animatedLayer.strokeWidth}px solid ${animatedLayer.strokeColor}` : undefined,
          boxShadow: buildLayerSurfaceShadow(animatedLayer, p),
        }}
        onClick={handleClick}
      >
        <SketchOutline layer={animatedLayer} width={layerWidth} height={layerHeight} drawProgress={p.drawProgress} />
      </div>
    )
  }

  if (animatedLayer.type === 'triangle') {
    return (
      <div
        data-layer-id={animatedLayer.id}
        style={{
          ...wrapperStyle,
          background: bg,
          clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
          filter: [buildFilter(p), buildLayerDropShadow(animatedLayer, p)].filter(Boolean).join(' '),
        }}
        onClick={handleClick}
      >
        <SketchOutline layer={animatedLayer} width={layerWidth} height={layerHeight} drawProgress={p.drawProgress} />
      </div>
    )
  }

  if (animatedLayer.type === 'line') {
    const draw = normalizedDrawStroke(p.drawProgress)
    return (
      <div
        data-layer-id={animatedLayer.id}
        style={{
          ...wrapperStyle,
          background: 'transparent',
          boxShadow: buildLayerSurfaceShadow(animatedLayer, p),
        }}
        onClick={handleClick}
      >
        {animatedLayer.sketchEnabled
          ? <SketchOutline layer={animatedLayer} width={layerWidth} height={layerHeight} drawProgress={p.drawProgress} />
          : (
            <svg width={layerWidth} height={layerHeight} viewBox={`0 0 ${layerWidth} ${layerHeight}`} style={{ display: 'block', overflow: 'visible' }}>
              <path d={`M 0 ${layerHeight / 2} L ${layerWidth} ${layerHeight / 2}`} fill="none" stroke={animatedLayer.strokeColor} strokeWidth={animatedLayer.strokeWidth} strokeLinecap="round" {...draw} />
            </svg>
          )}
      </div>
    )
  }

  if (animatedLayer.type === 'path') {
    const draw = normalizedDrawStroke(p.drawProgress)
    return (
      <div data-layer-id={animatedLayer.id} style={wrapperStyle} onClick={handleClick}>
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${layerWidth} ${layerHeight}`}
          preserveAspectRatio="none"
          style={{
            display: 'block',
            overflow: 'visible',
            filter: buildLayerDropShadow(animatedLayer, p),
          }}
        >
          <path
            d={animatedLayer.pathData || ''}
            fill={animatedLayer.fillType !== 'none' ? bg : 'none'}
            stroke={animatedLayer.strokeEnabled && !animatedLayer.sketchEnabled ? animatedLayer.strokeColor : 'none'}
            strokeWidth={animatedLayer.strokeEnabled ? animatedLayer.strokeWidth : 0}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...draw}
          />
          {animatedLayer.sketchEnabled && sketchPathVariants(animatedLayer.pathData ?? '', animatedLayer.id, animatedLayer.sketchRoughness ?? 1).map((variant, index) => (
            <path key={index} d={variant.d} fill="none" stroke={animatedLayer.strokeColor} strokeWidth={Math.max(1, animatedLayer.strokeWidth || 2) * variant.widthScale} strokeLinecap="round" strokeLinejoin="round" opacity={variant.opacity} {...draw} />
          ))}
        </svg>
      </div>
    )
  }

  // Rectangle (default)
  return (
    <div
      data-layer-id={animatedLayer.id}
      style={{
        ...wrapperStyle,
        background: bg,
        borderRadius: layerBorderRadius(animatedLayer),
        ...(animatedLayer.sketchEnabled ? {} : layerBorderStrokeStyle(animatedLayer)),
        boxShadow: buildLayerSurfaceShadow(animatedLayer, p),
      }}
      onClick={handleClick}
    >
      <SketchOutline layer={animatedLayer} width={layerWidth} height={layerHeight} drawProgress={p.drawProgress} />
    </div>
  )
}

function GroupNode({ layer, childrenByParent, frame, canvasWidth, canvasHeight, selectedLayerIds, selectLayer, ancestors, stackIndex, layers, sceneOpacity }: {
  layer: Layer
  childrenByParent: Map<string | null, Layer[]>
  frame: number
  canvasWidth: number
  canvasHeight: number
  selectedLayerIds: string[]
  selectLayer: (id: string | null, multi?: boolean) => void
  ancestors: Set<string>
  stackIndex: number
  layers: Layer[]
  sceneOpacity: Map<string, number>
}) {
  if (!isLayerActive(layer, frame)) return null

  const resolved = resolveLayerAnimation(layer, frame)
  const animatedLayer = resolved.layer
  const p = resolved.transform
  const bg = getBackground(animatedLayer.fillType, animatedLayer.fillColor, animatedLayer.gradientStops, animatedLayer.gradientAngle)
  const { width: layerWidth, height: layerHeight } = layerSize(animatedLayer, canvasWidth, canvasHeight)
  const children = (childrenByParent.get(layer.id) ?? []).filter((child) => !ancestors.has(child.id))
  const nextAncestors = children.length ? new Set([...ancestors, layer.id]) : ancestors
  const isSelected = selectedLayerIds.includes(layer.id)
  const shapeStyle = layerShapeClipStyle(animatedLayer)
  const crossfade = layer.scope === 'scene' && layer.sceneId ? sceneOpacity.get(layer.sceneId) ?? 1 : 1
  const outerStyle: React.CSSProperties = {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: layerWidth,
    height: layerHeight,
    marginLeft: -layerWidth / 2,
    marginTop: -layerHeight / 2,
    opacity: p.opacity * crossfade,
    transform: buildTransform(p),
    transformOrigin: `${p.originX}% ${p.originY}%`,
    filter: buildFilter(p),
    pointerEvents: 'none',
    zIndex: stackIndex,
  }

  const surfaceStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    background: animatedLayer.fillType !== 'none' ? bg : 'transparent',
    ...shapeStyle,
    ...layerBorderStrokeStyle(animatedLayer),
    boxSizing: 'border-box',
    boxShadow: buildLayerSurfaceShadow(animatedLayer, p),
    backdropFilter: p.backdropBlur > 0 ? `blur(${p.backdropBlur}px)` : undefined,
    cursor: 'pointer',
    outline: isSelected ? '2px solid #6366f1' : 'none',
    outlineOffset: '2px',
    pointerEvents: 'auto',
    zIndex: 0,
  }

  const childPlaneStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: layerWidth,
    height: layerHeight,
    pointerEvents: 'none',
    zIndex: 1,
    ...(animatedLayer.clipChildren ? { overflow: 'hidden', ...shapeStyle } : {}),
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    selectLayer(layer.id, e.shiftKey || e.metaKey || e.ctrlKey)
  }

  return (
    <div data-layer-id={animatedLayer.id} style={outerStyle}>
      <div style={surfaceStyle} onClick={handleClick} />
      {isSelected && (
        <>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute', inset: -6,
              border: '3px solid #38bdf8', borderRadius: 8,
              boxShadow: '0 0 0 2px rgba(56,189,248,0.22), 0 0 18px rgba(56,189,248,0.45)',
              pointerEvents: 'none', zIndex: 20,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute', left: -6, top: -28,
              padding: '3px 7px', borderRadius: 4,
              background: '#0284c7', color: '#ffffff',
              fontSize: 12, lineHeight: 1, fontWeight: 700,
              boxShadow: '0 2px 8px rgba(0,0,0,0.28)',
              pointerEvents: 'none', zIndex: 21,
            }}
          >
            Selected
          </div>
        </>
      )}
      <div style={childPlaneStyle}>
      {children.map((child, index) => (
        <div
          key={child.id}
          style={{
            position: 'absolute',
            inset: 0,
            // Children are authored back-to-front: component bodies first,
            // then their details and labels. Keep that paint order so the
            // label is visible above its component body.
            zIndex: index + 1,
            pointerEvents: 'none',
          }}
        >
            <RenderLayerNode
              layer={child}
              childrenByParent={childrenByParent}
              frame={frame}
              canvasWidth={layerWidth}
              canvasHeight={layerHeight}
              selectedLayerIds={selectedLayerIds}
              selectLayer={selectLayer}
              ancestors={nextAncestors}
              stackIndex={0}
              layers={layers}
              sceneOpacity={sceneOpacity}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function RenderLayerNode({ layer, childrenByParent, frame, canvasWidth, canvasHeight, selectedLayerIds, selectLayer, ancestors = new Set<string>(), stackIndex = 0, layers, sceneOpacity }: {
  layer: Layer
  childrenByParent: Map<string | null, Layer[]>
  frame: number
  canvasWidth: number
  canvasHeight: number
  selectedLayerIds: string[]
  selectLayer: (id: string | null, multi?: boolean) => void
  ancestors?: Set<string>
  stackIndex?: number
  layers: Layer[]
  sceneOpacity: Map<string, number>
}) {
  const isGroup = isGroupLayer(layer)

  if (isGroup) {
    return (
      <GroupNode
        layer={layer}
        childrenByParent={childrenByParent}
        frame={frame}
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        selectedLayerIds={selectedLayerIds}
        selectLayer={selectLayer}
        ancestors={ancestors}
        stackIndex={stackIndex}
        layers={layers}
        sceneOpacity={sceneOpacity}
      />
    )
  }

  return (
    <LayerElement
      layer={layer}
      frame={frame}
      canvasWidth={canvasWidth}
      canvasHeight={canvasHeight}
      isSelected={selectedLayerIds.includes(layer.id)}
      onSelect={(multi) => selectLayer(layer.id, multi)}
      stackIndex={stackIndex}
      layers={layers}
      sceneOpacity={sceneOpacity}
    />
  )
}

interface CompositionProps {
  layers: Layer[]
  scenes?: Scene[]
  connectors?: Connector[]
  camera?: CameraTrack
  applyCamera?: boolean
  script?: ScriptDocument
  captions?: CaptionSettings
  canvasWidth: number
  canvasHeight: number
  backgroundColor?: string
  showOutsideCanvas?: boolean
}

function CaptionOverlay({ script, settings, frame, canvasWidth, canvasHeight }: { script?: ScriptDocument; settings?: CaptionSettings; frame: number; canvasWidth: number; canvasHeight: number }) {
  if (!settings?.enabled) return null
  const segment = segmentAtFrame(script?.segments ?? [], frame)
  if (!segment?.text.trim()) return null
  const technical = settings.style === 'technical'
  const metrics = captionMetrics(canvasWidth, canvasHeight, technical ? 'technical' : 'readable')
  return (
    <div
      data-caption-overlay
      style={{
        position: 'absolute', left: '50%', bottom: metrics.bottom,
        transform: 'translateX(-50%)', width: 'max-content', maxWidth: metrics.maxWidth,
        padding: `${metrics.paddingY}px ${metrics.paddingX}px`,
        borderRadius: metrics.radius,
        background: technical ? 'rgba(2, 6, 23, 0.86)' : 'rgba(2, 6, 23, 0.76)',
        border: technical ? `${Math.max(1, canvasHeight / 540)}px solid rgba(56, 189, 248, 0.7)` : 'none',
        boxShadow: '0 8px 30px rgba(0,0,0,0.32)', color: technical ? '#bae6fd' : '#ffffff',
        fontFamily: technical ? '"Space Grotesk", monospace' : 'Inter, sans-serif',
        fontSize: metrics.fontSize,
        fontWeight: technical ? 600 : 700, lineHeight: metrics.lineHeight, letterSpacing: technical ? '0.01em' : '-0.01em',
        textAlign: 'center', zIndex: 1000, pointerEvents: 'none', whiteSpace: 'pre-wrap',
        opacity: captionOpacity(script?.segments ?? [], segment, frame),
      }}
    >
      {segment.text}
    </div>
  )
}

function ConnectorOverlay({ connectors, layers, frame, canvasWidth, canvasHeight, backgroundColor, selectedConnectorId, onSelect }: { connectors: Connector[]; layers: Layer[]; frame: number; canvasWidth: number; canvasHeight: number; backgroundColor: string; selectedConnectorId: string | null; onSelect: (id: string) => void }) {
  if (!connectors.length) return null
  return (
    <svg width={canvasWidth} height={canvasHeight} viewBox={`0 0 ${canvasWidth} ${canvasHeight}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'auto', zIndex: 0, overflow: 'visible' }}>
      <defs><marker id="connector-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" /></marker></defs>
      {connectors.map((connector) => {
        const resolved = resolveConnector(connector, layers, frame, canvasWidth, canvasHeight)
        if (!resolved || resolved.opacity <= 0) return null
        const { path, opacity } = resolved
        const progress = connectorDrawProgress(frame, connector.drawStartFrame, connector.drawEndFrame)
        // Not started drawing yet: skip it entirely, or its arrowhead marker shows as a dot.
        if (progress <= 0) return null
        const dash = connectorDash(path.length, progress)
        const dashed = connector.lineStyle === 'dashed'
        const visualVariants = connector.sketchEnabled && path.segments.length
          ? sketchPolylineVariants([path.segments[0].from, ...path.segments.map((segment) => segment.to)], connector.id, connector.sketchRoughness ?? 1)
          : [{ d: path.d, opacity: 1, widthScale: 1 }]
        const drawMaskId = `connector-draw-${connector.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`
        const labelX = path.label.x
        const labelY = path.label.y - 10
        return (
          <g key={connector.id} opacity={opacity}>
            {dashed && progress < 1 && (
              <mask id={drawMaskId} maskUnits="userSpaceOnUse" x={0} y={0} width={canvasWidth} height={canvasHeight}>
                <path d={path.d} fill="none" stroke="#fff" strokeWidth={connector.strokeWidth + 2} strokeDasharray={dash.dashArray} strokeDashoffset={dash.dashOffset} />
              </mask>
            )}
            <path data-connector-id={connector.id} d={path.d} fill="none" stroke="transparent" strokeWidth={Math.max(16, connector.strokeWidth + 12)} style={{ pointerEvents: 'stroke', cursor: 'pointer' }} onClick={(event) => { event.stopPropagation(); onSelect(connector.id) }} />
            {visualVariants.map((variant, index) => (
              <path
                key={index}
                d={variant.d}
                fill="none"
                stroke={connector.color}
                strokeWidth={connector.strokeWidth * variant.widthScale}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={variant.opacity}
                strokeDasharray={dashed ? connectorLineDash(connector.strokeWidth) : dash.dashArray}
                strokeDashoffset={dashed ? 0 : dash.dashOffset}
                mask={dashed && progress < 1 ? `url(#${drawMaskId})` : undefined}
                markerStart={index === 0 && progress === 1 && connector.arrowStart ? 'url(#connector-arrow)' : undefined}
                markerEnd={index === 0 && progress === 1 && connector.arrowEnd ? 'url(#connector-arrow)' : undefined}
                style={{ pointerEvents: 'none', filter: selectedConnectorId === connector.id ? 'drop-shadow(0 0 4px rgba(255,255,255,0.9))' : undefined }}
              />
            ))}
            {progress === 1 && connectorPulses(frame, connector.pulseStartFrame, connector.pulseEndFrame).map((pulse, index) => {
              const at = pointAtDistance(path.segments, pulse.progress * path.length)
              return (
                <g key={`pulse-${index}`} opacity={pulse.opacity} style={{ pointerEvents: 'none' }}>
                  <circle cx={at.x} cy={at.y} r={15} fill={connector.color} opacity={0.25} />
                  <circle cx={at.x} cy={at.y} r={9} fill={connector.color} stroke="#ffffff" strokeWidth={2.5} />
                </g>
              )
            })}
            {selectedConnectorId === connector.id && (
              <>
                <circle data-connector-endpoint="source" data-connector-id={connector.id} cx={path.from.x} cy={path.from.y} r={10} fill="#f59e0b" stroke="#fff" strokeWidth={3} style={{ pointerEvents: 'all', cursor: 'crosshair' }} onMouseDown={(event) => {
                  if (event.button !== 0) return
                  event.preventDefault()
                  event.stopPropagation()
                  dispatchConnectorPortDrag({ sourceLayerId: connector.sourceLayerId, sourcePort: connector.sourcePort, clientX: event.clientX, clientY: event.clientY, reassign: { connectorId: connector.id, endpoint: 'source' } })
                }} />
                <circle data-connector-endpoint="target" data-connector-id={connector.id} cx={path.to.x} cy={path.to.y} r={10} fill="#f59e0b" stroke="#fff" strokeWidth={3} style={{ pointerEvents: 'all', cursor: 'crosshair' }} onMouseDown={(event) => {
                  if (event.button !== 0) return
                  event.preventDefault()
                  event.stopPropagation()
                  dispatchConnectorPortDrag({ sourceLayerId: connector.targetLayerId, sourcePort: connector.targetPort, clientX: event.clientX, clientY: event.clientY, reassign: { connectorId: connector.id, endpoint: 'target' } })
                }} />
              </>
            )}
            {connector.label && progress === 1 && <text x={labelX} y={labelY} fill={connector.color} fontFamily="Inter, sans-serif" fontSize={18} fontWeight={600} textAnchor="middle" stroke={backgroundColor} strokeWidth={8} strokeLinejoin="round" paintOrder="stroke">{connector.label}</text>}
          </g>
        )
      })}
    </svg>
  )
}

export function EditorComposition({ layers: rawLayers, scenes = [], connectors = [], camera, applyCamera = true, script, captions, canvasWidth, canvasHeight, backgroundColor = '#1a1a2e', showOutsideCanvas = false }: CompositionProps) {
  const frame = useCurrentFrame()
  const { selectedLayerIds, selectedConnectorId, selectLayer, selectConnector } = useStore()
  // Phase 7.3: resolve scene-owned layers' scene-local frames to global once,
  // here, so every existing render call below (isLayerActive, keyframe
  // interpolation, connector resolution, Sequence timing) keeps operating on
  // global frames exactly as before — no other change needed in this tree.
  const layers = resolveLayersToGlobalFrames(rawLayers, scenes)
  // Phase 7.4: scene boundary crossfades. A per-scene opacity factor at the
  // current frame, looked up by `layer.sceneId` and multiplied into that
  // layer's own opacity below — reuses the existing per-layer opacity
  // pipeline rather than adding a second wrapper/render pass per scene.
  const sceneOpacity = sceneOpacityFactors(scenes, frame)
  const layerIds = new Set(layers.map((layer) => layer.id))
  const childrenByParent = new Map<string | null, Layer[]>()
  layers.forEach((layer) => {
    const parentId = layer.parentId && layerIds.has(layer.parentId) ? layer.parentId : null
    childrenByParent.set(parentId, [...(childrenByParent.get(parentId) ?? []), layer])
  })
  const rootLayers = childrenByParent.get(null) ?? []
  const cameraView = applyCamera ? resolveCamera(camera, frame, canvasWidth, canvasHeight) : { x: canvasWidth / 2, y: canvasHeight / 2, zoom: 1 }
  const worldTransform = cameraTransform(cameraView, canvasWidth, canvasHeight)

  return (
    <div
      style={{ width: canvasWidth, height: canvasHeight, background: backgroundColor, position: 'relative', overflow: showOutsideCanvas ? 'visible' : 'hidden' }}
      onClick={() => selectLayer(null)}
    >
      <div data-camera-world style={{ position: 'absolute', inset: 0, transform: worldTransform.css, transformOrigin: 'top left' }}>
        <ConnectorOverlay connectors={connectors} layers={layers} frame={frame} canvasWidth={canvasWidth} canvasHeight={canvasHeight} backgroundColor={backgroundColor} selectedConnectorId={selectedConnectorId} onSelect={selectConnector} />
        {rootLayers.map((layer, index) => (
          <RenderLayerNode
            key={layer.id}
            layer={layer}
            childrenByParent={childrenByParent}
            frame={frame}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            selectedLayerIds={selectedLayerIds}
            selectLayer={selectLayer}
            stackIndex={rootLayers.length - index}
            layers={layers}
            sceneOpacity={sceneOpacity}
          />
        ))}
      </div>
      <CaptionOverlay script={script} settings={captions} frame={frame} canvasWidth={canvasWidth} canvasHeight={canvasHeight} />
    </div>
  )
}
