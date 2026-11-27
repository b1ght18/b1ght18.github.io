import { useEffect, useRef } from 'react'
import './LetterGlitch.css'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>[]{}+-*/?#:.'
const GLITCH_COLORS = ['#fff', '#61dca3']
const GLITCH_AMOUNT = .5
const SPEED = 1
const FLOW = .5
const FRAME_MS = 1000 / 24
const IGNORE_TARGETS = 'a, button, form, input, select, textarea, label, summary, [contenteditable], [role="button"], [role="link"], [data-letter-glitch-ignore]'

type Cell = { char: string; glow: number; color: number; pulse: number; phase: number }
type Tear = { x: number; y: number; start: number; seed: number }

const randomLetter = () => LETTERS[Math.floor(Math.random() * LETTERS.length)]
const rowNoise = (value: number) => {
  const noise = Math.sin(value * 27.19) * 11979.43
  return (noise - Math.floor(noise)) * 2 - 1
}

/** A canvas letterfield inspired by React Bits Letter Glitch. */
export default function LetterGlitch({ playing }: { playing: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playback = useRef({ playing, sync: () => {} })

  useEffect(() => {
    playback.current.playing = playing
    playback.current.sync()
  }, [playing])

  useEffect(() => {
    const canvas = canvasRef.current
    const section = canvas?.closest('section')
    const context = canvas?.getContext('2d')
    if (!canvas || !section || !context) return

    const settings = playback.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: 0, y: 0, previousX: 0, previousY: 0, strength: 0, inside: false }
    let cells: Cell[] = []
    let tears: Tear[] = []
    let width = 0
    let height = 0
    let columns = 0
    let rows = 0
    let gridWidth = 15
    let gridHeight = 18
    let frameId = 0
    let lastFrame = 0
    let time = 0
    let inView = false

    function draw(animate: boolean, elapsed = 0) {
      if (!context || !width || !height) return
      context.clearRect(0, 0, width, height)
      const glyphsToChange = animate ? Math.ceil(cells.length * (.014 + GLITCH_AMOUNT * .022) * SPEED) : 0
      for (let index = 0; index < glyphsToChange; index++) {
        const cell = cells[Math.floor(Math.random() * cells.length)]
        cell.char = randomLetter()
        cell.color = Math.random() < .68 ? 1 : 0
        cell.pulse = Math.max(cell.pulse, Math.random() * .45)
      }
      pointer.strength += ((pointer.inside ? 1 : 0) - pointer.strength) * Math.min(1, elapsed * 10)
      pointer.previousX += (pointer.x - pointer.previousX) * Math.min(1, elapsed * 9)
      pointer.previousY += (pointer.y - pointer.previousY) * Math.min(1, elapsed * 9)
      tears = tears.filter(tear => time - tear.start < .72)
      const windX = (pointer.x - pointer.previousX) * .085 * FLOW
      const windY = (pointer.y - pointer.previousY) * .085 * FLOW
      const cursorRadius = Math.max(88, Math.min(width / 3, 155))

      for (let row = 0; row < rows; row++) {
        const y = row * gridHeight
        const drift = Math.sin(y * .019 + time * 1.12) * FLOW * 4.5
        for (let column = 0; column < columns; column++) {
          const cell = cells[row * columns + column]
          const x = column * gridWidth
          const dx = x - pointer.x
          const dy = y - pointer.y
          const proximity = pointer.strength * Math.max(0, 1 - (dx * dx + dy * dy) / (cursorRadius * cursorRadius))
          let displacement = 0
          let tearGlow = 0
          for (const tear of tears) {
            const age = (time - tear.start) / .72
            const vertical = Math.max(0, 1 - Math.abs(y - tear.y) / (68 + age * 106))
            const horizontal = Math.max(0, 1 - Math.abs(x - tear.x) / ((.18 + age * .65) * width + 90))
            const energy = vertical * horizontal * (1 - age) ** 1.6
            const bands = rowNoise(row + tear.seed + Math.floor(age * 11) * .77)
            displacement += bands * energy * (29 + GLITCH_AMOUNT * 58)
            tearGlow = Math.max(tearGlow, energy * (.43 + Math.abs(bands) * .3))
          }
          cell.pulse = Math.max(0, cell.pulse - elapsed * .94)
          const shimmer = .81 + Math.sin(time * 1.45 + cell.phase) * .19
          const opacity = cell.glow * shimmer + cell.pulse * .23 + proximity * .36 + tearGlow
          context.globalAlpha = Math.min(.88, opacity)
          context.fillStyle = GLITCH_COLORS[tearGlow > .18 || proximity > .31 ? 1 : cell.color]
          context.fillText(cell.char,
            x + drift + proximity * (windX + Math.sin(y * .023 + time * 4) * 5) + displacement,
            y + proximity * windY,
          )
        }
      }
      context.globalAlpha = 1
    }

    function resize() {
      if (!canvas || !context) return
      const bounds = canvas.getBoundingClientRect()
      const nextWidth = Math.round(bounds.width)
      const nextHeight = Math.round(bounds.height)
      if (!nextWidth || !nextHeight) return
      const scale = Math.min(window.devicePixelRatio || 1, 1.6)
      if (width === nextWidth && height === nextHeight && canvas.width === Math.round(nextWidth * scale)) return
      width = nextWidth
      height = nextHeight
      gridWidth = width < 600 ? 13 : 16
      gridHeight = width < 600 ? 16 : 19
      columns = Math.ceil(width / gridWidth) + 1
      rows = Math.ceil(height / gridHeight) + 1
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
      context.font = `${width < 600 ? 10 : 12}px ui-monospace, Menlo, monospace`
      context.textBaseline = 'top'
      cells = Array.from({ length: columns * rows }, () => ({
        char: randomLetter(),
        glow: .055 + Math.random() * .18,
        color: Math.random() < .68 ? 1 : 0,
        pulse: 0,
        phase: Math.random() * Math.PI * 2,
      }))
      draw(false)
    }

    function frame(timestamp: number) {
      frameId = requestAnimationFrame(frame)
      if (lastFrame && timestamp - lastFrame < FRAME_MS) return
      const elapsed = lastFrame ? Math.min(.08, (timestamp - lastFrame) / 1000) : FRAME_MS / 1000
      lastFrame = timestamp
      time += elapsed * SPEED
      draw(true, elapsed)
    }

    function sync() {
      const active = settings.playing && !reduced.matches && inView && !document.hidden
      if (active && !frameId) {
        lastFrame = 0
        frameId = requestAnimationFrame(frame)
      }
      if (!active && frameId) {
        cancelAnimationFrame(frameId)
        frameId = 0
        pointer.inside = false
        pointer.strength = 0
        tears = []
        draw(false)
      }
    }

    function isInteractive(target: EventTarget | null) {
      return target instanceof Element && Boolean(target.closest(IGNORE_TARGETS))
    }

    function move(event: PointerEvent) {
      if (!canvas || !frameId || event.pointerType === 'touch' || isInteractive(event.target)) {
        pointer.inside = false
        return
      }
      const bounds = canvas.getBoundingClientRect()
      pointer.x = event.clientX - bounds.left
      pointer.y = event.clientY - bounds.top
      if (!pointer.inside) {
        pointer.previousX = pointer.x
        pointer.previousY = pointer.y
      }
      pointer.inside = true
    }

    function leave() {
      pointer.inside = false
    }

    function tear(event: MouseEvent) {
      if (!canvas || !frameId || !event.detail || event.defaultPrevented || isInteractive(event.target)) return
      const bounds = canvas.getBoundingClientRect()
      if (tears.length === 3) tears.shift()
      tears.push({ x: event.clientX - bounds.left, y: event.clientY - bounds.top, start: time, seed: Math.random() * 400 })
    }

    const resizeObserver = new ResizeObserver(resize)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    settings.sync = sync
    resizeObserver.observe(canvas)
    intersectionObserver.observe(section)
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    section.addEventListener('pointermove', move)
    section.addEventListener('pointerleave', leave)
    section.addEventListener('click', tear)
    resize()

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', leave)
      section.removeEventListener('click', tear)
      settings.sync = () => {}
    }
  }, [])

  return <canvas ref={canvasRef} className="letter-glitch" aria-hidden="true" />
}
