// Pemeriksaan pasca-build: HTML mentah (tanpa JavaScript) harus memuat konten untuk bot.
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
const fails = [];
const must = (ok, msg) => { if (!ok) fails.push(msg); };

const home = read('index.html');
must(/<h1[^>]*>[\s\S]*WHARIS — Kalkulator Waris Islam \(Faraidh\)[\s\S]*<\/h1>/.test(home), 'index.html: h1 utama tidak ada');
must(home.includes('Harta Peninggalan') && home.includes('Ahli Waris yang Masih Hidup'), 'index.html: bagian kalkulator tidak ada');
must(/<link rel="canonical" href="https:\/\/wharis\.web\.id\/"/.test(home), 'index.html: canonical');
must(home.includes('"@type":"WebApplication"'), 'index.html: JSON-LD WebApplication');
must(text(home).split(/\s+/).filter(Boolean).length > 100, 'index.html: kurang dari 100 kata');

const pan = read('panduan.html');
must(/<h1[^>]*>[\s\S]*Panduan Waris Islam[\s\S]*<\/h1>/.test(pan), 'panduan.html: h1 tidak ada');
must(pan.includes('Ashabul Furudh') && pan.includes('Ahli waris pengganti') && pan.includes('QS. An-Nisa'), 'panduan.html: teks panduan/FAQ tidak ada');
must(pan.includes('"@type":"FAQPage"'), 'panduan.html: JSON-LD FAQPage');
must(text(pan).split(/\s+/).filter(Boolean).length > 500, 'panduan.html: kurang dari 500 kata');

for (const f of ['riwayat.html', 'pengaturan.html', '404.html', 'sitemap.xml', 'robots.txt', 'llms.txt']) {
  must(fs.existsSync(new URL(`../dist/${f}`, import.meta.url)), `${f} tidak ada`);
}
// Font wajib dari situs sendiri.
const css = fs.readdirSync(new URL('../dist/_astro', import.meta.url)).filter((f) => f.endsWith('.css')).map((f) => `_astro/${f}`);
for (const f of ['index.html', 'panduan.html', 'riwayat.html', 'pengaturan.html', '404.html', ...css]) {
  const t = read(f);
  must(!/fonts\.(googleapis|gstatic)\.com/.test(t), `${f}: masih memuat Google Fonts`);
  for (const [, font] of t.matchAll(/\/(fonts\/[\w-]+\.woff2)/g)) must(fs.existsSync(new URL(`../dist/${font}`, import.meta.url)), `${f}: ${font} tidak ada`);
}
if (fails.length) { console.error('CHECK-BUILD GAGAL:\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('check-build OK');
