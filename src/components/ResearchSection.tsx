import { ArrowUpRight } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { Reveal } from './Motion'

export default function ResearchSection() {
  return <section id="research" className="research-section" aria-labelledby="research-heading">
    <div className="section-shell">
      <Reveal>
        <h2 id="research-heading" className="section-display">Research &<br />recognition.</h2>
        <p className="section-intro">研究聚焦多模态学习、音频理解与感知，以及域适应与持续学习。</p>
      </Reveal>
      <ol className="publication-list" aria-label="论文与技术报告">
        {portfolio.publications.map((item, index) => <li key={item.id}>
          <Reveal className="publication-row" delay={index * 0.04}>
            <span className="publication-type" data-status={item.status}>{item.status}</span>
            <div>
              <h3 className="publication-title">{item.url
                ? <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}<ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" /></a>
                : item.title}</h3>
              <p className="publication-meta"><span>{item.venue}</span><span>{item.contribution}</span></p>
            </div>
          </Reveal>
        </li>)}
      </ol>
    </div>
  </section>
}
