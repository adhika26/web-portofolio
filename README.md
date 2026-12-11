# Web Portfolio - Adhika Dwiki Septian

Website portofolio pribadi dengan tampilan interaktif: latar bintang, kartu lanyard 3D yang bisa ditarik, navigasi melayang, serta bagian tentang, proyek, sertifikat, tech stack, dan kontak.

## Fitur

- Hero dengan kartu identitas 3D (three.js) yang bisa ditarik.
- Navigasi melayang dengan penanda section aktif dan menu mobile.
- Bagian Tentang: pendidikan, pengalaman proyek, statistik, dan layanan.
- Portofolio: proyek dengan modal detail, sertifikat PDF, dan tech stack dengan filter kategori.
- Form kontak dengan validasi dan fallback `mailto:` (salin pesan).
- Unduh CV dalam Bahasa Indonesia dan English.
- Responsif dari mobile sampai desktop, mendukung `prefers-reduced-motion`.

## Stack

- Vite 8 + React 19
- Tailwind CSS 4
- three.js untuk lanyard 3D (dimuat lazy)
- GSAP untuk animasi hero
- lucide-react untuk ikon

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

## Mengubah Konten

Semua teks, proyek, sertifikat, dan skill ada di `src/data/profile.js`.

- **Foto profil:** simpan sebagai `public/profile.png`. Foto ini dipakai di bagian Tentang dan di kartu lanyard. Jika belum ada, tampil inisial `AD`.
- **Playlist Spotify:** isi `spotify.playlistId` dan `spotify.url`. Bagian Musik hanya tampil jika `playlistId` sudah diisi.
- **Musik latar:** isi `ambientAudio` dengan path file audio, misalnya `/audio/ambient.mp3`. Tombol suara di navigasi hanya tampil jika sudah diisi.
- **Proyek:** gambar tiap proyek ada di `public/projects/` dengan format AVIF/WebP/PNG. Buat ulang varian dengan `npm run optimize:images`.

## Struktur

```text
public/                 Aset statis: CV, sertifikat, gambar proyek, ikon, manifest
scripts/                Script optimasi gambar
src/
  components/           Komponen per section (Hero, About, Portfolio, Contact, dll.)
  data/profile.js       Seluruh konten situs
  hooks.js              Hook reduced motion dan efek typewriter
  style.css             Tailwind dan style tambahan
docs/
  QA_TEST_PLAN.md       Rencana dan checklist pengujian
  QA_FIXES.md           Laporan perbaikan QA
index.html              Entry HTML dan meta SEO
vite.config.js          Konfigurasi Vite
```

## Deployment (Vercel)

1. Import repository ini di dashboard Vercel.
2. Vercel mendeteksi Vite otomatis. Pastikan build command `npm run build` dan output directory `dist`.
3. Setiap push ke branch yang di-deploy akan otomatis dibangun ulang.

Sebelum publish, perbarui URL di `index.html` (canonical, Open Graph, Twitter), `public/sitemap.xml`, dan `public/robots.txt` sesuai domain Vercel.

## Dokumentasi QA

- [QA Test Plan](docs/QA_TEST_PLAN.md)
- [Laporan Perbaikan QA](docs/QA_FIXES.md)

## Kontak

- GitHub: [github.com/adhika26](https://github.com/adhika26)
- LinkedIn: [linkedin.com/in/adhikads](https://www.linkedin.com/in/adhikads)
- Email: [adhikaseptian5@gmail.com](mailto:adhikaseptian5@gmail.com)
