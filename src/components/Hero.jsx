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
    <section ref={sectionRef} id="beranda" className="relative isolate overflow-hidden md:min-h-screen">
      <div className="relative z-20 h-[500px] sm:h-[540px] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[46%]">
        <Suspense fallback={null}>
          <Lanyard />
        </Suspense>
      </div>

      <span className="shooting-star hidden md:block" style={{ top: '18%', left: '4%' }} aria-hidden="true" />
      <span
        className="shooting-star hidden md:block"
        style={{ top: '52%', left: '30%', animationDelay: '3.5s' }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1100px] px-6 pb-24 pt-4 md:min-h-screen md:items-center md:pb-16 md:pt-32">
        <div className="mx-auto w-full text-center md:mx-0 md:w-[60%] md:text-left">
          <h1
            data-hero-item
            className="text-[2.5rem] font-extrabold leading-[1.05] tracking-[-0.025em] sm:text-6xl lg:text-[4.8rem]"
          >
            <span className="gradient-text block">Selamat Datang</span>
            <span className="block text-white">Portofolio Saya</span>
          </h1>

          <p data-hero-item className="mt-4 min-h-[2rem] text-lg font-semibold text-sky-300 sm:text-xl">
            <span className="typing-caret">{role}</span>
          </p>

          <p
            data-hero-item
            className="mx-auto mt-6 max-w-[504px] text-[1.05rem] font-light leading-[1.7] text-slate-400 md:mx-0"
          >
            {profile.intro}
          </p>

          <div data-hero-item className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href="#portofolio"
              className="inline-flex items-center gap-2 rounded-[14px] bg-blue-700 px-[26px] py-[13px] text-sm font-semibold text-white shadow-[0_0_25px_rgba(29,78,216,0.35)] transition hover:bg-blue-600 hover:shadow-[0_0_32px_rgba(29,78,216,0.55)]"
            >
              Lihat Projek
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#kontak"
              className="inline-flex items-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-sky-400/60 hover:bg-white/10"
            >
              Hubungi Saya
              <Send className="h-4 w-4" aria-hidden="true" />
            </a>
            <CvDropdown variant="text" />
          </div>

          <div data-hero-item className="mt-10 flex items-center justify-center gap-3 md:justify-start">
            <span className="mr-1 text-xs font-bold tracking-[0.18em] text-blue-400">TEMUKAN SAYA</span>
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
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-sky-400/60 hover:text-white"
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </a>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
