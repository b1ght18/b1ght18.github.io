import { useEffect, useRef } from 'react'
import { ScanLine } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { usePlayback } from './Motion'
import Crosshair from './Crosshair'
import LetterGlitch from './LetterGlitch'
import PixelHeading from './PixelHeading'
import './HeroSection.css'

const assets = `${import.meta.env.BASE_URL}assets/`
const VIDEO_HUMAN = 'https://r2.motionsites.dev/motionsites/assets/172482acf7fa.mp4'
const VIDEO_AI = 'https://r2.motionsites.dev/motionsites/assets/9f4c1b51b87f.mp4'
function VideoIcon({ src, poster, size = 72 }: { src: string; poster: string; size?: number }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { playing } = usePlayback()

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (playing) void video.play().catch(() => {})
    else video.pause()
    return () => video.pause()
  }, [playing])

  return <span
    className="inline-block align-middle rounded-full overflow-hidden"
    style={{ width: `clamp(40px, 8vw, ${size}px)`, height: `clamp(40px, 8vw, ${size}px)`, flexShrink: 0 }}
  >
    <video ref={videoRef} autoPlay={playing} loop muted playsInline poster={poster} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} aria-hidden="true">
      <source src={src} type="video/mp4" />
    </video>
  </span>
}

export default function HeroSection() {
  const { playing } = usePlayback()
  return <section
    id="thinking"
    className="core-reference relative flex flex-col items-center justify-center overflow-hidden"
    style={{ height: '100vh', background: '#000' }}
    aria-labelledby="thinking-heading"
  >
    <LetterGlitch playing={playing} />
    <Crosshair playing={playing} />

    <div className="core-reference-content relative z-10 flex flex-col items-center text-center px-4 max-w-5xl mx-auto" style={{ marginTop: 380 }}>
      <h2 id="thinking-heading" className="leading-tight" style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(1.3rem, 2.7vw, 2.4rem)',
        color: '#fff',
        fontWeight: 500,
        letterSpacing: '-0.01em',
        lineHeight: 1.1,
        width: '100%',
      }}>
        <span className="core-reference-preface flex justify-center">
          <PixelHeading text="My philosophy in practice" gradient />
        </span>
        <span className="core-reference-formula flex items-center justify-center gap-3 flex-wrap">
          <PixelHeading className="core-reference-is" text="is" style={{ color: '#999' }} />
          <span className="core-reference-term inline-flex items-center gap-3 whitespace-nowrap">
            <VideoIcon src={VIDEO_HUMAN} poster={`${assets}human-poster.webp`} size={84} />
            <PixelHeading className="core-pixel-glyph" text={portfolio.coreStatement.human} />
          </span>
          <PixelHeading className="core-reference-plus" text="+" style={{ color: '#999' }} />
          <span className="core-reference-term inline-flex items-center gap-3 whitespace-nowrap">
            <VideoIcon src={VIDEO_AI} poster={`${assets}ai-poster.webp`} size={84} />
            <PixelHeading className="core-pixel-glyph" text={portfolio.coreStatement.ai} />
          </span>
        </span>
      </h2>

      <p className="core-quote">{portfolio.coreDescription}</p>

      <a id="open-project-showcase" href="#projects" data-project-launcher="thinking" aria-haspopup="dialog" aria-controls="projects" className="experience-entry" data-analytics-event="project-entry" data-analytics-value="thinking">
        <span>See My Project</span><ScanLine aria-hidden="true" size={17} strokeWidth={1.5} />
      </a>
    </div>
  </section>
}
