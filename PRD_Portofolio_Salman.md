# PRD — Website Portofolio Salman Alfarizi

> **Versi:** 1.2 · **Tanggal:** 3 Desember 2026 · **Owner:** Salman Alfarizi
> **Referensi:** `referensi_portofolio.mp4` (portofolio 3D bertema luar angkasa, ±53 detik)

---

## 1. Ringkasan

Website portofolio pribadi satu halaman (single page) dengan nuansa **dark space / galaxy**, elemen **3D interaktif** (ID card lanyard yang bisa ditarik), animasi halus, dan navigasi pill mengambang. Tujuannya menampilkan Salman sebagai **Full Stack Web Developer + Cybersecurity Enthusiast** ke recruiter, klien freelance, dan dosen/teman kampus.

Gaya visual dan alur mengikuti video referensi, tapi **semua konten (foto, teks, proyek, sertifikat) milik Salman sendiri** — jangan menyalin foto, nama, atau desain ID card dari referensi.

---

## 2. Tujuan & Metrik Sukses

| Tujuan | Metrik |
|---|---|
| Kesan pertama yang "wah" dan profesional | Pengunjung bertahan > 60 detik (Vercel Analytics) |
| Recruiter cepat paham skill & proyek | Klik "Lihat Projek"/"Details" ≥ 30% sesi |
| Mudah dihubungi | Minimal pesan masuk lewat form kontak tiap bulan |
| Cepat & ringan walau ada 3D | Lighthouse Performance ≥ 85 (desktop), ≥ 70 (mobile) |

**Non-goal (v1):** CMS/admin panel lengkap, blog, terjemahan otomatis (semua teks ID & EN ditulis manual).

---

## 3. Target Pengguna

1. **Recruiter / HR** — ingin cepat lihat skill, proyek, dan CV.
2. **Klien freelance** (mis. UMKM seperti toko furniture) — ingin lihat hasil kerja nyata.
3. **Sesama developer / teman kampus** — lihat proyek, tinggalkan komentar.

---

## 4. Analisis Video Referensi (yang ditiru)

| Detik | Elemen | Catatan |
|---|---|---|
| 0–2 | **Loading screen** angka persen besar ("33%") + bar tipis + teks "Memuat assets..." | Muncul selama model 3D & gambar dimuat |
| 2–12 | **Hero**: "Welcome to My Portfolio" (kata "Welcome to" gradient biru), subtitle role yang **berganti dengan efek ketik** (3D Creative Developer → React & Three.js Enthusiast → Junior …), paragraf intro, tombol **Lihat Projek** (biru solid) & **Hubungi Saya** (outline), ikon sosial "FIND ME" | Di kanan: **ID card 3D tergantung lanyard** yang berayun dan bisa di-drag (fisika) |
| — | **Navbar pill** mengambang di atas tengah: Home · About · Portfolio · Contact + tombol **sound on/off** | Item aktif di-highlight; sticky saat scroll |
| — | **Background**: langit gelap biru-navy, bintang berkedip, **meteor/shooting star** | Partikel ringan, ada parallax halus |
| 12–20 | **About Me**: judul besar dengan **efek glitch/scramble** saat muncul, foto diri (cutout tanpa background), "Hi, I'm [Nama]" gradient, bio, tombol Hubungi Saya, link "Lihat Projek" | Efek hover kursor pada foto |
| 20–24 | **Education & Experience**: dua kolom kartu dengan logo instansi, nama, jenjang/jabatan, tahun | |
| 24–26 | **Stat cards**: Projects (3), Certificates (3), Awards (1) dengan ikon & angka besar | Angka count-up saat terlihat |
| 26–30 | **"A little music. A lot of ideas."**: kartu ala Spotify (cover, judul playlist, tombol play, daftar lagu + durasi), tombol "Daily Rotation di Spotify" | Spotify embed / custom player |
| 30–40 | **Portfolio**: judul glitch, **tab**: Projects · Certificates · Achievements · Tech Stack. Kartu proyek (screenshot, judul, deskripsi, tombol Details), grid gambar sertifikat/penghargaan, grid ikon tech stack | Transisi fade/slide antar tab |
| 40–45 | **Halaman detail proyek** `/project/[slug]`: tombol Back + breadcrumb, judul besar, deskripsi, screenshot, "Technologies Used" berupa chip | |
| 45–53 | **Contact**: form (Nama, Email, Pesan → Kirim Pesan), "FIND ME" (Instagram, TikTok, GitHub kartu dengan panah), **kolom komentar publik** (nama, komentar, foto profil opsional ≤5 MB, daftar komentar dengan waktu relatif "2 hari lalu") | |

