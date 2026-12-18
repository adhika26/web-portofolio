import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2
const DOT_DENSITY = 17000
const BOKEH_DENSITY = 330000
const WHITE = '241, 245, 249'
const PALE_BLUE = '147, 197, 253'

const KINDS = [
  { weight: 0.7, radius: [0.55, 0.95], alpha: [0.45, 0.9], speed: [66, 106], glow: 0, twinkle: 0.25 },
  { weight: 0.22, radius: [0.9, 1.4], alpha: [0.6, 1], speed: [94, 136], glow: 2.8, twinkle: 0.35 },
  { weight: 0.06, radius: [1.6, 2.4], alpha: [0.75, 1], speed: [115, 152], glow: 4.5, twinkle: 0.45 },
  { weight: 0.02, radius: [2.6, 3.4], alpha: [0.6, 1], speed: [126, 161], glow: 5.5, twinkle: 0.5 },
]

function pick([min, max]) {
  return min + Math.random() * (max - min)
}

function pickKind() {
  let roll = Math.random()
  for (const kind of KINDS) {
    if (roll < kind.weight) return kind
    roll -= kind.weight
  }
  return KINDS[0]
}

function createDot(width, height, initial) {
  const kind = pickKind()
  return {
    x: Math.random() * width,
    y: initial ? Math.random() * height : height + Math.random() * 30,
    radius: pick(kind.radius),
    alpha: pick(kind.alpha),
    speed: pick(kind.speed),
    drift: (Math.random() - 0.5) * 12,
    glow: kind.glow,
    twinkle: kind.twinkle,
    phase: Math.random() * TAU,
    frequency: 0.0015 + Math.random() * 0.003,
    rgb: Math.random() < 0.85 ? WHITE : PALE_BLUE,
  }
}

function createBokeh(width, height, initial) {
  return {
    x: Math.random() * width,
    y: initial ? Math.random() * height : height + Math.random() * 120,
    radius: 22 + Math.random() * 30,
    alpha: 0.04 + Math.random() * 0.05,
    speed: 45 + Math.random() * 30,
    drift: (Math.random() - 0.5) * 8,
  }
}

export default function RisingParticles() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = 0
    let height = 0
    let dots = []
    let bokeh = []
    let frameId = 0
    let last = performance.now()

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = Array.from({ length: Math.round((width * height) / DOT_DENSITY) }, () => createDot(width, height, true))
      bokeh = Array.from({ length: Math.round((width * height) / BOKEH_DENSITY) }, () =>
        createBokeh(width, height, true),
      )
    }

    function step(delta) {
      for (const dot of dots) {
        dot.y -= dot.speed * delta
        dot.x += dot.drift * delta
        if (dot.y < -dot.radius * 4) Object.assign(dot, createDot(width, height, false))
        if (dot.x < -6) dot.x = width + 6
        if (dot.x > width + 6) dot.x = -6
      }
      for (const blob of bokeh) {
        blob.y -= blob.speed * delta
        blob.x += blob.drift * delta
        if (blob.y < -blob.radius) Object.assign(blob, createBokeh(width, height, false))
        if (blob.x < -blob.radius) blob.x = width + blob.radius
        if (blob.x > width + blob.radius) blob.x = -blob.radius
      }
    }

    function draw(time) {
      context.clearRect(0, 0, width, height)

      for (const blob of bokeh) {
        const gradient = context.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius)
        gradient.addColorStop(0, `rgba(${PALE_BLUE}, ${blob.alpha})`)
        gradient.addColorStop(1, `rgba(${PALE_BLUE}, 0)`)
        context.fillStyle = gradient
        context.beginPath()
        context.arc(blob.x, blob.y, blob.radius, 0, TAU)
        context.fill()
      }

      for (const dot of dots) {
        const wave = Math.sin(time * dot.frequency + dot.phase)
        const twinkle = reduceMotion ? 1 : 1 - dot.twinkle * 0.5 + dot.twinkle * 0.5 * wave
        const alpha = dot.alpha * twinkle
        if (dot.glow) {
          context.fillStyle = `rgba(${dot.rgb}, ${alpha * 0.16})`
          context.beginPath()
          context.arc(dot.x, dot.y, dot.radius * dot.glow, 0, TAU)
          context.fill()
        }
        context.fillStyle = `rgba(${dot.rgb}, ${alpha})`
        context.beginPath()
        context.arc(dot.x, dot.y, dot.radius, 0, TAU)
        context.fill()
      }
    }

    function loop(now) {
      const delta = Math.min((now - last) / 1000, 0.1)
      last = now
      step(delta)
      draw(now)
      frameId = requestAnimationFrame(loop)
    }

    function handleResize() {
      resize()
      if (reduceMotion) draw(0)
    }

    handleResize()
    if (!reduceMotion) frameId = requestAnimationFrame(loop)
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ zIndex: -2 }}
    />
  )
}
