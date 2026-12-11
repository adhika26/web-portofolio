import { useState } from 'react'
import { ArrowUpRight, Award, ChartColumn, CodeXml, Cpu, GraduationCap, Layers, PenTool, Send } from 'lucide-react'
import Reveal from './Reveal.jsx'
import SectionTitle from './SectionTitle.jsx'
import { certificates, education, experience, profile, projects, services, skills } from '../data/profile.js'

const serviceIcons = { code: CodeXml, pen: PenTool, chart: ChartColumn }

const stats = [
  { value: projects.length, label: 'Proyek', note: 'Karya yang dibuat', icon: CodeXml },
  { value: certificates.length, label: 'Sertifikat', note: 'Kursus & sertifikasi', icon: Award },
  { value: skills.length, label: 'Teknologi', note: 'Bahasa & tools yang dikuasai', icon: Cpu },
]

function ProfilePhoto() {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[380px]">
      <div aria-hidden="true" className="absolute inset-[8%] rounded-full bg-blue-600/20 blur-[90px]" />
      <div aria-hidden="true" className="absolute inset-[-8%] rounded-full border border-white/10" />
      <div aria-hidden="true" className="absolute inset-[-16%] rounded-full border border-white/5" />
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-[#1e3a8a]/60 to-[#050510]">
        {failed ? (
          <div className="grid h-full place-items-center">
            <span className="font-heading text-7xl font-extrabold text-white/90">AD</span>
          </div>
        ) : (
          <img
            src="/profile.png"
            alt={profile.name}
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        )}
      </div>
    </div>
  )
}

function TimelineCard({ item, icon: Icon }) {
  return (
    <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-slate-950/60 p-5">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h4 className="text-lg font-bold text-white">{item.title}</h4>
        <p className="mt-1 text-sm leading-relaxed text-slate-400">{item.subtitle}</p>
        <p className="mt-2 text-sm font-semibold text-blue-400">{item.period}</p>
      </div>
    </div>
  )
}

export default function About() {
  return (
    <section id="tentang" className="relative overflow-hidden px-6 py-24 md:py-32" aria-labelledby="judul-tentang">
      <div className="mx-auto max-w-[1100px]">
        <Reveal>
          <SectionTitle id="judul-tentang">Tentang Saya</SectionTitle>
        </Reveal>

        <Reveal className="mt-16 grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_340px_1fr] lg:gap-8">
          <div className="text-center lg:text-left">
            <p className="text-[2.6rem] font-extrabold leading-[1.1] tracking-[-0.03em] lg:text-[3rem]">
              <span className="block text-blue-500">Halo, saya</span>
              <span className="block text-white">Adhika</span>
              <span className="fade-text block">Dwiki Septian</span>
            </p>
            <a
              href="#kontak"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#2c67ed] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(44,103,237,0.35)] transition hover:bg-[#3b78ff]"
            >
              Hubungi Saya
              <Send className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="order-first lg:order-none">
            <ProfilePhoto />
          </div>

          <div className="space-y-4 text-center lg:text-left">
            {profile.about.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="leading-[1.75] text-slate-300">
                {paragraph}
              </p>
            ))}
            <a
              href="#portofolio"
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-sky-400/60 hover:bg-white/10"
            >
              <CodeXml className="h-4 w-4" aria-hidden="true" />
              Lihat Projek
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Reveal>

        <div className="mt-24 grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-10">
          <Reveal>
            <h3 className="mb-5 text-2xl font-bold text-white">Pendidikan</h3>
            <div className="space-y-4">
              {education.map((item) => (
                <TimelineCard key={item.title} item={item} icon={GraduationCap} />
              ))}
            </div>
          </Reveal>
          <Reveal>
            <h3 className="mb-5 text-2xl font-bold text-white">Pengalaman Proyek</h3>
            <div className="space-y-4">
              {experience.map((item) => (
                <TimelineCard key={item.title} item={item} icon={Layers} />
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
          {stats.map(({ value, label, note, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-slate-950/60 p-6">
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-5xl font-extrabold text-white">{value}</span>
              </div>
              <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-white">{label}</p>
              <p className="mt-1 text-sm text-slate-400">{note}</p>
            </div>
          ))}
        </Reveal>

        <Reveal className="mt-20">
          <h3 className="text-center text-2xl font-bold text-white">Yang Saya Kerjakan</h3>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {services.map(({ icon, title, desc }) => {
              const Icon = serviceIcons[icon]
              return (
                <div
                  key={title}
                  className="group rounded-2xl border border-white/10 bg-slate-950/60 p-6 transition hover:border-blue-500/40"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-500/10 text-blue-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h4 className="mt-5 text-lg font-bold text-white transition group-hover:text-sky-300">{title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
                </div>
              )
            })}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
