# WHARIS: Kalkulator Waris Islam (Faraidh)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Alat hitung pembagian harta warisan menurut faraidh, untuk keluarga yang ingin gambaran awal sebelum bertanya ke ustadz atau ahli waris. Gratis, tanpa login, hitungan jalan di browser.

**Coba langsung: https://wharis.web.id**

> Hasil WHARIS adalah alat bantu hitung, bukan fatwa dan bukan penetapan pengadilan. Untuk keputusan resmi atau sengketa, konsultasikan dengan ustadz/ahli faraidh dan Pengadilan Agama.

## Yang bisa dilakukan

- Hitung bagian 23 jenis ahli waris (pasangan, anak, cucu, orang tua, kakek, nenek, saudara, keponakan, paman, sepupu) dengan pecahan eksak: asal masalah, 'aul, radd, dan tashih.
- Rupiah dibagi dengan pembulatan sisa terbesar, jadi totalnya pas dengan harta yang diisi.
- Kasus khusus: Umariyatain, Musytarakah, Akdariyah, kakek bersama saudara, 'ashabah ma'al ghair.
- Pilihan pendapat untuk hal yang diperselisihkan ulama (kakek vs saudara, Musytarakah, radd ke pasangan).
- Urutan potongan: biaya jenazah, hutang, wasiat (dibatasi maksimal 1/3), plus opsi harta bersama (KHI Pasal 96).
- Dalil dan langkah hitung tampil di setiap hasil; dalil bisa diklik ke sunnah.com dan quran.com.
- Simpan riwayat hitungan, ekspor ke PDF, JPG, atau teks.
- Data yang kamu isi tersimpan di perangkat (localStorage), tidak dikirim ke server aplikasi.

## Jalankan di komputer sendiri

```bash
git clone https://github.com/alfindigital/wharis.git
cd wharis
npm install
npm run dev
```

Perintah lain: `npm test` (kasus uji dari contoh kitab faraidh), `npm run lint`, `npm run build`.

## Teknologi

Astro (output statis) + React 18 + TypeScript, Tailwind CSS dan shadcn/ui. Halaman `/`, `/panduan`, `/riwayat`, `/pengaturan` dibuat jadi HTML saat build, kalkulatornya hidup di browser. Hosting: Cloudflare.

## Lisensi

[MIT](LICENSE)
