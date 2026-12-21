# Verifikasi migrasi Astro wharis.web.id (21 Des 2026)

Commit f1fbe08 (subagent, branch astro: Astro statis + kalkulator React sebagai island `client:load`), 37c4cee (.astro/ di-ignore, README), 2d03aa9 (/pengaturan `client:only` + remount). Deploy produksi 35b65052 (`npm test && npm run build && wrangler pages deploy dist --project-name wharis-web-id --branch main`). Kode hitung faraidh tidak berubah; `npm test` 48/48, `scripts/check-build.mjs` OK.

| Kata HTML mentah (UA GPTBot) | Sebelum (deploy aeabf80a) | Sesudah |
|---|---|---|
| `/` | 0 | 115 |
| `/panduan` | 0 | 1.327 (+ JSON-LD FAQPage) |
| `/riwayat` | 0 | 21 |
| `/pengaturan` | 0 | client-only (halaman setelan) |

Kalkulator: 3 skenario (suami+1 anak L+1 anak P; istri+ibu+ayah; 2 anak P+saudara L kandung), harta Rp1 M, 375 dan 1280 px: teks hasil identik antara deploy lama aeabf80a dan produksi baru (ALL SAME true).

Temuan saat verifikasi: /pengaturan versi SSR kena React hydration error #418/#423 pada 6 dari 16 muat (halaman lain 0). Diperbaiki dengan `client:only="react"` (halaman tanpa nilai SEO) + remount setelah hidrasi agar jumlah riwayat langsung benar. Sesudah: 0 error dari 16 muat produksi, "1 perhitungan tersimpan" tampil benar.

Produksi: `/`, `/panduan`, `/riwayat`, `/pengaturan`, sitemap, llms.txt, robots.txt 200; URL tak dikenal 404 asli (sebelumnya SPA mengembalikan index.html). 0 overflow, 0 error konsol 375/1280 px.
