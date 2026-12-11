import { useRef, useState } from 'react'
import { ArrowUpRight, Mail, MapPin, MessageSquare, Send, User } from 'lucide-react'
import Reveal from './Reveal.jsx'
import SectionTitle from './SectionTitle.jsx'
import { LinkedinIcon, GithubIcon } from './icons.jsx'
import { profile, socials } from '../data/profile.js'

const LIMIT = { name: 100, email: 254, message: 2000 }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/

const rules = {
  name(value) {
    if (!value) return 'Nama wajib diisi.'
    if (value.length < 2) return 'Nama minimal 2 karakter.'
    if (value.length > LIMIT.name) return 'Nama maksimal 100 karakter.'
    return ''
  },
  email(value) {
    if (!value) return 'Email wajib diisi.'
    if (value.length > LIMIT.email) return 'Email maksimal 254 karakter.'
    if (/\s/.test(value) || value.includes('..')) return 'Format email tidak valid.'
    if (!EMAIL_PATTERN.test(value)) return 'Gunakan format email yang valid, contoh: nama@email.com.'
    return ''
  },
  message(value) {
    if (!value) return 'Pesan wajib diisi.'
    if (value.length < 10) return 'Pesan minimal 10 karakter.'
    if (value.length > LIMIT.message) return 'Pesan maksimal 2000 karakter.'
    return ''
  },
}

const fieldKeys = ['name', 'email', 'message']
const emptyValues = { name: '', email: '', message: '' }
const emptyErrors = { name: '', email: '', message: '' }
const inputBase =
  'w-full rounded-xl border bg-[#070b16] py-3 pl-11 pr-4 text-slate-100 placeholder:text-slate-500 transition focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/20'

const byId = Object.fromEntries(socials.map((item) => [item.id, item]))
const contactRows = [
  { label: 'Email', value: byId.email.value, href: byId.email.href, icon: Mail },
  { label: 'Lokasi', value: profile.location, icon: MapPin },
  { label: 'GitHub', value: byId.github.value, href: byId.github.href, icon: GithubIcon },
  { label: 'LinkedIn', value: byId.linkedin.value, href: byId.linkedin.href, icon: LinkedinIcon },
]

function Field({ id, label, icon: Icon, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-slate-200">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-[1.05rem] h-4 w-4 text-slate-500" aria-hidden="true" />
        {children}
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  )
}

