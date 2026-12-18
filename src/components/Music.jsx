import { ArrowUpRight } from 'lucide-react'
import { profile } from '../data/profile.js'

export default function Music() {
  const { spotify } = profile
  if (!spotify.playlistId) return null

  return (
    <section id="musik" className="spotify-section relative px-6 py-24" aria-labelledby="judul-musik">
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 items-center gap-10 rounded-[2rem] border border-blue-500/20 bg-gradient-to-br from-blue-950/50 to-slate-950/70 p-6 md:grid-cols-2 md:p-12">
        <div className="spotify-copy">
          <h2 id="judul-musik" className="text-4xl font-extrabold leading-tight text-white md:text-5xl">
            Sedikit musik.
            <span className="block text-sky-400">Banyak ide.</span>
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-slate-400">
            Musik selalu menemani saya saat ngoding dan mengubah ide menjadi sesuatu yang nyata. Ini playlist yang sering
            saya putar.
          </p>
          <a
            href={spotify.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-400/5 px-5 py-3 text-sm font-semibold text-sky-300 transition hover:bg-sky-400/10"
          >
            Buka di Spotify
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <iframe
          title="Playlist Spotify"
          src={`https://open.spotify.com/embed/playlist/${spotify.playlistId}?utm_source=generator&theme=0`}
          width="100%"
          height="352"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="spotify-card rounded-2xl border-0"
        />
      </div>
    </section>
  )
}
