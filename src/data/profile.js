export const profile = {
  name: 'Adhika Dwiki Septian',
  brand: 'AdhikaDev',
  footerBrand: 'Adhika.dev',
  email: 'adhikaseptian5@gmail.com',
  location: 'Klaten, Indonesia',
  roles: ['Web Developer Kreatif', 'Fullstack Developer', 'Data Analyst'],
  intro: 'Saya membangun aplikasi web yang interaktif dan modern, mengubah ide menjadi pengalaman digital yang nyata.',
  about: [
    'Saya Creative Web & Fullstack Developer yang suka menggabungkan kode, desain, dan kreativitas untuk menciptakan sesuatu yang menarik. Dari website interaktif sampai sistem berbasis data, saya ingin setiap produk tidak hanya berfungsi baik, tapi juga nyaman dijelajahi.',
    'Di sisi frontend saya memakai React, SvelteKit, dan Tailwind CSS. Untuk backend ada Laravel, CodeIgniter, dan Supabase, sementara untuk analisis data saya memakai Python, SQL, dan Looker Studio.',
  ],
  contactIntro: 'Saya terbuka untuk peluang kerja baru, diskusi seputar teknologi, atau kolaborasi proyek. Jangan ragu untuk menghubungi saya!',
  cv: {
    indonesia: '/cv/cv-id.pdf',
    english: '/cv/cv-en.pdf',
  },
  ambientAudio: '',
  spotify: {
    playlistId: '',
    url: '',
  },
}

