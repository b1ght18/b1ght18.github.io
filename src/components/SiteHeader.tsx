import { useEffect, useRef, useState } from 'react'
import { Menu, Pause, Play, X } from 'lucide-react'
import { usePlayback } from './Motion'
import JumpContent from './JumpContent'
import './NavigationControls.css'

const navigation = [
  { label: 'Work', target: 'work' },
  { label: 'Project', target: 'projects' },
  { label: 'Research', target: 'research' },
]

const projectLinkProps = {
  'data-project-launcher': 'nav',
  'data-analytics-event': 'project-entry',
  'data-analytics-value': 'nav',
  'aria-haspopup': 'dialog',
  'aria-controls': 'projects',
} as const

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [activeHash, setActiveHash] = useState(() => window.location.hash.slice(1))
  const menuButton = useRef<HTMLButtonElement>(null)
  const { playing, toggle } = usePlayback()
  const href = (target: string) => `#${target}`
  const current = (target: string): 'location' | undefined => activeHash === target ? 'location' : undefined

  useEffect(() => {
    const update = () => { setActiveHash(window.location.hash.slice(1)); setOpen(false) }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus() }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  return <header id="page-top" className="site-header" data-motion={playing ? 'on' : 'off'}>
    <a href="#home" className="wordmark" aria-label="Junior 首页">junior<span>.</span></a>
    <nav className="desktop-nav" aria-label="主导航">
      {navigation.map(item => <a key={item.target} className="section-jump" href={href(item.target)} aria-current={current(item.target)} {...(item.target === 'projects' ? projectLinkProps : { 'data-analytics-event': 'portfolio-navigation', 'data-analytics-value': item.target })}><JumpContent label={item.label} /></a>)}
      <a className="section-jump section-jump--primary" href={href('contact')} aria-current={current('contact')} data-analytics-event="portfolio-navigation" data-analytics-value="contact"><JumpContent label="Contact" arrow="diagonal" /></a>
    </nav>
    <div className="header-actions">
      <button className="motion-toggle" onClick={toggle} aria-label={playing ? '暂停视觉动效' : '播放视觉动效'} title={playing ? '暂停动效' : '播放动效'}>
        {playing ? <Pause size={14} strokeWidth={1.6} /> : <Play size={14} strokeWidth={1.6} />}
      </button>
      <button id="site-menu-toggle" ref={menuButton} className="mobile-menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? '关闭导航' : '打开导航'} aria-expanded={open} aria-controls="mobile-navigation">
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
    </div>
    {open && <nav id="mobile-navigation" className="mobile-navigation" aria-label="手机导航">
      {navigation.map(item => <a key={item.target} className="section-jump" href={href(item.target)} aria-current={current(item.target)} onClick={() => setOpen(false)} {...(item.target === 'projects' ? projectLinkProps : { 'data-analytics-event': 'portfolio-navigation', 'data-analytics-value': item.target })}><JumpContent label={item.label} arrow="diagonal" /></a>)}
      <a className="section-jump section-jump--primary" href={href('contact')} aria-current={current('contact')} data-analytics-event="portfolio-navigation" data-analytics-value="contact" onClick={() => setOpen(false)}><JumpContent label="Contact" arrow="diagonal" /></a>
    </nav>}
  </header>
}
