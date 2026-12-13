import { useEffect, useRef } from 'react'

export default function Background() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let stars = []
    let width = 0
    let height = 0
    let frameId = 0

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round((width * height) / 9000)
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.1 + 0.3,
        alpha: Math.random() * 0.25 + 0.08,
        speed: Math.random() * 0.002 + 0.0006,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    function draw(time) {
      context.clearRect(0, 0, width, height)
      context.fillStyle = '#e2e8f0'
      for (const star of stars) {
        const twinkle = reduceMotion ? 1 : 0.65 + 0.35 * Math.sin(time * star.speed + star.phase)
        context.globalAlpha = star.alpha * twinkle
        context.beginPath()
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
    }

    function loop(time) {
      draw(time)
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
    <div aria-hidden="true" className="ambient pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
