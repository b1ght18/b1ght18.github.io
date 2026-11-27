import { useCallback, useEffect, useRef, useState } from 'react'
import { usePlayback } from './Motion'
import './ProjectShowcase.css'

const experienceUrl = `${import.meta.env.BASE_URL}experience/index.html`
const launcherId = 'open-project-showcase'
const insetSides = ['top', 'right', 'bottom', 'left']

function getLauncherInsets(launcher?: HTMLElement | null) {
  const bounds = launcher?.getBoundingClientRect()
  if (!bounds || !bounds.width || !bounds.height) return undefined

  const insets = [bounds.top, window.innerWidth - bounds.right, window.innerHeight - bounds.bottom, bounds.left]
  return insets.every(inset => inset >= 0) ? insets : undefined
}

function sendPlayback(frame: Window | null | undefined, playing: boolean) {
  frame?.postMessage({ type: 'experience-motion', playing }, window.location.origin)
}

export default function ProjectShowcase() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [open, setOpen] = useState(false)
  const { playing } = usePlayback()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    let openedFromPortfolio = false
    let launcher: HTMLElement | undefined
    let pendingLauncher: { element: HTMLElement; insets?: number[] } | undefined
    let launchInsets: number[] | undefined
    let childReady = false
    let exitPhase: 'idle' | 'awaiting-child' | 'animating' | 'leaving' = 'idle'
    let timer: number | undefined

    const reset = () => {
      window.clearTimeout(timer)
      timer = undefined
      openedFromPortfolio = false
      childReady = false
      exitPhase = 'idle'
      launchInsets = undefined
      launcher = undefined
      delete dialog.dataset.exit
      delete dialog.dataset.transition
    }

    const leave = () => {
      if (!dialog.open || exitPhase === 'leaving' || window.location.hash !== '#projects') return
      window.clearTimeout(timer)
      exitPhase = 'leaving'
      if (openedFromPortfolio) window.history.back()
      else window.location.replace('#thinking')
    }

    const beginExit = () => {
      if (!dialog.open || exitPhase === 'animating' || exitPhase === 'leaving') return
      window.clearTimeout(timer)
      if (dialog.dataset.motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        leave()
        return
      }

      exitPhase = 'animating'
      const currentInsets = getLauncherInsets(launcher)
      const returnToLauncher = launchInsets?.every((inset, index) => currentInsets && Math.abs(inset - currentInsets[index]) <= 16)
      const clip = window.getComputedStyle(dialog).clipPath
      dialog.style.setProperty('--exit-from', clip === 'none' ? 'inset(0)' : clip)
      dialog.dataset.exit = returnToLauncher ? 'launch' : 'fade'
      timer = window.setTimeout(leave, 300)
    }

    const requestExit = (event: Event) => {
      event.preventDefault()
      if (!dialog.open || exitPhase !== 'idle') return
      const frame = frameRef.current?.contentWindow
      if (!childReady || !frame) {
        beginExit()
        return
      }
      exitPhase = 'awaiting-child'
      timer = window.setTimeout(beginExit, 800)
      frame.postMessage({ type: 'experience-request-exit' }, window.location.origin)
    }

    const receive = (event: MessageEvent) => {
      const frame = frameRef.current?.contentWindow
      if (!dialog.open || !frame || event.origin !== window.location.origin || event.source !== frame) return
      if (event.data?.type === 'experience-exit') beginExit()
      if (event.data?.type === 'experience-ready') {
        childReady = true
        sendPlayback(frame, dialog.dataset.motion === 'on')
        if (exitPhase === 'idle') frameRef.current?.focus({ preventScroll: true })
      }
    }

    const finishAnimation = (event: AnimationEvent) => {
      const isExit = event.animationName === 'experience-aperture-close' || event.animationName === 'experience-fade-close'
      if (exitPhase === 'animating' && event.target === dialog && isExit) leave()
    }

    const rememberLauncher = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>('a[data-project-launcher]') : null
      if (element) pendingLauncher = { element, insets: getLauncherInsets(element) }
    }

    const returnFocus = () => {
      if (launcher?.isConnected && launcher.getClientRects().length) {
        launcher.focus({ preventScroll: true })
        return
      }
      if (launcher?.dataset.projectLauncher === 'nav') {
        const controls = document.querySelectorAll<HTMLElement>('#site-menu-toggle, .desktop-nav a[data-project-launcher]')
        const visible = Array.from(controls).find(control => control.getClientRects().length)
        if (visible) {
          visible.focus({ preventScroll: true })
          return
        }
      }
      document.getElementById(launcherId)?.focus({ preventScroll: true })
    }

    const sync = (event?: HashChangeEvent) => {
      const requested = pendingLauncher
      pendingLauncher = undefined
      if (window.location.hash === '#projects') {
        if (dialog.open) return
        reset()
        openedFromPortfolio = Boolean(event)
        launcher = requested?.element ?? document.getElementById(launcherId) ?? undefined
        launchInsets = event ? requested?.insets ?? getLauncherInsets(launcher) : undefined
        dialog.dataset.transition = launchInsets ? 'launch' : 'direct'
        launchInsets?.forEach((inset, index) => dialog.style.setProperty(`--launch-${insetSides[index]}`, `${inset}px`))
        dialog.showModal()
        setOpen(true)
      } else if (dialog.open) {
        document.dispatchEvent(new Event('portfolio:project-exit'))
        dialog.close()
        setOpen(false)
        returnFocus()
        reset()
      }
    }

    dialog.addEventListener('cancel', requestExit)
    dialog.addEventListener('animationend', finishAnimation)
    document.addEventListener('click', rememberLauncher, true)
    window.addEventListener('message', receive)
    window.addEventListener('hashchange', sync)
    sync()
    return () => {
      dialog.removeEventListener('cancel', requestExit)
      dialog.removeEventListener('animationend', finishAnimation)
      document.removeEventListener('click', rememberLauncher, true)
      window.removeEventListener('message', receive)
      window.removeEventListener('hashchange', sync)
      reset()
      if (dialog.open) dialog.close()
    }
  }, [])

  const syncPlayback = useCallback(() => {
    sendPlayback(frameRef.current?.contentWindow, playing)
  }, [playing])

  useEffect(syncPlayback, [syncPlayback])

  return <dialog
    id="projects"
    ref={dialogRef}
    className="project-showcase"
    data-motion={playing ? 'on' : 'off'}
    aria-label="See My Project"
  >
    {open && <iframe
      ref={frameRef}
      src={experienceUrl}
      onLoad={syncPlayback}
      className="project-experience-frame"
      title="See My Project"
      referrerPolicy="no-referrer"
    />}
  </dialog>
}