export default function Contact() {
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState(emptyErrors)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [draft, setDraft] = useState(null)
  const [copyLabel, setCopyLabel] = useState('Salin pesan')
  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const messageRef = useRef(null)
  const refs = { name: nameRef, email: emailRef, message: messageRef }

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: rules[name](value.trim()) }))
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target
    if (value.trim()) {
      setErrors((current) => ({ ...current, [name]: rules[name](value.trim()) }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setDraft(null)

    const nextErrors = { ...emptyErrors }
    fieldKeys.forEach((key) => {
      nextErrors[key] = rules[key](values[key].trim())
    })
    setErrors(nextErrors)

    const firstInvalid = fieldKeys.find((key) => nextErrors[key])
    if (firstInvalid) {
      setStatus({ type: 'error', text: 'Form belum valid. Periksa kolom yang ditandai.' })
      refs[firstInvalid].current?.focus()
      return
    }

    const name = values.name.trim().replace(/\s+/g, ' ')
    const email = values.email.trim()
    const message = values.message.trim()
    const subject = `Pesan dari portofolio: ${name}`
    const body = `Nama: ${name}\nEmail: ${email}\n\n${message}`
    const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

    setDraft({ href, text: `Kepada: ${profile.email}\nSubjek: ${subject}\n\n${body}` })
    setStatus({ type: 'success', text: 'Pesan siap dikirim. Aplikasi email Anda seharusnya sudah terbuka.' })
    window.location.href = href
  }

  async function copyDraft() {
    if (!draft) return
    try {
      await navigator.clipboard.writeText(draft.text)
      setCopyLabel('Tersalin!')
    } catch {
      setCopyLabel('Gagal menyalin')
    }
    window.setTimeout(() => setCopyLabel('Salin pesan'), 2000)
  }

  return (
    <section id="kontak" className="relative px-6 py-24 md:py-32" aria-labelledby="judul-kontak">
      <div className="mx-auto max-w-[1100px]">
        <Reveal>
          <SectionTitle id="judul-kontak">Hubungi Saya</SectionTitle>
        </Reveal>

        <Reveal className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="rounded-2xl border border-white/10 bg-[#0b1020] p-6 sm:p-8"
          >
            <h3 className="text-2xl font-bold text-sky-400">Hubungi</h3>
            <p className="mb-8 mt-3 text-sm leading-relaxed text-slate-400">{profile.contactIntro}</p>

            <div className="space-y-5">
              <Field id="nama" label="Nama" icon={User} error={errors.name}>
                <input
                  ref={nameRef}
                  id="nama"
                  name="name"
                  type="text"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Nama Anda"
                  autoComplete="name"
                  maxLength={LIMIT.name}
                  aria-invalid={Boolean(errors.name)}
                  className={`${inputBase} ${errors.name ? 'border-red-500/60' : 'border-white/10'}`}
                />
              </Field>

              <Field id="email" label="Email" icon={Mail} error={errors.email}>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Email Anda"
                  autoComplete="email"
                  maxLength={LIMIT.email}
                  aria-invalid={Boolean(errors.email)}
                  className={`${inputBase} ${errors.email ? 'border-red-500/60' : 'border-white/10'}`}
                />
              </Field>

              <Field id="pesan" label="Pesan" icon={MessageSquare} error={errors.message}>
                <textarea
                  ref={messageRef}
                  id="pesan"
                  name="message"
                  rows={5}
                  value={values.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Pesan Anda"
                  maxLength={LIMIT.message}
                  aria-invalid={Boolean(errors.message)}
                  className={`${inputBase} resize-none ${errors.message ? 'border-red-500/60' : 'border-white/10'}`}
                />
                <p className="mt-2 text-right text-xs text-slate-500">
                  {values.message.length} / {LIMIT.message}
                </p>
              </Field>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(29,78,216,0.3)] transition hover:bg-blue-600 hover:shadow-[0_0_30px_rgba(29,78,216,0.5)]"
              >
                Kirim Pesan
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {status.text && (
              <p
                role="status"
                aria-live="polite"
                className={`mt-5 text-sm ${status.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}
              >
                {status.text}
              </p>
            )}

            {draft && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-slate-300">
                  Aplikasi email Anda seharusnya sudah terbuka. Jika tidak, buka aplikasi email atau salin pesan di bawah
                  ini.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={draft.href}
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-600"
                  >
                    Buka aplikasi email
                  </a>
                  <button
                    type="button"
                    onClick={copyDraft}
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/60 hover:text-sky-300"
                  >
                    {copyLabel}
                  </button>
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  Atau kirim manual ke{' '}
                  <a href={`mailto:${profile.email}`} className="text-sky-400 underline underline-offset-2">
                    {profile.email}
                  </a>
                  .
                </p>
              </div>
            )}
          </form>

          <div className="rounded-2xl border border-white/10 bg-[#0b1020] p-6 sm:p-8">
            <h3 className="text-2xl font-bold text-white">Temukan Saya</h3>
            <div className="mt-6 space-y-3">
              {contactRows.map(({ label, value, href, icon: Icon }) => {
                const content = (
                  <>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-200">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{label}</span>
                      <span className="block truncate text-sm font-semibold text-slate-100">{value}</span>
                    </span>
                    {href && (
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-sky-300"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )

                if (!href) {
                  return (
                    <div key={label} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                      {content}
                    </div>
                  )
                }

                const external = !href.startsWith('mailto:')
                return (
                  <a
                    key={label}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-sky-400/40"
                  >
                    {content}
                  </a>
                )
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