---

## 5. Kebutuhan Fungsional

### F1 — Loading Screen
- Persentase 0–100% mengikuti progres asset (model 3D, tekstur, gambar hero).
- Fade-out ke hero setelah 100%. Maksimal tampil 4 detik (fallback timeout).

### F2 — Navbar
- Pill glassmorphism (blur + border tipis), posisi fixed top-center.
- Link scroll halus ke section; item aktif otomatis berubah sesuai section (IntersectionObserver).
- Tombol sound: toggle musik latar/efek suara (default **mati**, sesuai aturan autoplay browser).
- **Tombol bahasa ID / EN** di samping tombol sound (lihat F11).
- Mobile: tetap pill tapi bisa jadi ikon / hamburger.

### F3 — Hero
- Judul: "Welcome to My Portfolio".
- Role berganti dengan efek typing: *Full Stack Web Developer* → *Cybersecurity Enthusiast* → *PHP & JavaScript Developer* → *Informatics Student @ UPN "Veteran" Jatim*.
- Paragraf intro singkat (2–3 kalimat).
- CTA: **See Projects** → scroll ke Portfolio; **Contact Me** → scroll ke Contact.
- Ikon sosial: GitHub (SalmanAlfarizi-msd), LinkedIn, Instagram/TikTok.
- **ID card 3D lanyard** (lihat F10).

### F4 — About
- Judul "About Me" dengan efek scramble/glitch saat masuk viewport.
- Foto diri cutout (PNG/WebP transparan), "Hi, I'm Salman Alfarizi".
- Bio 2 paragraf: fokus full stack web + minat cybersecurity.
- **Education**: UPN "Veteran" Jawa Timur (tahun masuk – sekarang) + sekolah sebelumnya.
- **Experience/Organisasi**: mis. Koordinator Divisi Konsumsi & Perlengkapan KKN, proyek tim, freelance.
- **Stat cards**: jumlah Projects, Certificates, Awards — dihitung otomatis dari data (bukan hardcode).
- **Music card**: embed playlist Spotify (iframe resmi) + tombol ke Spotify.

### F5 — Portfolio (Tabs)
- Tab: **Projects · Certificates · Achievements · Tech Stack**.
- **Projects** — kartu: thumbnail, judul, deskripsi 2–3 baris, tombol Details. Isi awal:
  1. **TawarJalan (TheRide)** — web ride-hailing ala inDrive dengan tawar tarif, PHP native + MySQL, peta OpenStreetMap.
  2. **Ruang Rupa** — website e-commerce furniture.
  3. *(proyek lain dari GitHub)*.
- **Certificates / Achievements** — grid gambar; klik → lightbox (zoom).
- **Tech Stack** — grid ikon + nama (mis. HTML, CSS, JavaScript, PHP, MySQL, React/Next.js, Tailwind, Git, GitHub, Laragon, Python, Linux/Kali untuk cyber, dll.).

### F6 — Detail Proyek
- Route `/project/[slug]`.
- Back + breadcrumb (Projects › Nama Proyek), judul, deskripsi panjang, galeri screenshot, chip "Technologies Used", tombol **Live Demo** & **Source Code** (kalau ada).

