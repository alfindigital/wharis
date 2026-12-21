// Metadata SEO per halaman (dipindah dari index.html dan komponen SEO lama).
export const ORIGIN = 'https://wharis.web.id';

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterDescription?: string;
  noindex?: boolean;
}

export const PAGES: Record<string, PageMeta> = {
  home: {
    path: '/',
    title: 'WHARIS — Kalkulator Waris Islam (Faraidh) Lengkap & Terperinci',
    description:
      "Hitung pembagian waris Islam sesuai Al-Qur'an, Sunnah, dan ijma': 23 jenis ahli waris, hijab, 'aul, radd, Umariyatain, Musytarakah, Akdariyah, kakek bersama saudara. Lengkap dengan dalil dan langkah hitung.",
    ogTitle: 'WHARIS — Kalkulator Waris Islam sesuai Syariat',
    ogDescription: 'Hitung pembagian waris Islam sesuai Al-Qur\'an, Sunnah, dan ijma\', lengkap dengan dalil dan langkah hitung.',
    twitterDescription: 'Hitung pembagian waris (faraidh) otomatis sesuai Al-Quran & Hadits shahih.',
  },
  panduan: {
    path: '/panduan',
    title: 'Panduan Waris Islam — Ashabul Furudh, Asabah & Hijab | WHARIS',
    description:
      'Panduan lengkap pembagian waris menurut syariat Islam: ashabul furudh, asabah, hijab, aul & radd, serta dzawil arham beserta dalilnya.',
  },
  riwayat: {
    path: '/riwayat',
    title: 'Riwayat Perhitungan Waris — WHARIS',
    description: 'Daftar riwayat perhitungan pembagian waris yang tersimpan di perangkat Anda.',
  },
  pengaturan: {
    path: '/pengaturan',
    title: 'Pengaturan — WHARIS',
    description: 'Atur mode gelap, install aplikasi WHARIS ke perangkat, dan kelola data riwayat perhitungan waris.',
  },
  notfound: {
    path: '/404',
    title: 'Halaman tidak ditemukan — WHARIS',
    description: 'Halaman tidak ditemukan.',
    noindex: true,
  },
};

export const WEB_APP_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'WHARIS',
  description: 'Kalkulator dan panduan pembagian waris sesuai syariat Islam berdasarkan Al-Quran dan Hadits shahih.',
  url: `${ORIGIN}/`,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  inLanguage: 'id-ID',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' },
  publisher: { '@type': 'Organization', name: 'Alfin Digital', email: 'gmail@alfindigital.com' },
};
