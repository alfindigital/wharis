# Cara menguji WHARIS

## Kalkulator

Jalankan `npm test -- --maxWorkers=1` dari akar proyek sesudah memasang dependensi.
Periksa kasus istri, satu anak laki-laki, dan satu anak perempuan dalam `src/test/faraid.test.ts`.
Mesin harus menghasilkan pecahan 1/8, 7/12, dan 7/24 secara berurutan. Jumlahnya satu.

## Situs

1. Buka [kalkulator](https://wharis.web.id/) tanpa memasukkan data keluarga asli.
2. Buka [panduan](https://wharis.web.id/panduan) dan periksa bagian pertanyaan umum.
3. Setelah merakit situs, jalankan `node scripts/check-build.mjs`. Hasil akhirnya harus `check-build OK`.
4. Jika tampilan berbeda, bandingkan modul `AppRoot` yang dimuat situs dengan hasil di `dist/_astro/`.
