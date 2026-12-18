import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, ArrowUpRight, Award, Check, CodeXml, Cpu, X } from 'lucide-react'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { useSmoothScroll } from './SmoothScroll.jsx'
import SectionTitle from './SectionTitle.jsx'
import { GithubIcon } from './icons.jsx'
import { certificates, projects, skills } from '../data/profile.js'

const tabs = [
  { id: 'proyek', label: 'Proyek', icon: CodeXml },
  { id: 'sertifikat', label: 'Sertifikat', icon: Award },
  { id: 'tech', label: 'Tech Stack', icon: Cpu },
]

const filters = [
  { id: 'all', label: 'Semua' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'data', label: 'Data' },
  { id: 'tools', label: 'Tools & Lainnya' },
]

function ProjectImage({ image, alt, className = '' }) {
  const sizes = '(min-width: 1024px) 360px, (min-width: 768px) 45vw, 92vw'
  return (
    <picture className={`block ${className}`}>
      <source
        type="image/avif"
        srcSet={`/projects/${image}-640.avif 640w, /projects/${image}-1280.avif 1280w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`/projects/${image}-640.webp 640w, /projects/${image}-1280.webp 1280w`}
        sizes={sizes}
      />
      <img
        src={`/projects/${image}.png`}
        alt={alt}
        width="1280"
        height="800"
        loading="lazy"
        decoding="async"
        className="portfolio-card-thumbnail-image h-full w-full object-cover object-top"
      />
    </picture>
  )
}

function ProjectCard({ project, onOpen }) {
  return (
    <article className="portfolio-project-card group flex flex-col rounded-2xl border border-white/10 bg-slate-950/60 p-4 transition duration-300 hover:-translate-y-1 hover:border-blue-500/40">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-[#070b18]">
        <ProjectImage
          image={project.image}
          alt={project.alt}
          className="h-full transition duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur">
          {project.year}
        </span>
        <span className={`absolute bottom-3 left-3 rounded-full border px-3 py-1 text-xs font-semibold ${project.tone}`}>
          {project.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-6">
        <h3 className="text-xl font-bold text-white transition group-hover:text-sky-300">{project.title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-400">{project.summary}</p>
        <button
          type="button"
          onClick={() => onOpen(project)}
          className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 font-semibold text-slate-100 transition hover:bg-white/10"
        >
          Detail
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

function ProjectModal({ project, onClose }) {
  const dialogRef = useRef(null)
  const lenisRef = useSmoothScroll()

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    const lenis = lenisRef?.current

    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    dialogRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      lenis?.start()
    }
  }, [onClose, lenisRef])

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-modal"
        tabIndex={-1}
        data-lenis-prevent
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0b1020] p-6 shadow-2xl outline-none md:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-[#070b18]">
          <ProjectImage image={project.image} alt={project.alt} className="h-full" />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${project.tone}`}>{project.category}</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
            {project.year}
          </span>
        </div>
        <h2 id="judul-modal" className="mt-4 text-2xl font-bold text-white md:text-3xl">
          {project.title}
        </h2>
        <p className="mt-3 leading-relaxed text-slate-400">{project.summary}</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {project.metrics.map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-2xl font-extrabold text-white">{value}</p>
              <p className="text-sm text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-7 text-sm font-bold uppercase tracking-[0.18em] text-blue-400">Kontribusi utama</h3>
        <ul className="mt-3 space-y-3">
          {project.highlights.map((highlight) => (
            <li key={highlight} className="flex gap-3 text-slate-300">
              <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-8">
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
          >
            <GithubIcon className="h-4 w-4" />
            Lihat kode
          </a>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function Portfolio() {
  const sectionRef = useRef(null)
  const [tab, setTab] = useState('proyek')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const previousTabRef = useRef(tab)
  const visibleSkills = skills.filter((skill) => filter === 'all' || skill.category === filter)

  useEffect(() => {
    const root = sectionRef.current
    const previous = previousTabRef.current
    previousTabRef.current = tab
    if (!root || previous === tab) return undefined
    const viewName = tab === 'proyek' ? 'projects' : tab === 'sertifikat' ? 'certificates' : 'skills'
    const view = root.querySelector(`.portfolio-${viewName}-view`)
    const cardSelector =
      tab === 'proyek' ? '.portfolio-project-card' : tab === 'sertifikat' ? '.portfolio-cert-card' : '.portfolio-skill-card'
    const cards = view?.querySelectorAll(cardSelector)
    if (!cards?.length) return undefined
    const isDesktop = !window.matchMedia('(max-width: 767px)').matches
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 28, scale: 0.94, ...(isDesktop ? { filter: 'blur(5px)' } : {}) },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          ...(isDesktop ? { filter: 'blur(0px)' } : {}),
          duration: 0.52,
          stagger: { each: 0.065, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility,filter',
        },
      )
      const images = view.querySelectorAll(
        '.portfolio-card-thumbnail-image, .portfolio-skill-logo, .portfolio-cert-preview-image',
      )
      if (images.length) {
        gsap.fromTo(
          images,
          { scale: 0.86, autoAlpha: 0 },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.58,
            stagger: { each: 0.055, from: 'start' },
            ease: 'back.out(1.4)',
            clearProps: 'transform,opacity,visibility',
          },
        )
      }
      const activeButton = root.querySelector('.portfolio-tab-btn.is-active')
      if (activeButton) {
        gsap.fromTo(activeButton, { scale: 0.95 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' })
      }
    }, root)
    return () => ctx.revert()
  }, [tab])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => window.cancelAnimationFrame(frame)
  }, [tab, filter])

  return (
    <section
      ref={sectionRef}
      id="portofolio"
      className="portfolio-root-section relative px-6 py-24 md:py-32"
      aria-labelledby="judul-portofolio"
    >
      <div className="mx-auto max-w-[1100px]">
        <SectionTitle id="judul-portofolio">Portofolio</SectionTitle>

        <div className="portfolio-tab-bar mt-12 flex justify-center">
          <div
            role="tablist"
            aria-label="Kategori portofolio"
            className="flex max-w-full flex-wrap justify-center gap-1 rounded-[18px] border border-white/10 bg-[#0a0f20]/60 p-[7px] backdrop-blur"
          >
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={active}
                  aria-controls={`panel-${id}`}
                  onClick={() => setTab(id)}
                  className={`portfolio-tab-btn ${active ? 'is-active ' : ''}inline-flex items-center gap-2 rounded-[10px] px-4 py-3 text-sm font-semibold transition sm:px-6 sm:text-[15px] ${
                    active
                      ? 'bg-[#2c67ed] text-white shadow-[0_0_20px_rgba(44,103,237,0.45)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-14">
          {tab === 'proyek' && (
            <div className="portfolio-projects-view grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project.title} project={project} onOpen={setSelected} />
              ))}
            </div>
          )}

          {tab === 'sertifikat' && (
            <div className="portfolio-certificates-view grid grid-cols-1 gap-5 md:grid-cols-2">
              {certificates.map((cert) => (
                <a
                  key={cert.file}
                  href={`/certificates/${cert.file}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-cert-card group flex flex-col rounded-2xl border border-white/10 bg-slate-950/60 p-6 transition hover:-translate-y-1 hover:border-blue-500/40"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                      <Award className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold text-slate-500">{cert.year}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-white transition group-hover:text-sky-300">{cert.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{cert.desc}</p>
                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/5 pt-4 text-sm">
                    <span className="text-slate-500">{cert.issuer}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-sky-400">
                      Lihat PDF
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}

          {tab === 'tech' && (
            <div className="portfolio-skills-view">
              <div role="group" aria-label="Filter teknologi" className="flex flex-wrap justify-center gap-2">
                {filters.map((item) => {
                  const active = filter === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(item.id)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        active
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
                {visibleSkills.map((skill) => (
                  <div
                    key={skill.name}
                    className="portfolio-skill-card flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4 transition hover:border-white/20"
                  >
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-sm font-bold ${skill.tone}`}
                      aria-hidden="true"
                    >
                      {skill.icon}
                    </span>
                    <span className="text-sm font-semibold text-slate-200">{skill.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {selected && <ProjectModal project={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}
