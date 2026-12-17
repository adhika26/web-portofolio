import { useState } from 'react'
import { ArrowUpRight, CodeXml, Send } from 'lucide-react'
import { profile } from '../data/profile.js'

const roleHighlight = 'Creative Web & Fullstack Developer'

function Portrait() {
  const [failed, setFailed] = useState(false)

  return (
    <div className="about-portrait-stage" aria-label={`Foto ${profile.name}`}>
      <div className="about-portrait-glow" aria-hidden="true" />
      <div className="about-portrait">
        {failed ? (
          <div className="about-portrait-fallback" aria-hidden="true">
            <span>AD</span>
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
