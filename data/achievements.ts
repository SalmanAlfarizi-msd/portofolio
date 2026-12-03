import type { Localized } from "@/lib/i18n";

export type Credential = {
  title: Localized;
  issuer: string;
  /** Tanggal tampilan */
  date: Localized;
  /** Gambar sertifikat di public/certificates/... */
  image: string;
};

const img = (name: string) => `/certificates/${name}.webp`;

/** Urut dari yang terbaru. */
export const certificates: Credential[] = [
  {
    title: { id: "Basic Public Speaking", en: "Basic Public Speaking" },
    issuer: "Speak-Up Academy Hub",
    date: { id: "1 Sep 2026", en: "Sep 1, 2026" },
    image: img("basic-public-speaking"),
  },
  {
    title: {
      id: "Webinar Nasional OBSESY 2026 — Pasar Modal Syariah",
      en: "OBSESY 2026 National Webinar — Islamic Capital Markets",
    },
    issuer: "KSEI Al-Fath UIN STS Jambi",
    date: { id: "21 Feb 2026", en: "Feb 21, 2026" },
    image: img("webinar-obsesy-2026"),
  },
  {
    title: {
      id: "BIVENTURE 2025 — Explore The Story Behind Money",
      en: "BIVENTURE 2025 — Explore The Story Behind Money",
    },
    issuer: 'GenBI UPN "Veteran" Jawa Timur · Bank Indonesia',
    date: { id: "25 Nov 2025", en: "Nov 25, 2025" },
    image: img("biventure-2025"),
  },
  {
    title: { id: "Cyber Security Class", en: "Cyber Security Class" },
    issuer: "OmahTI Academy",
    date: { id: "30 Jun – 15 Jul 2025", en: "Jun 30 – Jul 15, 2025" },
    image: img("omahti-cyber-security"),
  },
  {
    title: {
      id: "Fundamental Cyber Security Class",
      en: "Fundamental Cyber Security Class",
    },
    issuer: "OmahTI Academy",
    date: { id: "30 Jun – 15 Jul 2025", en: "Jun 30 – Jul 15, 2025" },
    image: img("omahti-fundamental-cyber-security"),
  },
  {
    title: {
      id: "Webinar: Cara Buat Server Proxmox-mu Anti Down",
      en: "Webinar: Keeping Your Proxmox Server Always Up",
    },
    issuer: "ID-Networkers",
    date: { id: "23 Jun 2025", en: "Jun 23, 2025" },
    image: img("webinar-proxmox-id-networkers"),
  },
  {
    title: {
      id: "Kenal Profesi: Cyber Security Engineer",
      en: "Career Intro: Cyber Security Engineer",
    },
    issuer: "Latihacks",
    date: { id: "14 Jun 2025", en: "Jun 14, 2025" },
    image: img("kenal-profesi-cyber-security-engineer"),
  },
  {
    title: {
      id: "Introduction to Information Security",
      en: "Introduction to Information Security",
    },
    issuer: "Cyber Academy · Cyber Army Indonesia",
    date: { id: "31 Mei 2025", en: "May 31, 2025" },
    image: img("intro-information-security"),
  },
  {
    title: {
      id: "Peserta Bootcamp Data Analyst Nasional",
      en: "National Data Analyst Bootcamp — Participant",
    },
    issuer: 'Fasilkom Tech 2024 · BEM Fasilkom UPN "Veteran" Jatim',
    date: { id: "Okt – Des 2024", en: "Oct – Dec 2024" },
    image: img("bootcamp-data-analyst"),
  },
  {
    title: {
      id: "Webinar Digital Protection: Securing Social Media and Ads",
      en: "Digital Protection Webinar: Securing Social Media and Ads",
    },
    issuer: "Creative Synergy Hub · XyberXecurity",
    date: { id: "9 Jan 2025", en: "Jan 9, 2025" },
    image: img("webinar-digital-protection"),
  },
];

export const achievements: Credential[] = [
  {
    title: {
      id: "Magang 4 Bulan — Digital Business",
      en: "4-Month Internship — Digital Business",
    },
    issuer: "Pegiat Ekspor Nusantara",
    date: { id: "1 Sep – 31 Des 2025", en: "Sep 1 – Dec 31, 2025" },
    image: img("magang-digital-business"),
  },
  {
    title: {
      id: "Lulus Bootcamp Data Analyst Nasional",
      en: "Graduate — National Data Analyst Bootcamp",
    },
    issuer: 'Fasilkom Tech 2024 · BEM Fasilkom UPN "Veteran" Jatim',
    date: { id: "Feb 2025", en: "Feb 2025" },
    image: img("kelulusan-bootcamp-data-analyst"),
  },
];
