# Portofolio Salman Alfarizi

Website portofolio 3D bertema luar angkasa, dua bahasa (ID/EN), dengan keamanan berlapis.
Dibangun sesuai `PRD_Portofolio_Salman.md`.

**Stack:** Next.js 16 (App Router, Turbopack, React Compiler) · React 19 · TypeScript · Tailwind CSS v4 ·
Motion · GSAP · Lenis · Three.js + React Three Fiber + Rapier · Radix UI · Zod · Server Actions ·
Supabase (Postgres + Storage) + Drizzle ORM · Resend + React Email · Upstash Redis · Cloudflare Turnstile ·
Sentry · Vercel Analytics · Vitest · Playwright · GitHub Actions

---

## 1. Jalankan di laptop

Butuh **Node.js 20.9+** dan **pnpm** (`npm i -g pnpm`).

```bash
pnpm install
pnpm dev          # buka http://localhost:3000
```

Website langsung jalan **tanpa isi env apa pun**:
- form kontak → pesan cuma dicetak di terminal (belum dikirim email),
- komentar → disimpan di memori (hilang saat server dimatikan),
- captcha → memakai kunci uji Cloudflare (selalu lolos).

Isi `.env.local` (salin dari `.env.example`) supaya semuanya aktif sungguhan.

## 2. Ganti isi website (tanpa sentuh komponen)

| File | Isi |
|---|---|
| `data/profile.ts` | nama, foto, Spotify, sosial media, pendidikan, pengalaman |
| `data/projects.ts` | daftar proyek + deskripsi ID/EN, teknologi, link demo/repo, screenshot |
| `data/achievements.ts` | sertifikat & penghargaan |
| `data/techstack.ts` | ikon tech stack |
| `dictionaries/id.json` & `en.json` | semua teks antarmuka (dua bahasa) |

Cari tulisan `TODO` di folder `data/` — itu yang perlu kamu lengkapi.
Gambar taruh di `public/` (mis. `public/images/profile.png`, `public/projects/tawarjalan/cover.webp`,
`public/certificates/...`) lalu tulis path-nya, contoh `"/images/profile.png"`.

> Foto profil sebaiknya **PNG tanpa background** (pakai remove.bg / Canva) supaya mirip referensi.
> Foto yang sama otomatis dipakai di ID card 3D.

## 3. Siapkan layanan (semua gratis)

1. **Supabase** (komentar) → buat project → **SQL Editor** → tempel isi `supabase/setup.sql` → Run.
   Lalu ambil `DATABASE_URL` (Transaction pooler, port 6543), `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
2. **Resend** (email) → daftar di https://resend.com **pakai email `salmanboyan99@gmail.com`** → menu API Keys →
   Create API Key → tempel ke `RESEND_API_KEY` di `.env.local` (dan di Vercel). `CONTACT_TO_EMAIL` sudah diisi
   `salmanboyan99@gmail.com`: **pesan form kontak dan notifikasi setiap komentar baru** masuk ke email itu.
3. **Upstash** (rate limit) → Create Database (Redis) → salin `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`.
4. **Cloudflare Turnstile** (anti-bot) → Add widget → domain: `localhost` + domain Vercel kamu →
   `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`.
5. **Sentry** (opsional, pantau error) → project Next.js → `NEXT_PUBLIC_SENTRY_DSN`.

## 4. Deploy ke Vercel

Repo ini sudah tersambung ke project Vercel **salman-alfarizi**. Setiap `git push` ke branch `main` otomatis membangun dan menayangkan versi terbaru di https://salman-alfarizi.vercel.app.

- Cara cepat dari Windows: klik dua kali `push-github.bat` (commit + push semua perubahan).
- Email form kontak & notifikasi komentar dikirim lewat Resend (`RESEND_API_KEY`); komentar, rate limit, dan token anti-bot disimpan di Upstash Redis (`KV_REST_API_*`).
- Statistik pengunjung: Vercel → Project → **Analytics** (jumlah pengunjung, halaman, negara, perangkat, dan asal kunjungan seperti Instagram/LinkedIn).
- Environment variables diatur di Vercel → Project → Settings → Environment Variables (lihat `.env.example`).
- Cek nilai keamanan di https://securityheaders.com dan https://developer.mozilla.org/observatory.

## 5. Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | mode development |
| `pnpm build` / `pnpm start` | build & jalankan versi produksi |
| `pnpm lint` / `pnpm typecheck` | cek kode |
| `pnpm test` | unit test (Vitest) |
| `pnpm test:e2e` | test end-to-end (Playwright, jalankan `pnpm build` dulu; pertama kali: `pnpm exec playwright install chromium`) |
| `pnpm db:push` | sinkron skema Drizzle ke database (alternatif `setup.sql`) |

## 6. Keamanan yang sudah terpasang

- **CSP dengan nonce** per request + `strict-dynamic` (di `proxy.ts`), HSTS preload, `X-Frame-Options`,
  `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, header `X-Powered-By` dimatikan.
- **Turnstile** + **rate limit** (kontak 3×/jam, komentar 5×/jam per IP; IP di-hash) + **honeypot**.
- **Validasi Zod di server**, karakter kontrol/tak terlihat dibuang.
- **Anti-XSS**: komentar dirender sebagai teks biasa (tanpa `dangerouslySetInnerHTML`).
- **Upload aman**: dicek *magic bytes*, di-re-encode `sharp` ke WebP 256×256 (metadata/EXIF hilang), nama acak.
- **Database**: Row Level Security, publik hanya bisa baca; tulis hanya dari server. Rahasia pakai `server-only`.
- **Email**: subject dibersihkan dari baris baru (anti header injection), isi di-escape React Email.
- **Dependabot** + `pnpm audit` di CI.

> Catatan: CSP berbasis nonce membuat halaman dirender dinamis (Partial Prerendering dimatikan) —
> ini saran resmi dokumentasi Next.js untuk keamanan maksimal.

## 7. Moderasi komentar

Supabase → Table Editor → `comments` → ubah `is_hidden` jadi `true` untuk menyembunyikan komentar.