### F7 — Contact
- Form: Nama, Email, Pesan → **langsung terkirim ke email Salman** lewat **Resend** (dipanggil dari API route Next.js, jadi API key aman di server). Email pengirim diset sebagai *reply-to*, jadi Salman tinggal klik Reply.
- Tidak disimpan di database.
- Validasi: wajib isi, format email, honeypot/rate limit anti-spam.
- Toast sukses/gagal.
- **FIND ME**: kartu Instagram, TikTok, GitHub, LinkedIn (buka tab baru).

### F8 — Komentar Publik (masuk v1)
- Input: Nama, Komentar, Foto profil opsional (≤ 5 MB, jpg/png/webp).
- Daftar komentar terbaru di atas, waktu relatif ("2 hari lalu").
- Anti-spam: rate limit per IP, filter kata kasar sederhana, batas 500 karakter.
- Salman bisa hapus komentar (lewat dashboard Supabase, cukup untuk v1).

### F9 — Background & Efek
- Starfield + shooting star (canvas / Three.js Points), gradient nebula biru.
- Animasi masuk per section (fade-up), efek glitch pada judul section.
- Hormati `prefers-reduced-motion` (matikan animasi berat).

### F10 — ID Card 3D Lanyard
- Kartu 3D tergantung tali (lanyard) dengan fisika: bisa di-drag, berayun, memantul.
- Depan kartu: foto + nama + "FULL STACK DEVELOPER"; belakang: QR ke GitHub/LinkedIn.
- Desain kartu buatan sendiri (bukan salinan referensi).
- Mobile: versi lebih ringan (tanpa fisika atau gambar statis) bila performa rendah.

### F11 — Dua Bahasa (ID / EN)
- Dua mode penuh: pilih **Indonesia** → seluruh website full Bahasa Indonesia; pilih **English** → seluruh website full English. Tidak ada campuran.
- Yang ikut berganti: navbar, hero (termasuk teks typing), About, edukasi/pengalaman, judul & deskripsi proyek, halaman detail proyek, label tab, form kontak, pesan validasi & toast, label komentar, waktu relatif ("2 hari lalu" ↔ "2 days ago"), meta title/description.
- Yang **tidak** diterjemahkan: isi komentar dari pengunjung, nama proyek, nama teknologi.
- Implementasi: routing **`/id`** dan **`/en`** (pakai `next-intl`), detail proyek jadi `/id/project/[slug]` dan `/en/project/[slug]`. Teks disimpan di `messages/id.json` dan `messages/en.json`; data proyek punya field `{ id: "...", en: "..." }`.
- Bahasa default: deteksi dari browser (bahasa Indonesia → `/id`, lainnya → `/en`), lalu pilihan pengunjung disimpan di cookie.
- Ganti bahasa tetap di section yang sama (tidak lompat ke atas).
- SEO: tag `hreflang` untuk kedua versi.

---

## 6. Kebutuhan Non-Fungsional

- **Responsif**: 360px (HP) sampai 1920px.
- **Performa**: lazy-load section bawah, gambar AVIF/WebP via `next/image`, model 3D dikompres (Draco/Meshopt, GLB < 1 MB), Three.js hanya di-load di client (`dynamic import`), React Compiler aktif, Partial Prerendering untuk halaman statis.
- **SEO**: Metadata API Next.js, Open Graph image otomatis (`next/og`), sitemap, robots, `hreflang` ID/EN, JSON-LD `Person`.
- **Aksesibilitas**: kontras teks cukup, alt text, navigasi keyboard, label form, `prefers-reduced-motion`.
- **Keamanan**: lihat bagian 6.1 — target **nilai A+** di securityheaders.com dan **Mozilla Observatory A+**.

### 6.1 Keamanan (standar "full rata kanan")

