import { useState } from 'react'
import { ArrowUpRight, CodeXml, Send } from 'lucide-react'
import { profile } from '../data/profile.js'

const roleHighlight = 'Creative Web & Fullstack Developer'

function PortraitSilhouette() {
  return (
    <svg viewBox="0 0 600 900" preserveAspectRatio="none" role="presentation" focusable="false">
      <defs>
        <linearGradient id="about-head" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3d5478" />
          <stop offset="55%" stopColor="#1d2c47" />
          <stop offset="100%" stopColor="#101a2d" />
        </linearGradient>
        <linearGradient id="about-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a3c59" />
          <stop offset="48%" stopColor="#17243b" />
          <stop offset="100%" stopColor="#080f1d" />
        </linearGradient>
        <linearGradient id="about-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(170, 196, 230, 0.55)" />
          <stop offset="100%" stopColor="rgba(170, 196, 230, 0)" />
        </linearGradient>
      </defs>
      <path
        d="M 16 900 C 24 700 104 560 236 512 Q 300 486 364 512 C 496 560 576 700 584 900 Z"
        fill="url(#about-body)"
      />
      <rect x="260" y="420" width="80" height="116" rx="22" fill="#16233a" />
      <ellipse cx="300" cy="348" rx="96" ry="132" fill="url(#about-head)" />
      <path d="M 248 500 L 300 574 L 352 500 L 326 482 L 300 534 L 274 482 Z" fill="#cfc7b2" opacity="0.92" />
      <path d="M 240 516 Q 262 562 278 628" fill="none" stroke="rgba(8, 15, 29, 0.65)" strokeWidth="6" strokeLinecap="round" />
      <path d="M 360 516 Q 338 562 322 628" fill="none" stroke="rgba(8, 15, 29, 0.65)" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M 58 862 C 72 704 132 588 238 528"
        fill="none"
        stroke="url(#about-rim)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M 232 236 C 206 288 202 356 226 420"
        fill="none"
        stroke="url(#about-rim)"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  )
}

function Portrait() {
  const [failed, setFailed] = useState(false)

  return (
    <div className="about-portrait-stage" aria-label={`Foto ${profile.name}`}>
      <div className="about-portrait-glow" aria-hidden="true" />
      <div className="about-portrait">
        {failed ? (
          <div className="about-portrait-fallback" aria-hidden="true">
            <PortraitSilhouette />
          </div>
        ) : (
          <img
            className="about-person-image"
            src="/profile.png"
            alt={profile.name}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <span className="about-portrait-orbit about-portrait-orbit-one" aria-hidden="true" />
      <span className="about-portrait-orbit about-portrait-orbit-two" aria-hidden="true" />
      <span className="about-portrait-spark" aria-hidden="true" />
    </div>
  )
}

function BioParagraph({ text }) {
  const index = text.indexOf(roleHighlight)
  if (index === -1) return <p>{text}</p>
  return (
    <p>
      {text.slice(0, index)}
      <strong>{roleHighlight}</strong>
      {text.slice(index + roleHighlight.length)}
    </p>
  )
}

export default function About() {
  const [firstName, ...restName] = profile.name.split(' ')

  return (
    <div className="home-ui-scale">
      <section id="tentang" className="about-root-section" aria-labelledby="judul-tentang">
        <h2 className="section-display-title" id="judul-tentang">
          Tentang Saya
        </h2>

        <div className="about-container-inner">
          <div className="about-intro">
            <h2 className="about-title" id="about-title">
              <span className="about-title-greeting">Hai, saya</span>
              <span>
                {firstName}
                <br />
                {restName.join(' ')}
              </span>
            </h2>
            <a href="#kontak" className="about-action about-action-primary">
              <Send width={17} height={17} aria-hidden="true" />
              <span>Hubungi Saya</span>
            </a>
          </div>

          <Portrait />

          <div className="about-bio">
            {profile.about.map((paragraph) => (
              <BioParagraph key={paragraph.slice(0, 24)} text={paragraph} />
            ))}
            <a href="#portofolio" className="about-action about-action-secondary">
              <CodeXml width={17} height={17} aria-hidden="true" />
              <span>Lihat Projek</span>
              <ArrowUpRight width={16} height={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
