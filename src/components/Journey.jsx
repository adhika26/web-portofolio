import { ChartColumn, CodeXml, GraduationCap, PenTool } from 'lucide-react'
import { education, services } from '../data/profile.js'

const serviceIcons = { code: CodeXml, pen: PenTool, chart: ChartColumn }

function EducationCard({ item }) {
  return (
    <article className="journey-card flex items-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121b2c]/90 to-[#0c1320]/88 px-4 py-4 shadow-[inset_0_1px_rgba(255,255,255,0.024)] sm:gap-5 sm:px-5 md:min-h-[108px] md:px-6">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[14px] border border-blue-400/20 bg-[#25457b]/30 text-[#9ec5ff] sm:h-16 sm:w-16">
        <GraduationCap className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h4 className="text-[clamp(1rem,1.8vw,1.18rem)] font-bold leading-[1.35] text-[#f5f7ff]">{item.title}</h4>
        <p className="mt-[5px] text-[0.96rem] leading-[1.45] text-[#aeb8cc]">{item.subtitle}</p>
        <p className="mt-[6px] text-[0.95rem] font-semibold leading-[1.3] text-[#82baff]">{item.period}</p>
      </div>
    </article>
  )
}

export default function Journey() {
  return (
    <section className="journey-root-section relative px-6 pb-12 pt-14 md:pb-16 md:pt-[72px]" aria-label="Pendidikan dan layanan">
      <div className="mx-auto max-w-[1100px]">
        <div className="journey-group mx-auto max-w-[620px]">
          <h3 className="mb-5 text-center text-[clamp(1.25rem,2.4vw,1.6rem)] font-extrabold leading-tight tracking-[-0.025em] text-[#f8fafc]">
            Pendidikan
          </h3>
          <div className="space-y-3.5">
            {education.map((item) => (
              <EducationCard key={item.title} item={item} />
            ))}
          </div>
        </div>

        <div className="journey-group mt-14 md:mt-16">
          <h3 className="mb-5 text-center text-[clamp(1.25rem,2.4vw,1.6rem)] font-extrabold leading-tight tracking-[-0.025em] text-[#f8fafc]">
            Yang Saya Kerjakan
          </h3>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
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