| Lapisan | Implementasi |
|---|---|
| Header HTTP | **Content-Security-Policy dengan nonce** (dibuat per request di `proxy.ts`/middleware), `Strict-Transport-Security` (HSTS preload), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (matikan kamera/mic/geolocation), `X-Frame-Options: DENY` / `frame-ancestors 'none'`, `Cross-Origin-Opener-Policy: same-origin` |
| Anti-bot | **Cloudflare Turnstile** (captcha tanpa ribet) di form kontak & komentar, diverifikasi di server |
| Rate limit | **Upstash Redis + @upstash/ratelimit** per IP: kontak maks 3/jam, komentar maks 5/jam |
| Validasi input | **Zod** di server (Server Actions) — panjang, format email, tipe data. Client cuma validasi tambahan untuk UX |
| Anti-XSS | Komentar ditampilkan sebagai teks biasa (React auto-escape), **tidak pernah** pakai `dangerouslySetInnerHTML`; link di komentar tidak dirender jadi HTML |
| Upload foto profil | Cek ukuran (≤ 5 MB) & **magic bytes** (bukan cuma ekstensi), lalu **di-re-encode pakai `sharp`** ke WebP 256×256 → menghapus EXIF/metadata & payload tersembunyi. Nama file acak (UUID) |
| Database | **Supabase Row Level Security**: publik hanya boleh `select` & `insert` comments, tidak bisa update/delete. Insert hanya lewat server pakai service role yang **tidak pernah** dikirim ke browser |
| Rahasia (API key) | Semua di **Vercel Environment Variables**, pakai paket `server-only` agar tidak bisa ke-import di client; `.env*` masuk `.gitignore` |
| Email | Resend dengan domain/alamat terverifikasi; isi pesan di-escape di template **React Email** (anti header/HTML injection) |
| Moderasi komentar | Filter kata kasar sederhana + kolom `is_hidden` agar Salman bisa sembunyikan komentar dari dashboard Supabase |
| Dependensi | **Dependabot** + `npm audit` di CI, selalu update Next.js ke patch keamanan terbaru (Next.js rutin rilis security release bulanan) |
| Monitoring | **Sentry** untuk error, Vercel Firewall / WAF bawaan untuk blokir trafik aneh |

---

## 7. Tech Stack ("full rata kanan")

Semua pakai versi stabil terbaru saat proyek dibuat (`@latest`). Per Desember 2026 Next.js ada di seri **16.4.x**.

### Frontend
| Kebutuhan | Pilihan |
|---|---|
| Framework | **Next.js 16 (App Router, Turbopack, React Compiler, Partial Prerendering)** |
| UI library | **React 19** |
| Bahasa | **TypeScript (strict mode)** |
| Styling | **Tailwind CSS v4** |
| Komponen dasar | **shadcn/ui** (Radix UI — aksesibel) untuk tab, dialog/lightbox, toast, form |
| Animasi UI | **Motion** (penerus Framer Motion) untuk section, tab, typing |
| Animasi scroll | **GSAP + ScrollTrigger** (efek glitch/scramble judul via plugin ScrambleText) |
| Smooth scroll | **Lenis** |
| 3D | **Three.js** + **@react-three/fiber** + **@react-three/drei** + **@react-three/rapier** (fisika lanyard) |
| Ikon | **lucide-react** + **simple-icons** (logo teknologi) |
| Font | `next/font` — Plus Jakarta Sans (self-host otomatis, tanpa request ke Google) |
| Dua bahasa | **next-intl** (`/id` & `/en`) |
| Form | **React Hook Form + Zod** (skema yang sama dipakai di server) |

### Backend
| Kebutuhan | Pilihan |
|---|---|
| API | **Next.js Server Actions** + Route Handler (tanpa server terpisah) |
| Database | **Supabase Postgres** (komentar) |
| ORM / query | **Drizzle ORM** (type-safe, ringan) |
| Penyimpanan file | **Supabase Storage** (bucket `avatars`) |
| Olah gambar | **sharp** |
| Email | **Resend + React Email** (template email cantik) |
| Rate limit | **Upstash Redis** |
| Captcha | **Cloudflare Turnstile** |