export const socials = [
  { id: 'github', label: 'GitHub', value: 'github.com/adhika26', href: 'https://github.com/adhika26' },
  { id: 'linkedin', label: 'LinkedIn', value: 'linkedin.com/in/adhikads', href: 'https://www.linkedin.com/in/adhikads' },
  { id: 'email', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
]

export const education = [
  {
    title: 'Universitas AMIKOM Yogyakarta',
    subtitle: 'S1 Sistem Informasi · IPK 3.17/4.00',
    period: '2022 – 2026',
  },
]

export const experience = [
  {
    title: 'Pengembangan Aplikasi Point of Sale (POS)',
    subtitle: 'Aplikasi kasir dan landing page untuk bisnis F&B dengan PHP CodeIgniter 3',
    period: '2024',
  },
  {
    title: 'Pengembangan Sistem Rekomendasi (Tugas Akhir)',
    subtitle: 'Sistem rekomendasi berbasis Python dengan TF-IDF dan Cosine Similarity',
    period: '2026',
  },
]

export const services = [
  {
    icon: 'code',
    title: 'Web Development',
    desc: 'Membangun website yang responsif, cepat, dan mudah dikembangkan dengan CodeIgniter, Tailwind CSS, dan JavaScript.',
  },
  {
    icon: 'pen',
    title: 'UI / UX Design',
    desc: 'Merancang antarmuka yang intuitif dan menarik dengan fokus pada pengalaman pengguna dan prinsip desain modern.',
  },
  {
    icon: 'chart',
    title: 'Data & Machine Learning',
    desc: 'Menganalisis data serta membangun sistem rekomendasi atau klasifikasi dengan Python dan teknik machine learning.',
  },
]

const toneTeal = 'bg-teal-500/20 text-teal-300 border-teal-400/30'
const toneViolet = 'bg-violet-500/20 text-violet-300 border-violet-400/30'
const toneBlue = 'bg-blue-500/20 text-blue-300 border-blue-400/30'
const toneEmerald = 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
const toneOrange = 'bg-orange-500/20 text-orange-300 border-orange-400/30'

export const projects = [
  {
    title: 'Nurul Husna: Website & PPDB Pesantren',
    summary: 'Website profil dan penerimaan santri baru Pondok Pesantren Nurul Husna: pendaftaran online, akun wali dengan OTP WhatsApp, pembayaran cicilan, dan panel admin.',
    image: 'nurulhusna-web',
    alt: 'Tampilan beranda website Pondok Pesantren Nurul Husna',
    year: '2026',
    category: 'Fullstack',
    tone: toneTeal,
    highlights: [
      'Membangun aplikasi SvelteKit 2 + Svelte 5 dengan PostgreSQL, Drizzle ORM, dan autentikasi sesi admin.',
      'Menyusun alur PPDB: wizard 6 langkah, alamat bertingkat, unggah berkas, kode pendaftaran, dan kuitansi.',
      'Membuat panel admin multi-role untuk verifikasi berkas dan pembayaran, data santri, serta penempatan asrama.',
    ],
    metrics: [['6', 'langkah formulir'], ['3', 'role pengurus']],
    tags: ['SvelteKit', 'Svelte 5', 'PostgreSQL', 'Drizzle ORM'],
    github: 'https://github.com/adhika26/nurulhusna-web',
  },
  {
    title: 'ANGKAT: Gym & Nutrition Assistant',
    summary: 'Aplikasi latihan dan nutrisi harian dengan Laravel API, React SPA, dan AI coach yang membaca profil, catatan makan, serta sesi terakhir.',
    image: 'gym-assistant',
    alt: 'Tampilan dashboard ANGKAT, aplikasi gym dan nutrisi',
    year: '2026',
    category: 'Fullstack',
    tone: toneViolet,
    highlights: [
      'Membangun REST API Laravel 13 dengan Sanctum, 8 modul data, dan panel admin Filament.',
      'Membuat onboarding yang menghitung BMR, TDEE, target kalori, makro, dan air.',
      'Menghubungkan AI coach Gemini dengan konteks profil dan riwayat latihan, plus kuota harian.',
    ],
    metrics: [['8', 'modul API'], ['61', 'test otomatis']],
    tags: ['Laravel 13', 'React 19', 'TypeScript', 'Gemini'],
    github: 'https://github.com/adhika26/gym-assistant',
  },
  {
    title: 'EksplorJogja: Sistem Rekomendasi Wisata',
    summary: 'Sistem rekomendasi wisata Yogyakarta berbasis content-based filtering dengan pembobotan TF-IDF, Cosine Similarity, dan pengurutan berdasarkan jarak Haversine.',
    image: 'sistem-rekomendasi',
    alt: 'Tampilan EksplorJogja - Sistem Rekomendasi Wisata Yogyakarta',
    year: '2025 - 2026',
    category: 'Web App',
    tone: toneBlue,
    highlights: [
      'Membangun preprocessing teks, TF-IDF, dan Cosine Similarity dari nol.',
      'Menambahkan filter jarak Haversine dan sinkronisasi data OpenStreetMap.',
      'Membuat dashboard admin serta halaman pencarian wisata yang responsif.',
    ],
    metrics: [['912', 'destinasi wisata'], ['3', 'lapisan ranking']],
    tags: ['CodeIgniter 3', 'PHP', 'MySQL', 'TF-IDF'],
    github: 'https://github.com/adhika26/sistem-rekomendasi-wisata-yogyakarta',
  },
  {
    title: 'Angkringan POS',
    summary: 'Aplikasi kasir dan pembukuan untuk UMKM angkringan: transaksi tunai/QRIS, stok otomatis, dashboard laba, laporan, serta hutang & piutang.',
    image: 'angkringan-pos',
    alt: 'Tampilan aplikasi Angkringan POS',
    year: '2026',
    category: 'Web App',
    tone: toneEmerald,
    highlights: [
      'Membangun alur kasir, keranjang, pembayaran, dan pengurangan stok otomatis.',
      'Membuat dashboard penjualan 7 hari, rekap laba, dan export laporan ke Excel.',
      'Menerapkan autentikasi Supabase dengan role Owner/Kasir dan Row Level Security.',
    ],
    metrics: [['2', 'role pengguna'], ['QRIS', 'dan tunai']],
    tags: ['Next.js 16', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    github: 'https://github.com/adhika26/angkringan_pos',
  },
  {
    title: 'Angkringan East Corner',
    summary: 'Landing page bisnis kuliner Angkringan East Corner dengan desain modern, katalog menu interaktif, profil, dan pemesanan langsung via WhatsApp.',
    image: 'angkringan-east-revamp',
    alt: 'Tampilan hero landing page Angkringan East Corner versi revamp',
    year: '2026',
    category: 'Landing',
    tone: toneOrange,
    highlights: [
      'Membangun ulang landing page menjadi web app multi-halaman dengan React 19, TypeScript, Vite, dan React Router.',
      'Mendesain UI responsif dengan Tailwind CSS 4, animasi Framer Motion, dan ikon Lucide.',
      'Membuat katalog menu dengan filter kategori, modal detail, serta integrasi pemesanan WhatsApp.',
    ],
    metrics: [['4', 'halaman'], ['100%', 'responsif']],
    tags: ['React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    github: 'https://github.com/adhika26/angkringan-east-corner',
  },
]

export const certificates = [
  {
    title: 'Python Essentials 1',
    desc: 'Foundational Python programming: syntax, data types, control flow, functions, and problem solving.',
    issuer: 'Cisco Networking Academy',
    year: '2026',
    file: 'PythonEssentials1Update20261026-20-tg6lws.pdf',
  },
  {
    title: 'JavaScript Essentials 1',
    desc: 'Core JavaScript concepts: variables, functions, DOM interaction, and modern ES features.',
    issuer: 'Cisco Networking Academy',
    year: '2026',
    file: 'JavaScriptEssentials1Update20261026-20-s7i95m.pdf',
  },
  {
    title: 'Belajar Dasar Pemrograman Python',
    desc: 'Structured Python course covering fundamentals, data structures, and hands-on coding exercises.',
    issuer: 'Dicoding',
    year: '2026',
    file: 'sertifikat_course_dicoding_Adhika_pyhton.pdf',
  },
  {
    title: 'Belajar Dasar Pemrograman JavaScript',
    desc: 'Structured JavaScript course covering language fundamentals and interactive web programming.',
    issuer: 'Dicoding',
    year: '2026',
    file: 'sertifikat_course_dicoding_Adhika_javascript.pdf',
  },
  {
    title: 'Data Analyst using Excel, SQL, Python & Google Looker Studio',
    desc: 'Comprehensive data analysis course covering Excel, SQL queries, Python for data processing, and data visualization with Google Looker Studio.',
    issuer: 'KarirNex',
    year: '2026',
    file: 'ADHIKA_DWIKI_SEPTIAN-data-analyst-using-excel-sql-python-dan-google-looker-studio.pdf',
  },
]

const toneYellow = 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20'
const toneBlueSoft = 'bg-blue-500/10 text-blue-400 border-blue-500/20'
const toneCyan = 'bg-cyan-400/10 text-cyan-300 border-cyan-400/20'
const toneZinc = 'bg-zinc-500/10 text-zinc-200 border-zinc-500/20'
const toneOrangeSoft = 'bg-orange-400/10 text-orange-300 border-orange-400/20'
const toneSky = 'bg-sky-400/10 text-sky-300 border-sky-400/20'
const toneIndigo = 'bg-indigo-400/10 text-indigo-300 border-indigo-400/20'
const toneRed = 'bg-red-500/10 text-red-400 border-red-500/20'
const toneOrangeStrong = 'bg-orange-500/10 text-orange-400 border-orange-500/20'
const toneEmeraldSoft = 'bg-emerald-400/10 text-emerald-300 border-emerald-400/20'
const toneTealSoft = 'bg-teal-400/10 text-teal-300 border-teal-400/20'
const toneGreen = 'bg-green-400/10 text-green-300 border-green-400/20'
const toneLime = 'bg-lime-400/10 text-lime-300 border-lime-400/20'
const toneEmeraldStrong = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
const toneAmber = 'bg-amber-400/10 text-amber-300 border-amber-400/20'
const toneFuchsia = 'bg-fuchsia-400/10 text-fuchsia-300 border-fuchsia-400/20'
const tonePink = 'bg-pink-400/10 text-pink-300 border-pink-400/20'
const toneZincSoft = 'bg-zinc-500/10 text-zinc-300 border-zinc-500/20'
const tonePurple = 'bg-purple-400/10 text-purple-300 border-purple-400/20'
const toneVioletSoft = 'bg-violet-400/10 text-violet-300 border-violet-400/20'

export const skills = [
  { name: 'JavaScript', category: 'frontend', icon: 'JS', tone: toneYellow },
  { name: 'TypeScript', category: 'frontend', icon: 'TS', tone: toneBlueSoft },
  { name: 'React', category: 'frontend', icon: '⚛', tone: toneCyan },
  { name: 'Next.js', category: 'frontend', icon: 'N', tone: toneZinc },
  { name: 'SvelteKit', category: 'frontend', icon: 'S', tone: toneOrangeSoft },
  { name: 'Tailwind CSS', category: 'frontend', icon: 'TW', tone: toneSky },
  { name: 'HTML & CSS', category: 'frontend', icon: '</>', tone: toneOrangeSoft },
  { name: 'PHP', category: 'backend', icon: 'PHP', tone: toneIndigo },
  { name: 'Laravel', category: 'backend', icon: 'L', tone: toneRed },
  { name: 'CodeIgniter 3', category: 'backend', icon: 'CI', tone: toneOrangeStrong },
  { name: 'Python', category: 'backend', icon: 'Py', tone: toneEmeraldSoft },
  { name: 'MySQL & PostgreSQL', category: 'backend', icon: 'DB', tone: toneTealSoft },
  { name: 'Supabase', category: 'backend', icon: 'SB', tone: toneGreen },
  { name: 'Drizzle ORM', category: 'backend', icon: 'DR', tone: toneLime },
  { name: 'Excel', category: 'data', icon: 'XL', tone: toneEmeraldStrong },
  { name: 'SQL', category: 'data', icon: 'SQL', tone: toneAmber },
  { name: 'BigQuery', category: 'data', icon: 'BQ', tone: toneBlueSoft },
  { name: 'Looker Studio', category: 'data', icon: 'LS', tone: toneYellow },
  { name: 'Data Analysis', category: 'data', icon: 'DA', tone: toneFuchsia },
  { name: 'Data Visualization', category: 'data', icon: 'DV', tone: tonePink },
  { name: 'Git & GitHub', category: 'tools', icon: 'Git', tone: toneZincSoft },
  { name: 'Docker', category: 'tools', icon: 'D', tone: toneSky },
  { name: 'Vite', category: 'tools', icon: 'V', tone: tonePurple },
  { name: 'Bootstrap', category: 'tools', icon: 'B', tone: toneVioletSoft },
]
