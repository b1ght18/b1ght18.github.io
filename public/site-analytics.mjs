// The public Website ID from Umami Cloud's tracking code.
const websiteId = 'f5974cfb-e386-4533-ad15-859481c6d528'
const site = 'b1ght18.github.io'
const experiencePath = '/experience/index.html'
const experience = location.pathname.startsWith('/experience/')
const embedded = experience && window.parent !== window
const privacy = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1'
const enabled = location.hostname === site && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(websiteId)

const portfolioEvents = {
  'portfolio-navigation': ['work', 'research', 'contact'],
  'portfolio-contact-link': ['email', 'github', 'linkedin', 'google-scholar'],
  'project-entry': ['nav', 'thinking'],
}
const experienceEvents = {
  'experience-navigation': ['work', 'contact'],
  'experience-contact-link': ['email', 'github', 'linkedin'],
  'cuenna-open': [],
  'cuenna-screenshot': ['home', 'scene', 'scenarios'],
  'cuenna-close': [],
  'project-exit': [],
}

let tracker
let queue = Promise.resolve()

function loadTracker() {
  tracker ??= new Promise(resolve => {
    const script = document.createElement('script')
    script.src = 'https://cloud.umami.is/script.js'
    script.dataset.websiteId = websiteId
    script.dataset.domains = site
    script.dataset.autoTrack = 'false'
    script.referrerPolicy = 'no-referrer'
    script.onload = () => resolve(window.umami)
    script.onerror = () => resolve(undefined)
    document.head.append(script)
  })
  return tracker
}

function sourceOrigin(referrer) {
  try {
    const url = new URL(referrer)
    if (['https:', 'http:'].includes(url.protocol) && url.origin !== location.origin) return url.origin
  } catch {
    // A direct visit has no referrer.
  }
  return ''
}

function record(project, name, value) {
  const events = project ? experienceEvents : portfolioEvents
  if (name === undefined) {
    if (value !== undefined) return
  } else if (typeof name !== 'string' || !Object.hasOwn(events, name) ||
    (events[name].length ? !events[name].includes(value) : value !== undefined)) return

  // Keep iframe events on the parent tracker and submit them in interaction order.
  queue = queue.then(async () => {
    const umami = await loadTracker()
    await umami?.track(defaults => ({
      ...defaults,
      url: project ? experiencePath : '/',
      title: project ? 'See My Project' : 'Junior Hu | Portfolio',
      referrer: name === undefined && (experience || !project) ? sourceOrigin(document.referrer) : '',
      ...(name === undefined ? {} : { name }),
      ...(value === undefined ? {} : { data: { selection: value } }),
    }))
  }).catch(() => {})
}

function trackAnalytics(name, value) {
  if (embedded) {
    window.parent.postMessage({ type: 'portfolio-analytics', name, value }, location.origin)
    return
  }
  record(experience, name, value)
}

if (enabled) {
  if (experience) document.querySelector('[data-analytics-notice]')?.removeAttribute('hidden')
  else document.documentElement.dataset.analytics = 'on'
}

if (enabled && !privacy) {
  if (!experience) {
    window.addEventListener('message', event => {
      const frame = document.querySelector('.project-experience-frame')
      if (!frame || event.origin !== location.origin || event.source !== frame.contentWindow ||
        event.data?.type !== 'portfolio-analytics') return
      record(true, event.data.name, event.data.value)
    })
    document.addEventListener('portfolio:project-exit', () => record(true, 'project-exit'))
  }
  if (experience) {
    document.addEventListener('portfolio:analytics', event => {
      if (typeof event.detail?.name === 'string') trackAnalytics(event.detail.name, event.detail.value)
    })
    if (!embedded) {
      document.addEventListener('portfolio:before-leave', event => {
        if (typeof event.detail !== 'function') return
        event.preventDefault()
        // A direct exit unloads this tracker. Give queued events a short chance to send.
        let timeout
        const deadline = new Promise(resolve => { timeout = window.setTimeout(resolve, 300) })
        Promise.race([queue, deadline]).then(() => {
          window.clearTimeout(timeout)
          event.detail()
        })
      })
    }
  }

  document.addEventListener('click', event => {
    const control = event.target instanceof Element ? event.target.closest('[data-analytics-event]') : null
    if (control) trackAnalytics(control.dataset.analyticsEvent, control.dataset.analyticsValue)
  }, true)

  trackAnalytics()
}
