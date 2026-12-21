# WHARIS — Kalkulator Waris Islam

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://react.dev)

Kalkulator waris (faraidh) Islam sesuai syariat — hitung pembagian harta warisan berdasarkan Al-Quran dan fiqih Islam. Gratis, tanpa login, data tersimpan lokal.

**Live:** https://wharis.web.id

---

## Fitur

- ⚖️ **Mesin faraidh pecahan eksak** — asal masalah, 'aul, radd, dan tashih; rupiah dibagi dengan pembulatan sisa terbesar sehingga totalnya pas
- 👨‍👩‍👧 **23 jenis ahli waris** — pasangan, anak, cucu, ayah, ibu, kakek, nenek (dari ibu/ayah), saudara kandung/seayah/seibu, keponakan, paman, sepupu
- 📚 **Kasus khusus** — Umariyatain, Musytarakah, Akdariyah, kakek bersama saudara (muqasamah & mu'addah ala Zaid bin Tsabit), takmilatu ats-tsulutsain, ashabah ma'al ghair
- 🧭 **Pilihan pendapat** — kakek vs saudara (jumhur/Hanafi), Musytarakah (Syafi'i-Maliki/Hanafi-Hanbali), radd ke pasangan
- 🧾 **Urutan potongan** — biaya jenazah → hutang → wasiat (maks. 1/3, otomatis dibatasi) + opsi harta bersama (KHI Pasal 96)
- 📖 **Dalil & langkah hitung** di setiap hasil, plus panduan termasuk perbedaan dengan KHI
- ✅ **Kasus uji** dari contoh baku kitab faraidh (`npm test`); jumlahnya tampil otomatis di aplikasi
- 🔗 **Dalil bisa diklik**: nomor hadits ke sunnah.com, ayat ke quran.com
- 🖨️ **Export** PDF/JPG/teks · 📱 mobile first · 🔒 tanpa server: hitungan di browser, data tetap di perangkat

---

## Quick Start

```bash
git clone https://github.com/alfindigital/wharis.git
cd wharis
npm install
npm run dev
npm run build   # astro build + scripts/check-build.mjs
```

Deploy (akun Cloudflare utama): `npm test && npm run build && npx wrangler@4 pages deploy dist --project-name wharis-web-id --branch main --commit-dirty=true`.

---

## Stack

- Astro (output statis) + React 18 island + TypeScript. Tiap halaman (`/`, `/panduan`, `/riwayat`, `/pengaturan`) di-render jadi HTML saat build, lalu kalkulator React hidup di browser (`client:load`). Halaman Astro di `src/pages/*.astro`, komponen React di `src/views/`.
- Tailwind CSS + shadcn/ui

---

## Lisensi

[MIT](LICENSE)
