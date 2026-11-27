import { useEffect, useRef } from 'react'
import './Crosshair.css'

const controls = 'a[href], button:not(:disabled)'
const preference = '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)'
const smoothing = 0.35

export default function Crosshair({ playing }: { playing: boolean }) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const xLabelRef = useRef<HTMLSpanElement>(null)
  const yLabelRef = useRef<HTMLSpanElement>(null)
  const sizeLabelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const overlay = overlayRef.current
    const host = overlay?.closest('section')
    const xLabel = xLabelRef.current
    const yLabel = yLabelRef.current
    const sizeLabel = sizeLabelRef.current
    if (!playing || !overlay || !host || !xLabel || !yLabel || !sizeLabel) return

    const media = window.matchMedia(preference)
    let pointer: { x: number; y: number } | undefined
    let location: { x: number; y: number } | undefined
    let frame = 0
    let lastFrame = 0

    const hide = () => {
      cancelAnimationFrame(frame)
      frame = 0
      lastFrame = 0
      pointer = undefined
      location = undefined
      overlay.removeAttribute('data-active')
      overlay.removeAttribute('data-locked')
      host.removeAttribute('data-crosshair-active')
    }

    const draw = (now: number) => {
      frame = 0
      if (!pointer) return

      const bounds = overlay.getBoundingClientRect()
      const hit = document.elementFromPoint(pointer.x, pointer.y)
      const x = pointer.x - bounds.left
      const y = pointer.y - bounds.top
      if (!media.matches || !host.contains(hit) || x < 0 || y < 0 || x >= bounds.width || y >= bounds.height) {
        hide()
        return
      }
      const control = hit?.closest(controls)
      const box = control && host.contains(control) ? control.getBoundingClientRect() : undefined

      const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60
      const follow = 1 - Math.exp(-elapsed / (0.008 + smoothing * 0.16))
      lastFrame = now
      location ??= { x, y }
      location.x += (x - location.x) * follow
      location.y += (y - location.y) * follow
      const settling = Math.abs(x - location.x) + Math.abs(y - location.y) > 0.15
      if (!settling) location = { x, y }

      const pixelRatio = window.devicePixelRatio || 1
      overlay.style.setProperty('--hair-x', `${Math.round(location.x * pixelRatio) / pixelRatio}px`)
      overlay.style.setProperty('--hair-y', `${Math.round(location.y * pixelRatio) / pixelRatio}px`)
      xLabel.textContent = String(Math.round(location.x))
      yLabel.textContent = String(Math.round(location.y))

      if (box && box.width > 0 && box.height > 0) {
        overlay.style.setProperty('--hair-lock-x', `${box.left - bounds.left - 5}px`)
        overlay.style.setProperty('--hair-lock-y', `${box.top - bounds.top - 5}px`)
        overlay.style.setProperty('--hair-lock-width', `${box.width + 10}px`)
        overlay.style.setProperty('--hair-lock-height', `${box.height + 10}px`)
        sizeLabel.textContent = `${Math.round(box.width)} × ${Math.round(box.height)}`
      }
      overlay.toggleAttribute('data-locked', Boolean(box?.width && box.height))
      overlay.toggleAttribute('data-active', true)
      host.toggleAttribute('data-crosshair-active', true)
      if (settling) frame = requestAnimationFrame(draw)
    }

    const wake = () => {
      if (pointer && !frame) frame = requestAnimationFrame(draw)
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !media.matches) {
        hide()
        return
      }
      pointer = { x: event.clientX, y: event.clientY }
      wake()
    }

    const resize = new ResizeObserver(wake)
    resize.observe(overlay)
    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerleave', hide)
    host.addEventListener('pointercancel', hide)
    document.addEventListener('scroll', wake, { capture: true, passive: true })
    window.addEventListener('resize', wake)
    window.addEventListener('blur', hide)
    window.addEventListener('keydown', hide, true)
    media.addEventListener('change', hide)

    return () => {
      hide()
      resize.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', hide)
      host.removeEventListener('pointercancel', hide)
      document.removeEventListener('scroll', wake, true)
      window.removeEventListener('resize', wake)
      window.removeEventListener('blur', hide)
      window.removeEventListener('keydown', hide, true)
      media.removeEventListener('change', hide)
    }
  }, [playing])

  return <div ref={overlayRef} className="section-crosshair" aria-hidden="true">
    <span className="crosshair-line crosshair-line--horizontal" />
    <span className="crosshair-line crosshair-line--vertical" />
    <span className="crosshair-point" />
    <span ref={xLabelRef} className="crosshair-label crosshair-x" />
    <span ref={yLabelRef} className="crosshair-label crosshair-y" />
    <div className="crosshair-lock" />
    <span ref={sizeLabelRef} className="crosshair-label crosshair-size" />
  </div>
}
