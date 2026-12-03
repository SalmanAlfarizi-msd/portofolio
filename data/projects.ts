import type { Localized } from "@/lib/i18n";

export type Project = {
  slug: string;
  title: string;
  short: Localized;
  description: Localized;
  /** Screenshot di public/projects/<slug>/... — kosong = tampilan mockup otomatis */
  thumbnail?: string;
  images?: string[];
  tech: string[];
  demo?: string;
  repo?: string;
  /** Warna aksen mockup otomatis */
  accent: string;
};

const gh = (repo: string) => `https://github.com/SalmanAlfarizi-msd/${repo}`;
const shots = (slug: string, n = 4) => ({
  thumbnail: `/projects/${slug}/cover.webp`,
  images: [
    `/projects/${slug}/cover.webp`,
    ...Array.from(
      { length: n - 1 },
      (_, i) => `/projects/${slug}/${i + 2}.webp`,
    ),
  ],
});

export const projects: Project[] = [
  {
    slug: "lancar-jaya",
    title: "Lancar Jaya",
    short: {
      id: "Web app studio furniture custom dengan konfigurator 3D, pesanan kustom, dan estimasi biaya Job Order Costing.",
      en: "A custom furniture studio web app with a 3D configurator, custom orders, and Job Order Costing estimates.",
    },
    description: {
      id: "Lancar Jaya adalah web app studio furniture custom yang dikembangkan sebagai dasar skripsi saya. Pengunjung bisa menjelajahi katalog, merancang rak/lemari lewat konfigurator 3D (ukuran, kolom, material, warna), menyimpan desain, lalu mengajukan pesanan kustom yang diteruskan ke WhatsApp pengelola. Di sisi admin ada pemeriksaan spesifikasi, estimasi biaya produksi dengan metode Job Order Costing, penawaran, revisi, dan persetujuan. Dibangun sebagai monorepo Next.js + NestJS dengan database PGlite (PostgreSQL), validasi Zod, sesi berbasis cookie HttpOnly, dan diuji dengan Playwright.",
      en: "Lancar Jaya is a custom furniture studio web app that forms the basis of my undergraduate thesis. Visitors can browse the catalog, design shelves and wardrobes in a 3D configurator (size, columns, material, color), save designs, and submit custom orders that are forwarded to the owner via WhatsApp. The admin side covers specification review, production cost estimates using Job Order Costing, quotes, revisions, and approvals. Built as a Next.js + NestJS monorepo with a PGlite (PostgreSQL) database, Zod validation, HttpOnly cookie sessions, and tested with Playwright.",
    },
    ...shots("lancar-jaya"),
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "NestJS",
      "Three.js",
      "PostgreSQL",
      "Zod",
      "Playwright",
    ],
    repo: gh("lancar-jaya"),
    accent: "#E4572E",
  },
  {
    slug: "tawarjalan",
    title: "TawarJalan",
    short: {
      id: "Web ride-hailing dengan sistem tawar tarif ala inDrive — penumpang menentukan harga, driver menawar.",
      en: "An inDrive-style ride-hailing web app where passengers propose the fare and drivers negotiate.",
    },
    description: {
      id: "TawarJalan (TheRide) adalah proyek tim berupa aplikasi web pemesanan kendaraan dengan fitur tawar-menawar tarif. Penumpang mengajukan harga, lalu driver bisa menerima atau mengajukan tawaran balik. Layanan berfokus pada mobil dengan pilihan kapasitas 4 dan 6 penumpang. Peta dan rute memakai OpenStreetMap sehingga tidak bergantung pada API berbayar.",
      en: "TawarJalan (TheRide) is a team project: a ride-hailing web app with fare bargaining. Passengers propose a price, and drivers can accept or counter-offer. The service focuses on cars with 4- and 6-passenger options. Maps and routing use OpenStreetMap, so it doesn't rely on paid APIs.",
    },
    tech: [
      "PHP",
      "MySQL",
      "JavaScript",
      "HTML",
      "CSS",
      "OpenStreetMap",
      "Laragon",
    ],
    accent: "#2F6BFF",
  },
  {
    slug: "ruang-pegawai",
    title: "Ruang Pegawai",
    short: {
      id: "Aplikasi manajemen data pegawai dengan login admin, CRUD, dan dashboard grafik — Uji Kompetensi Junior Web Programming.",
      en: "An employee management app with admin login, CRUD, and a chart dashboard — Junior Web Programming competency test.",
    },
    description: {
      id: "Ruang Pegawai adalah aplikasi manajemen data pegawai yang saya buat untuk Uji Kompetensi Junior Web Programming. Admin dapat login, menambah, melihat, mengubah, dan menghapus data pegawai, serta memantau dashboard grafik komposisi pegawai berdasarkan jenis kelamin, pendidikan, usia, dan kota. Dibangun dengan PHP native (PDO) dan MySQL, password admin disimpan sebagai hash, dan grafik memakai Chart.js. Tampilan sudah responsif untuk desktop maupun HP.",
      en: "Ruang Pegawai is an employee data management app I built for the Junior Web Programming competency test. Admins can log in, create, view, update, and delete employee records, and monitor a chart dashboard showing the workforce by gender, education, age, and city. Built with native PHP (PDO) and MySQL, admin passwords are stored as hashes, and charts use Chart.js. The interface is responsive on desktop and mobile.",
    },
    ...shots("ruang-pegawai"),
    tech: ["PHP", "MySQL", "Chart.js", "HTML", "CSS", "JavaScript", "Laragon"],
    repo: gh("ruang-pegawai"),
    accent: "#1F7A5C",
  },
  {
    slug: "ruang-rupa",
    title: "Ruang Rupa",
    short: {
      id: "MVP website furniture custom — katalog, konfigurator 2D, permintaan penawaran, dan dashboard admin.",
      en: "A custom furniture website MVP — catalog, 2D configurator, quote requests, and an admin dashboard.",
    },
    description: {
      id: "Ruang Rupa adalah MVP website furniture custom berbahasa Indonesia. Pengunjung bisa mencari dan memfilter katalog, melihat detail produk, mengatur ukuran/material/finishing lewat konfigurator dengan preview 2D, lalu mengirim permintaan penawaran yang tersimpan di SQLite. Dashboard admin dilengkapi login, pencarian, filter, status, catatan internal, dan riwayat perubahan. Dibangun dengan Node.js tanpa dependency eksternal, password admin di-hash dengan scrypt, dan tampilan diuji di lima ukuran layar.",
      en: "Ruang Rupa is an Indonesian-language custom furniture website MVP. Visitors can search and filter the catalog, view product details, adjust size, material, and finish in a configurator with a 2D preview, then submit quote requests stored in SQLite. The admin dashboard includes login, search, filters, statuses, internal notes, and change history. Built with Node.js and no external dependencies, admin passwords are hashed with scrypt, and the layout was tested across five screen sizes.",
    },
    ...shots("ruang-rupa"),
    tech: ["Node.js", "JavaScript", "SQLite", "HTML", "CSS"],
    repo: gh("ruang-rupa"),
    accent: "#C08A4A",
  },
  {
    slug: "senku-coffee",
    title: "Senku Coffee",
    short: {
      id: "Website coffee shop (proyek kelompok) — menu, promo, akun pelanggan, dan dashboard admin.",
      en: "A coffee shop website (group project) — menu, promos, customer accounts, and an admin dashboard.",
    },
    description: {
      id: "Senku Coffee adalah proyek kelompok mata kuliah Pemrograman Web (Kelompok 10). Website kafe ini menampilkan menu, berita, dan promo; pelanggan bisa daftar, masuk, dan mengelola profil. Di sisi admin tersedia dashboard untuk mengelola produk dan jenis kopi (tambah, ubah, hapus), promosi, FAQ, akun, serta data pengunjung. Dibangun dengan PHP native, MySQL, dan Bootstrap.",
      en: "Senku Coffee is a group project for the Web Programming course (Group 10). The café website shows the menu, news, and promos; customers can sign up, log in, and manage their profile. The admin dashboard manages products and coffee types (create, update, delete), promotions, FAQs, accounts, and visitor data. Built with native PHP, MySQL, and Bootstrap.",
    },
    ...shots("senku-coffee"),
    tech: ["PHP", "MySQL", "Bootstrap", "HTML", "CSS"],
    repo: gh("kelompok10_pemweb"),
    accent: "#1F8A3B",
  },
];

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);
