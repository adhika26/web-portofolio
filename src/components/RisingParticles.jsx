import { useEffect, useRef } from 'react'

const DOT_DENSITY = 22000
const BOKEH_DENSITY = 120000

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

    function makeDot(initial) {
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : height + Math.random() * 40,
        radius: Math.random() * 0.9 + 0.5,
        alpha: Math.random() * 0.5 + 0.3,
        speed: Math.random() * 14 + 10,
        drift: (Math.random() - 0.5) * 8,
        phase: Math.random() * Math.PI * 2,
      }
    }

    function makeBokeh(initial) {
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : height + Math.random() * 80,
        radius: Math.random() * 22 + 12,
        alpha: Math.random() * 0.06 + 0.04,
        speed: Math.random() * 8 + 6,
        drift: (Math.random() - 0.5) * 5,
      }
    }

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = Array.from({ length: Math.round((width * height) / DOT_DENSITY) }, () => makeDot(true))
      bokeh = Array.from({ length: Math.round((width * height) / BOKEH_DENSITY) }, () => makeBokeh(true))
    }

    function step(dt) {
      for (const dot of dots) {
        dot.y -= dot.speed * dt
        dot.x += dot.drift * dt
        if (dot.y < -4) Object.assign(dot, makeDot(false))
        if (dot.x < -4) dot.x = width + 4
        if (dot.x > width + 4) dot.x = -4
      }
      for (const blob of bokeh) {
        blob.y -= blob.speed * dt
        blob.x += blob.drift * dt
        if (blob.y < -blob.radius) Object.assign(blob, makeBokeh(false))
        if (blob.x < -blob.radius) blob.x = width + blob.radius
        if (blob.x > width + blob.radius) blob.x = -blob.radius
      }
    }

    function draw(time) {
      context.clearRect(0, 0, width, height)
      for (const blob of bokeh) {
        const gradient = context.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius)
        gradient.addColorStop(0, `rgba(191, 219, 254, ${blob.alpha})`)
        gradient.addColorStop(1, 'rgba(191, 219, 254, 0)')
        context.fillStyle = gradient
        context.beginPath()
        context.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2)
        context.fill()
      }
      context.fillStyle = '#e2e8f0'
      for (const dot of dots) {
        const twinkle = reduceMotion ? 1 : 0.8 + 0.2 * Math.sin(time * 0.002 + dot.phase)
        context.globalAlpha = dot.alpha * twinkle
        context.beginPath()
        context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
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

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />
}