### DevOps & Kualitas
| Kebutuhan | Pilihan |
|---|---|
| Hosting | **Vercel** (subdomain gratis dulu) |
| CI | **GitHub Actions**: lint, type-check, test, build tiap push |
| Linter/format | **ESLint + Prettier** |
| Testing | **Vitest** (unit) + **Playwright** (end-to-end: kirim form, ganti bahasa, buka detail proyek) |
| Monitoring | **Vercel Analytics + Speed Insights** + **Sentry** |
| Package manager | **pnpm** |

> Catatan biaya: semua layanan di atas punya paket gratis yang cukup untuk portofolio pribadi (Vercel Hobby, Supabase Free, Resend Free, Upstash Free, Turnstile gratis, Sentry Developer).

---

## 8. Struktur Data

Konten disimpan di file data (mis. `src/data/*.ts`) supaya gampang diedit tanpa sentuh komponen.

```ts
// projects.ts
export const projects = [
  {
    slug: "tawarjalan",
    title: "TawarJalan",
    short: "Web ride-hailing dengan sistem tawar tarif ala inDrive.",
    description: "…",
    thumbnail: "/projects/tawarjalan/cover.webp",
    images: ["/projects/tawarjalan/1.webp"],
    tech: ["PHP", "MySQL", "JavaScript", "OpenStreetMap", "Laragon"],
    demo: "",
    repo: "https://github.com/SalmanAlfarizi-msd/…",
  },
];

// certificates.ts / achievements.ts
{ title, issuer, date, image }

// techstack.ts
{ name, icon }
```

**Tabel Supabase**

```sql
create table comments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 50),
  content text not null check (char_length(content) <= 500),
  avatar_url text,
  is_hidden boolean not null default false,
  created_at timestamptz default now()
);
-- RLS: publik hanya boleh select comments yang is_hidden = false; insert hanya via server (service role). Foto profil disimpan di Supabase Storage (bucket "avatars").
-- Pesan kontak tidak disimpan di database, langsung dikirim ke email.
```

---

## 9. Struktur Folder

```
portofolio/
├─ app/
│  └─ [locale]/               # id | en
│     ├─ layout.tsx
│     ├─ page.tsx             # Hero, About, Portfolio, Contact
│     └─ project/[slug]/page.tsx
├─ messages/ (id.json, en.json)
├─ components/
│  ├─ Loader.tsx
│  ├─ Navbar.tsx
│  ├─ StarBackground.tsx
│  ├─ Hero.tsx  · Lanyard3D.tsx · TypingText.tsx
│  ├─ About.tsx · StatCards.tsx · MusicCard.tsx · Timeline.tsx
│  ├─ Portfolio.tsx · ProjectCard.tsx · TechGrid.tsx · Lightbox.tsx
│  ├─ Contact.tsx · ContactForm.tsx · Comments.tsx
│  └─ GlitchTitle.tsx
├─ data/  (projects, certificates, achievements, techstack, profile)
├─ lib/ (supabase.ts, db/schema.ts [Drizzle], ratelimit.ts, turnstile.ts, validations.ts [Zod])
├─ actions/ (contact.ts, comments.ts)   # Server Actions
├─ emails/ContactEmail.tsx             # template React Email
├─ proxy.ts                            # CSP nonce, header keamanan, routing bahasa
├─ tests/ (unit/, e2e/)
├─ .github/workflows/ci.yml
└─ public/ (foto, model card.glb, tekstur lanyard, sertifikat)
```

---

## 10. Design System

| Token | Nilai |
|---|---|
| Background | `#05070F` → `#0A1230` (gradient navy) |
| Primary | `#2F6BFF` (tombol, tab aktif) |
| Gradient teks | `#3B82F6` → `#60A5FA` |
| Card | `rgba(255,255,255,0.04)` + border `rgba(255,255,255,0.08)` + blur |
| Teks utama / sekunder | `#FFFFFF` / `#94A3B8` |
| Font | **Plus Jakarta Sans** / Inter (heading bold 700–800) |
| Radius | 12px kartu, 999px pill/tombol |

