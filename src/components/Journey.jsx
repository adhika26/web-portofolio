import { ChartColumn, CodeXml, GraduationCap, PenTool } from 'lucide-react'
import { education, services } from '../data/profile.js'

const serviceIcons = { code: CodeXml, pen: PenTool, chart: ChartColumn }

function TimelineCard({ item, icon: Icon }) {
  return (
    <div className="journey-card flex items-center gap-5 rounded-2xl border border-white/10 bg-slate-950/60 p-5">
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
    <section className="journey-root-section relative px-6 py-24 md:py-32" aria-label="Pendidikan dan layanan">
      <div className="mx-auto max-w-[1100px]">
        <div className="journey-group mx-auto max-w-3xl">
          <h3 className="mb-5 text-2xl font-bold text-white">Pendidikan</h3>
          <div className="space-y-4">
            {education.map((item) => (
              <TimelineCard key={item.title} item={item} icon={GraduationCap} />
            ))}
          </div>
        </div>

        <div className="journey-group mt-20">
          <h3 className="text-center text-2xl font-bold text-white">Yang Saya Kerjakan</h3>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {services.map(({ icon, title, desc }) => {
              const Icon = serviceIcons[icon]
              return (
                <div
                  key={title}
                  className="journey-card group rounded-2xl border border-white/10 bg-slate-950/60 p-6 transition hover:border-blue-500/40"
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
        </div>
      </div>
    </section>
  )
}
