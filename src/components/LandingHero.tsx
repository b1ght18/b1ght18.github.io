import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { portfolio } from '../data/portfolio'
import { Magnetic, usePlayback } from './Motion'
import SiteHeader from './SiteHeader'

export default function LandingHero() {
  const { playing } = usePlayback()
  return <section id="home" className="landing-hero" aria-labelledby="home-heading">
    <SiteHeader />
    <div className="hero-title-wrap">
      <motion.h1 id="home-heading" className="hero-heading" initial={playing ? { opacity: 0, y: 38 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>{portfolio.heroTitle}</motion.h1>
    </div>
    <motion.div className="hero-portrait-wrap" initial={playing ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.25 }}>
      <Magnetic className="hero-portrait-magnet"><img src={`${import.meta.env.BASE_URL}assets/junior-avatar-cartoon-v2.webp`} alt="根据胡博涵照片创作的 Junior 3D 卡通头像" width="1100" height="1193" className="hero-portrait" /></Magnetic>
    </motion.div>
    <div className="hero-bottom">
      <motion.div className="hero-intro" initial={playing ? { opacity: 0, y: 18 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }}>
        <p className="hero-name">{portfolio.chineseName}<span> / Junior</span></p>
        <p className="hero-role">{portfolio.roleEn}</p>
      </motion.div>
      <motion.div className="hero-ctas" initial={playing ? { opacity: 0, y: 18 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.55 }}>
        <a href="#work" className="primary-button" data-analytics-event="portfolio-navigation" data-analytics-value="work">Explore my work<ArrowUpRight size={18} strokeWidth={1.6} /></a>
      </motion.div>
    </div>
    <a href="#thinking" className="hero-next" aria-label="查看 Human Agency 与 AI Native 核心思考"><ArrowDownRight size={25} strokeWidth={1.3} /></a>
  </section>
}