---

## 11. Rencana Pengerjaan (Milestone)

| Fase | Isi | Estimasi |
|---|---|---|
| 1. Setup | Next.js 16 + TypeScript + Tailwind v4 + shadcn/ui + next-intl, CI GitHub Actions, layout, Navbar, StarBackground, Loader | 2 hari |
| 2. Hero | Teks + typing + CTA + sosial; Lanyard 3D | 2–3 hari |
| 3. About | Bio, foto, edukasi/pengalaman, stat cards, music card | 1–2 hari |
| 4. Portfolio | Tabs, kartu proyek, sertifikat + lightbox, tech stack, halaman detail | 2–3 hari |
| 5. Contact | Form → email (Resend + React Email), komentar (Supabase + Drizzle) + upload avatar (sharp) | 2–3 hari |
| 6. Keamanan & Polish | Header CSP/HSTS, Turnstile, rate limit, Sentry, test Playwright, responsif, SEO, Lighthouse | 2–3 hari |
| 7. Deploy | Vercel (subdomain gratis) + environment variable (Resend, Supabase, Upstash, Turnstile, Sentry) | ½ hari |

---

## 12. Checklist Aset yang Perlu Disiapkan Salman

- [ ] Foto diri cutout (tanpa background), resolusi tinggi
- [ ] Foto/desain untuk ID card 3D
- [ ] Screenshot tiap proyek (TawarJalan, Ruang Rupa, dll.) + link repo/demo
- [ ] Scan sertifikat & penghargaan
- [ ] Data pendidikan & pengalaman (nama, tahun, logo)
- [ ] Link sosial: GitHub, LinkedIn, Instagram, TikTok
- [ ] Link playlist Spotify
- [ ] Teks bio & deskripsi proyek dalam **dua versi: Indonesia dan Inggris**
- [ ] Alamat email tujuan form kontak
- [ ] Akun gratis: Vercel, Supabase, Resend, Upstash, Cloudflare (Turnstile), Sentry — semua bisa login pakai GitHub

---

## 13. Keputusan (3 Des 2026)

| # | Topik | Keputusan |
|---|---|---|
| 1 | Bahasa | Dua mode penuh: Indonesia ↔ English, ganti lewat tombol di navbar (F11) |
| 2 | Form kontak | Langsung dikirim ke email Salman (Resend), tidak disimpan di database |
| 3 | Hosting | Vercel dengan subdomain gratis dulu |
| 4 | Komentar publik | Masuk versi pertama (v1) |
| 5 | Teknologi | Pakai stack paling mutakhir di frontend, backend, dan keamanan (bagian 6.1 & 7) |

---

## 14. Acceptance Criteria (Ringkas)

- [ ] Loader tampil dan hilang setelah asset siap / maks 4 detik
- [ ] Navbar menandai section aktif saat scroll
- [ ] ID card 3D bisa di-drag dan berayun di desktop; fallback ringan di HP
- [ ] Tab Portfolio berpindah tanpa reload, Details membuka `/project/[slug]`
- [ ] Tombol ID/EN mengganti seluruh teks website tanpa campuran, dan pilihan tersimpan saat halaman dibuka lagi
- [ ] Form kontak tervalidasi, pesan sampai ke email Salman, dan muncul notifikasi sukses/gagal
- [ ] Komentar tersimpan, tampil dengan waktu relatif, input disanitasi
- [ ] Lighthouse Performance ≥ 85 desktop; tidak ada error console
- [ ] securityheaders.com & Mozilla Observatory nilai A+
- [ ] Spam ditolak: Turnstile gagal / lewat batas rate limit → request diblokir
- [ ] Upload file palsu (mis. .php diganti .jpg) ditolak
- [ ] CI GitHub Actions hijau (lint, type-check, test, build)
- [ ] Tampilan rapi di 360px, 768px, 1440px
