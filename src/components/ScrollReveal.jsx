import { useEffect } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { siteState } from '../hooks.js'

const HEADING_OFFSET = 120
const CONTENT_OFFSET = 90

function revealGroup(root, headingSelector, contentSelector, y = 40) {
  const headings = root.querySelectorAll(headingSelector)
  const contents = root.querySelectorAll(contentSelector)
  if (!headings.length && !contents.length) return
  const from = { autoAlpha: 0, y }
  const to = { autoAlpha: 1, y: 0 }
  const trigger = headings[0] || root
  const animate = (elements, offset = 0, stagger = 0.18) => {
    if (!elements.length) return
    gsap.fromTo(elements, from, {
      ...to,
      duration: 0.65,
      stagger,
      ease: 'power3.out',
      scrollTrigger: {
        trigger,
        start: `top bottom-=${HEADING_OFFSET + offset}`,
        toggleActions: 'play none none reverse',
      },
    })
  }
  animate(headings, 0, 0.08)
  animate(contents, CONTENT_OFFSET)
}

export default function ScrollReveal() {
  useEffect(() => {
    let ctx = null
    let disposed = false

    const setup = () => {
      if (disposed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      ctx = gsap.context(() => {
        document.querySelectorAll('.journey-group').forEach((group) => {
          revealGroup(group, 'h3', '.journey-card')
        })
        const sections = [
          ['.about-root-section', '.section-display-title', '.about-intro, .about-bio'],
          ['.spotify-section', '.spotify-copy h2', '.spotify-card', 12],
          [
            '.portfolio-root-section',
            '#judul-portofolio',
            '.portfolio-tab-bar, .portfolio-projects-view, .portfolio-skills-view, .portfolio-certificates-view',
          ],
          ['.contact-root-section', '#judul-kontak', '.contact-panel'],
        ]
        sections.forEach(([rootSelector, headingSelector, contentSelector, y]) => {
          const root = document.querySelector(rootSelector)
          if (root) revealGroup(root, headingSelector, contentSelector, y)
        })
      })
      ScrollTrigger.refresh()
    }

    if (siteState.loaded) setup()
    else window.addEventListener('site:loaded', setup, { once: true })

    return () => {
      disposed = true
      window.removeEventListener('site:loaded', setup)
      if (ctx) ctx.revert()
    }
  }, [])

  return null
}
