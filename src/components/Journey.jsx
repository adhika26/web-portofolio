import { Award, ChartColumn, CodeXml, Cpu, GraduationCap, Layers, PenTool } from 'lucide-react'
import Reveal from './Reveal.jsx'
import { certificates, education, experience, projects, services, skills } from '../data/profile.js'

const serviceIcons = { code: CodeXml, pen: PenTool, chart: ChartColumn }

const stats = [
  { value: projects.length, label: 'Proyek', note: 'Karya yang dibuat', icon: CodeXml },
  { value: certificates.length, label: 'Sertifikat', note: 'Kursus & sertifikasi', icon: Award },
  { value: skills.length, label: 'Teknologi', note: 'Bahasa & tools yang dikuasai', icon: Cpu },
]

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

export default function Journey() {
  return (
    <section className="relative overflow-hidden px-6 py-24 md:py-32" aria-label="Pendidikan, pengalaman, dan layanan">
      <div className="mx-auto max-w-[1100px]">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-10">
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
