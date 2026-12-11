import { ArrowUp, Terminal } from 'lucide-react'
import { profile, socials } from '../data/profile.js'
import { socialIcons } from './icons.jsx'

const navLinks = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#tentang', label: 'Tentang Saya' },
  { href: '#portofolio', label: 'Portofolio' },
  { href: '#kontak', label: 'Kontak' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative border-t border-white/5 bg-[#04060f]/80 px-6 pb-9 pt-16">
      <div className="mx-auto grid max-w-[1100px] gap-12 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 text-xl font-bold text-white">
            <Terminal className="h-5 w-5 text-sky-400" aria-hidden="true" />
            {profile.footerBrand}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Membangun pengalaman web modern yang rapi, interaktif, dan mudah digunakan.
          </p>
        </div>

        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-blue-400">NAVIGASI</p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-blue-400">TERHUBUNG</p>
          <div className="mt-4 flex gap-3">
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
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-sky-400/50 hover:text-white"
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </a>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-14 flex max-w-[1100px] flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 text-sm text-slate-500 sm:flex-row">
        <p>
          &copy; {year} {profile.name}. Hak cipta dilindungi.
        </p>
        <a
          href="#beranda"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-slate-300 transition hover:border-sky-400/50 hover:text-white"
        >
          Kembali ke atas
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
