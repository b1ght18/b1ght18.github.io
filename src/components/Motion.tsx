import { createContext, useContext, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const MotionContext = createContext({ playing: true, toggle: () => {} })

export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  const [override, setOverride] = useState<boolean | null>(null)
  const playing = override ?? !reduced
  return <MotionContext.Provider value={{ playing, toggle: () => setOverride(!playing) }}>{children}</MotionContext.Provider>
}

export const usePlayback = () => useContext(MotionContext)

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const { playing } = usePlayback()
  return <motion.div className={className} initial={playing ? { opacity: 0, y: 28 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

export function Magnetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { playing } = usePlayback()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 100, damping: 22 })
  const springY = useSpring(y, { stiffness: 100, damping: 22 })
  return <motion.div className={className} style={{ x: springX, y: springY }} onPointerMove={e => {
    if (!playing || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - rect.left - rect.width / 2) / 15)
    y.set((e.clientY - rect.top - rect.height / 2) / 15)
  }} onPointerLeave={() => { x.set(0); y.set(0) }}>{children}</motion.div>
}

