import { lazy, Suspense, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ArrowRight, Send } from 'lucide-react'
import CvDropdown from './CvDropdown.jsx'
import { socialIcons } from './icons.jsx'
import { profile, socials } from '../data/profile.js'
import { usePrefersReducedMotion, useTypewriter } from '../hooks.js'

const Lanyard = lazy(() => import('./Lanyard.jsx'))

export default function Hero() {
  const sectionRef = useRef(null)
  const reduceMotion = usePrefersReducedMotion()
  const role = useTypewriter(profile.roles, reduceMotion)

  useEffect(() => {
    if (reduceMotion) return undefined
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-item]', {
        opacity: 0,
        y: 28,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        delay: 0.2,
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [reduceMotion])

  return (
    <div className="relative overflow-hidden">
      <div className="relative z-30 mb-3 h-[clamp(480px,78svh,720px)] w-full md:absolute md:top-0 md:right-0 md:mb-0 md:h-[100svh] md:w-[46%]">
        <Suspense fallback={null}>
          <Lanyard />
        </Suspense>
      </div>

      <div className="home-ui-scale">
        <section ref={sectionRef} id="beranda" className="hero-root-section">
          <div className="hero-container-inner">
            <div className="hero-text-col">
              <h1 data-hero-item className="hero-heading-group">
                <span className="hero-h1-gradient">Selamat Datang</span>
                <span className="hero-h1-white">Portofolio Saya</span>
              </h1>

              <div data-hero-item className="hero-typewriter-row">
                <span className="hero-typewriter-text">{role}</span>
                <span className="hero-typewriter-cursor" aria-hidden="true" />
              </div>

              <p data-hero-item className="hero-description-copy">
                {profile.intro}
              </p>

              <div data-hero-item className="hero-action-row">
                <a href="#portofolio" className="hero-btn-primary">
                  Lihat Projek
                  <ArrowRight width={16} height={16} aria-hidden="true" />
                </a>
                <a href="#kontak" className="hero-btn-secondary">
                  Hubungi Saya
                  <Send width={15} height={15} aria-hidden="true" />
                </a>
                <CvDropdown variant="text" />
              </div>

              <div data-hero-item className="hero-find-me-wrap">
                <span className="hero-find-me-label">Temukan Saya</span>
                <div className="hero-social-buttons">
                  {socials.map(({ id, label, href }) => {
                    const Icon = socialIcons[id]
                    const external = !href.startsWith('mailto:')
                    return (
                      <a
                        key={id}
                        href={href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        aria-label={label}
                        title={label}
                        className="hero-social-icon-btn"
                      >
                        <Icon width={18} height={18} aria-hidden="true" />
                      </a>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
