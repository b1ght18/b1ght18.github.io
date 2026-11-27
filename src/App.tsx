import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { MotionProvider } from './components/Motion'
import LandingHero from './components/LandingHero'
import HeroSection from './components/HeroSection'
import BenefitsSection from './components/BenefitsSection'
import ResearchSection from './components/ResearchSection'
import ContactSection from './components/ContactSection'
import ProjectShowcase from './components/ProjectShowcase'

export default function App() {
  useEffect(() => {
    const anchor = window.location.hash.slice(1)
    if (!anchor || anchor === 'projects') return
    const frame = requestAnimationFrame(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return <MotionConfig reducedMotion="user">
    <MotionProvider>
      <a href="#work" className="skip-link">跳转到主要内容</a>
      <main>
        <LandingHero />
        <HeroSection />
        <BenefitsSection />
        <ResearchSection />
      </main>
      <ContactSection />
      <ProjectShowcase />
    </MotionProvider>
  </MotionConfig>
}
