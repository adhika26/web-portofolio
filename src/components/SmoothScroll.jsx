import { createContext, useContext, useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { siteState } from '../hooks.js'

const SmoothScrollContext = createContext(null)

export function useSmoothScroll() {
  return useContext(SmoothScrollContext)
}

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const lenis = new Lenis({ anchors: true, lerp: 0.1 })
    lenisRef.current = lenis
    const raf = (time) => lenis.raf(time * 1000)
    const onScroll = () => ScrollTrigger.update()
    let waitingForLoader = !siteState.loaded
    const startAfterLoader = () => {
      waitingForLoader = false
      lenis.start()
    }
    if (waitingForLoader) {
      lenis.stop()
      window.addEventListener('site:loaded', startAfterLoader, { once: true })
    }
    lenis.on('scroll', onScroll)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.off('scroll', onScroll)
      if (waitingForLoader) window.removeEventListener('site:loaded', startAfterLoader)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  return <SmoothScrollContext.Provider value={lenisRef}>{children}</SmoothScrollContext.Provider>
}
