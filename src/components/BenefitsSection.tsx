import { useEffect, useRef } from 'react'
import { usePlayback } from './Motion'
import './BenefitsSection.css'

const TRAITS_VIDEO = 'https://r2.motionsites.dev/motionsites/assets/1e8bf72c77d6.mp4'
const categoryClass = 'text-white text-xl sm:text-2xl md:text-lg lg:text-2xl font-medium leading-tight'

function ExperienceEntry({ name, role, keywords }: { name: string; role?: string; keywords: string }) {
  return <div>
    <h4 className="text-white text-sm font-medium leading-snug">{name}</h4>
    {role && <p className="mt-0.5 text-[13px] leading-snug text-white/90">{role}</p>}
    <p className="mt-1 text-[13px] leading-snug text-white/70">{keywords}</p>
  </div>
}

export default function BenefitsSection() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { playing } = usePlayback()

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && playing) void video.play().catch(() => {})
      else video.pause()
    }, { threshold: 0.1 })
    observer.observe(video)
    if (!playing) video.pause()
    return () => { observer.disconnect(); video.pause() }
  }, [playing])

  return <section id="work" className="benefits-section relative w-full bg-black px-4 sm:px-6 md:px-10 py-12 sm:py-20" aria-labelledby="work-heading">
    <div className="w-full max-w-[1400px] mx-auto">
      <h2 id="work-heading" className="text-white text-3xl sm:text-4xl md:text-5xl font-medium text-center mb-12 sm:mb-24" style={{ letterSpacing: '-0.04em' }}>Built through experience.</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        <article className="relative h-[380px] sm:h-[460px] rounded-2xl bg-neutral-950 overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 -left-[420px] h-[460px] w-[460px] rounded-full bg-[#1e3a8a] blur-3xl opacity-40" aria-hidden="true" />
          <div className="relative z-10 flex flex-col h-full">
            <h3 className={categoryClass}>科研</h3>
            <div className="mt-12 sm:mt-20 max-w-[280px]">
              <ExperienceEntry name="音频智能计算研究组" keywords="声学场景感知 · 域适应 · 持续学习" />
            </div>
          </div>
        </article>
        <article className="relative h-[380px] sm:h-[460px] rounded-2xl bg-neutral-950 overflow-hidden flex flex-col">
          <div className="relative w-full overflow-hidden shrink-0" style={{ height: '75%' }}>
            <video ref={videoRef} poster={`${import.meta.env.BASE_URL}assets/traits-motion-poster.webp`} className="w-full h-full object-cover block" autoPlay={playing} loop muted playsInline preload="metadata" aria-hidden="true">
              <source src={`${import.meta.env.BASE_URL}assets/traits-motion.mp4`} type="video/mp4" />
              <source src={TRAITS_VIDEO} type="video/mp4" />
            </video>
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-neutral-950" />
          </div>
          <div className="absolute inset-x-0 bottom-0 px-6 pb-5 sm:px-8 sm:pb-6">
            <h3 className={categoryClass}>工程</h3>
            <div className="mt-2 space-y-2">
              <ExperienceEntry name="Cuenna.ai" role="产品负责人" keywords="音频智能 · 多模态" />
              <ExperienceEntry name="CBT Anywhere" role="核心技术开发人员" keywords="语音 Agent · 边缘计算" />
            </div>
          </div>
        </article>
        <article className="relative h-[380px] sm:h-[460px] rounded-2xl bg-neutral-950 overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -top-28 -right-28 h-56 w-56 rounded-full bg-[#1e3a8a] blur-3xl opacity-40" aria-hidden="true" />
          <div className="relative z-10 flex flex-col h-full">
            <h3 className={categoryClass}>实习</h3>
            <div className="mt-auto max-w-[320px]">
              <ExperienceEntry name="宝马南京信息技术有限公司" role="AI 实习生" keywords="AI 应用" />
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
}
