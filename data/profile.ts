import type { Localized } from "@/lib/i18n";

/**
 * ============================================================
 *  DATA PRIBADI — edit file ini untuk mengganti isi website.
 *  Kolom bertanda TODO perlu kamu lengkapi.
 * ============================================================
 */
export const profile = {
  name: "Salman Alfarizi",
  firstName: "Salman",
  lastName: "Alfarizi",
  role: "FULL STACK DEVELOPER",
  location: "Surabaya, Indonesia",
  /** Foto cutout (PNG transparan) taruh di public/images/profile.png lalu isi path-nya. Kosong = avatar inisial. */
  photo: "/images/profile.webp",
  /**
   * Link Spotify. Playlist/album/lagu → tampil pemutar embed.
   * Profil user → tampil kartu dengan tombol ke Spotify.
   */
  spotifyPlaylist: "https://open.spotify.com/user/31bvdeyn3tejht77256ashtoxp4y",
};

export type SocialKey =
  "github" | "linkedin" | "instagram" | "tiktok" | "facebook";

/** Kosongkan string untuk menyembunyikan akun. */
export const socials: {
  key: SocialKey;
  label: string;
  handle: string;
  url: string;
}[] = [
  {
    key: "github",
    label: "GitHub",
    handle: "@SalmanAlfarizi-msd",
    url: "https://github.com/SalmanAlfarizi-msd",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    handle: "Salman Alfarizi",
    url: "https://www.linkedin.com/in/salman-alfarizi-372458368",
  },
  {
    key: "instagram",
    label: "Instagram",
    handle: "@salman_alfz_",
    url: "https://www.instagram.com/salman_alfz_",
  },
  {
    key: "tiktok",
    label: "TikTok",
    handle: "@salman_alfarizi_msd",
    url: "https://www.tiktok.com/@salman_alfarizi_msd",
  },
  {
    key: "facebook",
    label: "Facebook",
    handle: "Salman Alfarizi",
    url: "https://www.facebook.com/share/14xDJbSMUuJ/",
  },
].filter((s) => s.url) as {
  key: SocialKey;
  label: string;
  handle: string;
  url: string;
}[];

export type TimelineItem = {
  title: string;
  subtitle: Localized;
  period: Localized;
  /** Logo instansi di public/images/logos/..., kosong = ikon default */
  logo?: string;
};

export const education: TimelineItem[] = [
  {
    title: 'UPN "Veteran" Jawa Timur',
    subtitle: {
      id: "S1 Informatika · Fakultas Ilmu Komputer",
      en: "B.Sc. Informatics · Faculty of Computer Science",
    },
    period: { id: "2023 – Sekarang", en: "2023 – Present" },
  },
  {
    title: "MA Hasan Jufri Bawean",
    subtitle: {
      id: "Pondok Pesantren Hasan Jufri",
      en: "Hasan Jufri Islamic Boarding School",
    },
    period: { id: "2017 – 2023", en: "2017 – 2023" },
  },
];

export const experience: TimelineItem[] = [
  {
    title: "TawarJalan (Team Project)",
    subtitle: { id: "Full Stack Developer", en: "Full Stack Developer" },
    period: { id: "2026", en: "2026" },
  },
  {
    title: "ORMADA IMBAS",
    subtitle: {
      id: "Koordinator Divisi PSDM",
      en: "Head of Human Resources Development",
    },
    period: { id: "2026", en: "2026" },
  },
  {
    title: "KKN — Kuliah Kerja Nyata",
    subtitle: {
      id: "Koordinator Divisi Konsumsi & Perlengkapan",
      en: "Consumption & Logistics Coordinator",
    },
    period: { id: "2026", en: "2026" },
  },
  {
    title: "Pegiat Ekspor Nusantara",
    subtitle: {
      id: "Full Stack Web Developer (Magang)",
      en: "Full Stack Web Developer Intern",
    },
    period: { id: "Sep – Des 2025", en: "Sep – Dec 2025" },
  },
];
