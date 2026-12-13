import { useEffect, useState } from 'react'
import { AbsoluteFill, Composition, Folder, continueRender, delayRender } from 'remotion'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-sans/700.css'
import '@fontsource/kalam/700.css'
import '@fontsource/jetbrains-mono/600.css'
import { VIDEOS } from './videos.generated'
import { RECIPES } from './library/recipes/index.generated'
import { COMPONENTS } from './library/registry'
import { Background } from './library/overlays'
import { T } from './library/tokens'
import { compile } from './engine/compile'
import { VideoComposition, type VideoProps } from './engine/VideoComposition'

const FONTS = ['400 20px "IBM Plex Sans"', '600 20px "IBM Plex Sans"', '700 20px "IBM Plex Sans"', '700 20px Kalam', '600 20px "JetBrains Mono"']

/** Holds the render until the house fonts are loaded, so the first frame is not drawn in a fallback face. */
const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'))
  useEffect(() => {
    Promise.all(FONTS.map((f) => document.fonts.load(f))).then(() => continueRender(handle))
  }, [handle])
}

const Video = (props: VideoProps) => {
  useFonts()
  return <VideoComposition {...props} />
}

/** Every library component at its defaults: a quick visual check of the kit. */
const LibrarySheet = () => {
  useFonts()
  const items = Object.values(COMPONENTS)
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: 'absolute', inset: 40, display: 'flex', flexWrap: 'wrap', gap: 40, alignContent: 'flex-start' }}>
        {items.map((c) => {
          const box = c.box(c.defaults)
          const k = Math.min(1, 520 / box.w, 420 / box.h)
          return (
            <div key={c.name} style={{ width: 560, height: 500, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: `1px dashed ${T.line}`, borderRadius: 16 }}>
              <div style={{ width: box.w * k, height: box.h * k, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ transform: `scale(${k})`, width: box.w, height: box.h, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {c.render({ ...c.defaults, ...(c.name === 'text' ? { text: 'text' } : {}) }, { frame: 0, fps: 30 })}
                </div>
              </div>
              <div style={{ color: T.muted, fontFamily: T.fonts.mono, fontSize: 24, marginTop: 12 }}>{c.name}</div>
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

export const StudioRoot = () => (
  <>
    <Folder name="videos">
      {VIDEOS.map(({ dir, spec, narration }) => {
        const plan = compile(spec, RECIPES, narration)
        return (
          <Composition
            key={dir}
            id={spec.id}
            component={Video}
            width={plan.width}
            height={plan.height}
            fps={plan.fps}
            durationInFrames={plan.durationInFrames}
            defaultProps={{ spec, narration, dir } as VideoProps}
          />
        )
      })}
    </Folder>
    <Folder name="library">
      <Composition id="library-sheet" component={LibrarySheet} width={1920} height={2160} fps={30} durationInFrames={1} />
    </Folder>
  </>
)
