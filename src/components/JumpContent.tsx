import { ArrowUp, ArrowUpRight } from 'lucide-react'

export default function JumpContent({ label, arrow }: { label: string; arrow?: 'up' | 'diagonal' }) {
  const Icon = arrow === 'up' ? ArrowUp : ArrowUpRight
  return <>
    <span className="jump-label">
      <span className="jump-label-front">{label}</span>
      <span className="jump-label-next" aria-hidden="true">{label}</span>
    </span>
    {arrow && <span className="jump-arrow" aria-hidden="true"><Icon size={16} strokeWidth={2.4} /></span>}
  </>
}
