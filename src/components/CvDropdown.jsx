import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, FileText } from 'lucide-react'
import { profile } from '../data/profile.js'

const items = [
  { href: profile.cv.indonesia, flag: 'ID', title: 'Bahasa Indonesia', hint: 'Lihat CV' },
  { href: profile.cv.english, flag: 'EN', title: 'English', hint: 'View CV' },
]

export default function CvDropdown({ variant = 'text', align = 'left' }) {
  const ref = useRef(null)
  const menuId = useId()
  const [open, setOpen] = useState(false)
  const isIcon = variant === 'icon'

  useEffect(() => {
    if (!open) return undefined

    const onPointer = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const triggerClass = isIcon
    ? 'grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:border-sky-400/60 hover:text-white'
    : 'inline-flex items-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-sky-400/60 hover:bg-white/10'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={isIcon ? 'Unduh CV' : undefined}
        onClick={() => setOpen((value) => !value)}
        className={triggerClass}
      >
        {isIcon ? (
          <FileText className="h-4 w-4" aria-hidden="true" />
        ) : (
          <>
            Unduh CV
            <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </>
        )}
      </button>

      {open && (
        <div
          id={menuId}
          className={`absolute top-full z-[60] mt-3 w-64 rounded-2xl border border-white/10 bg-[#0b1020]/95 p-2 shadow-2xl backdrop-blur-xl ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {items.map((item) => (
            <a
              key={item.flag}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-white/5"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-500/15 text-xs font-bold text-blue-300">
                {item.flag}
              </span>
              <span>
                <span className="block text-sm font-medium text-slate-100">{item.title}</span>
                <span className="block text-[11px] text-slate-400">{item.hint}</span>
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
