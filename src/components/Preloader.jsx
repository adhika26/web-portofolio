import { useEffect, useRef, useState } from 'react'
import { projects } from '../data/profile.js'
import { siteState } from '../hooks.js'

const MIN_DURATION = 1400
const EXIT_DURATION = 700
const INTRO_DELAY = 200
const STEP_TIMEOUT = 6000

function withTimeout(promise) {
  return Promise.race([promise, new Promise((resolve) => setTimeout(resolve, STEP_TIMEOUT))])
}

function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve()
    image.onerror = () => resolve()
    image.src = src
  })
}

function pageLoaded() {
  if (document.readyState === 'complete') return Promise.resolve()
  return new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))
}

export default function Preloader() {
  const [number, setNumber] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(false)
  const fillRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const minDuration = reduceMotion ? 300 : MIN_DURATION
    const started = performance.now()
    const timers = []
    let frameId = 0
    let target = 0
    let shown = 0
    let completed = 0
    let finished = false
    let lastDisplay = -1

    document.documentElement.style.overflow = 'hidden'
    window.scrollTo(0, 0)

    const steps = [
      [
        0.2,
        withTimeout(
          Promise.all([
            document.fonts.load('400 40px Anton'),
            document.fonts.load('800 40px Inter'),
            document.fonts.load('600 40px Inter'),
          ]).catch(() => {}),
        ),
      ],
      [0.3, withTimeout(import('./Lanyard.jsx').catch(() => {}))],
      [0.3, withTimeout(Promise.all(projects.map((project) => loadImage(`/projects/${project.image}-640.webp`))))],
      [0.2, withTimeout(pageLoaded())],
    ]
    for (const [weight, promise] of steps) {
      promise.then(() => {
        completed += weight
        target = Math.min(100, Math.round(completed * 100))
      })
    }

    const finish = () => {
      finished = true
      setLeaving(true)
      timers.push(
        setTimeout(() => {
          siteState.loaded = true
          window.dispatchEvent(new Event('site:loaded'))
        }, INTRO_DELAY),
        setTimeout(() => {
          setDone(true)
          document.documentElement.style.overflow = ''
        }, EXIT_DURATION),
      )
    }

    const tick = (now) => {
      shown += (target - shown) * (reduceMotion ? 1 : 0.12)
      if (Math.abs(target - shown) < 0.05) shown = target
      const display = Math.round(shown)
      if (display !== lastDisplay) {
        lastDisplay = display
        setNumber(display)
      }
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${shown / 100})`
      if (!finished && target >= 100 && shown >= 99.5 && now - started >= minDuration) finish()
      if (!finished) frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
      timers.forEach(clearTimeout)
      document.documentElement.style.overflow = ''
    }
  }, [])

  if (done) return null

  return (
    <div className={`preloader${leaving ? ' is-leaving' : ''}`} role="status" aria-label="Memuat portofolio">
      <div className="preloader-inner">
        <span className="preloader-number" aria-hidden="true">
          {number}
          <span>%</span>
        </span>
        <div className="preloader-track" aria-hidden="true">
          <span ref={fillRef} className="preloader-fill" />
        </div>
        <span className="preloader-caption">Memuat assets...</span>
      </div>
    </div>
  )
}
