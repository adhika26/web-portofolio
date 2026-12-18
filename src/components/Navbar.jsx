import { useEffect, useRef, useState } from 'react'
import { Menu, Volume2, VolumeX, X } from 'lucide-react'
import CvDropdown from './CvDropdown.jsx'
import { useSmoothScroll } from './SmoothScroll.jsx'
import { profile } from '../data/profile.js'

const links = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'portofolio', label: 'Portofolio' },
  { id: 'kontak', label: 'Kontak' },
]

export default function Navbar() {
  const navRef = useRef(null)
  const audioRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('beranda')
  const [playing, setPlaying] = useState(false)
  const hasAudio = Boolean(profile.ambientAudio)
  const lenisRef = useSmoothScroll()

  function scrollToSection(event, id) {
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    setOpen(false)
    const lenis = lenisRef?.current
    if (lenis) {
      lenis.scrollTo(target)
      return
    }
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )

    links.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return undefined

    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onPointer = (event) => {
      if (!navRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  function toggleSound() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio.play().catch(() => setPlaying(false))
    } else {
      audio.pause()
    }
  }

  function linkClass(id) {
    const isActive = active === id
    return `block rounded-full border px-5 py-3 text-[15px] font-bold transition ${
      isActive ? 'border-white/10 bg-white/10 text-white' : 'border-transparent text-slate-300/80 hover:text-white'
    }`
  }

  return (
    <header className="fixed inset-x-0 top-5 z-50 flex justify-center px-4">
      <nav
        ref={navRef}
        aria-label="Navigasi utama"
        className={`w-full max-w-[460px] border border-white/10 bg-[#0a0f1e]/75 px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-[border-radius] duration-300 lg:w-auto lg:max-w-none ${
          open ? 'rounded-[1.75rem]' : 'rounded-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <a
            href="#beranda"
            onClick={(event) => scrollToSection(event, 'beranda')}
            className="px-3 text-base font-extrabold tracking-tight text-white lg:hidden"
          >
            {profile.brand}
            <span className="text-blue-500">.</span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {links.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(event) => scrollToSection(event, id)}
                  aria-current={active === id ? 'true' : undefined}
                  className={linkClass(id)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {hasAudio && (
              <>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={playing ? 'Jeda musik latar' : 'Putar musik latar'}
                  aria-pressed={playing}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:border-sky-400/60 hover:text-white"
                >
                  {playing ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
                </button>
                <audio
                  ref={audioRef}
                  src={profile.ambientAudio}
                  loop
                  preload="none"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                />
              </>
            )}
            <span className="hidden h-6 w-px bg-white/15 lg:block" aria-hidden="true" />
            <CvDropdown variant="icon" align="right" />
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              className="grid h-10 w-10 place-items-center rounded-full text-slate-200 transition hover:bg-white/5 hover:text-sky-300 lg:hidden"
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {open && (
          <ul id="menu-mobile" className="mt-2 grid gap-1 border-t border-white/10 pt-2 lg:hidden">
            {links.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(event) => scrollToSection(event, id)}
                  className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-sky-300"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  )
}
