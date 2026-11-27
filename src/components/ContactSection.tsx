import { ArrowUpRight, Mail } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { Reveal, usePlayback } from './Motion'
import JumpContent from './JumpContent'
import './NavigationControls.css'

export default function ContactSection() {
  const { playing } = usePlayback()
  return <footer id="contact" className="contact-section" data-motion={playing ? 'on' : 'off'}><div className="section-shell">
    <Reveal><h2 className="contact-heading">Build in<br /><span>public.</span></h2><p className="contact-description">对音频智能、多模态与 AI 应用研发方向的机会保持开放。<br />欢迎交流研究、工程与产品想法。</p>
      <div className="contact-actions"><a className="contact-email" href={`mailto:${portfolio.contact.email}`}><Mail size={22} strokeWidth={1.5} />{portfolio.contact.email}<ArrowUpRight size={22} strokeWidth={1.5} /></a></div>
      <div className="social-links" aria-label="职业主页">{portfolio.socialLinks.map(link => <a className="section-jump" key={link.label} href={link.url} target="_blank" rel="noopener noreferrer"><JumpContent label={link.label} arrow="diagonal" /></a>)}</div>
    </Reveal>
    <div className="footer-bottom"><a href="#home" className="wordmark" aria-label="Junior 首页">junior<span>.</span></a><a href="#home" className="back-top section-jump section-jump--primary"><JumpContent label="Back to top" arrow="up" /></a></div>
  </div></footer>
}
