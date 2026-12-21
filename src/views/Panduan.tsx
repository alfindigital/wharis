import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import PageShell from '@/components/PageShell';
import SEO from '@/components/SEO';
import { Cited } from '@/lib/citations';


export const guides = [
  {
    id: 'dasar',
    title: 'Dasar Aturan Waris',
    desc: 'Prinsip dan urutan pembagian harta peninggalan.',
    content: [
      { heir: 'Sumber Hukum', share: 'Al-Quran (QS. An-Nisa: 11, 12, 176), Hadits shahih, dan Ijma\' ulama', dalil: 'QS. An-Nisa: 11–12, 176' },
      { heir: 'Urutan Pembagian', share: '1) Biaya pengurusan jenazah  2) Pelunasan hutang  3) Pelaksanaan wasiat (maks. 1/3)  4) Sisa baru dibagi ke ahli waris', dalil: 'QS. An-Nisa: 11 — "sesudah (dipenuhi) wasiat... dan sesudah dibayar hutangnya"' },
      { heir: 'Kategori Ahli Waris', share: 'Ashabul Furudh (bagian tetap), Asabah (sisa), Dzawil Arham (kerabat jauh)', dalil: 'Ijma\' ulama berdasarkan QS. An-Nisa: 11–12' },
    ],
  },
  {
    id: 'furudh',
    title: 'Ashabul Furudh',
    desc: 'Ahli waris yang bagiannya sudah ditentukan dalam Al-Quran.',
    content: [
      { heir: 'Suami', share: '1/2 (tanpa anak/cucu) atau 1/4 (ada anak/cucu)', dalil: 'QS. An-Nisa: 12' },
      { heir: 'Istri', share: '1/4 (tanpa anak/cucu) atau 1/8 (ada anak/cucu); 2–4 istri berbagi rata', dalil: 'QS. An-Nisa: 12' },
      { heir: 'Anak Perempuan', share: '1/2 (tunggal) atau 2/3 (dua atau lebih), bila tidak ada anak laki-laki', dalil: 'QS. An-Nisa: 11' },
      { heir: 'Cucu Perempuan (dari anak laki-laki)', share: '1/2 atau 2/3 bila tidak ada anak; 1/6 pelengkap 2/3 bila ada satu anak perempuan', dalil: 'HR. Al-Bukhari no. 6736' },
      { heir: 'Ayah', share: '1/6 bila ada anak/cucu; 1/6 + sisa bila keturunannya hanya perempuan', dalil: 'QS. An-Nisa: 11' },
      { heir: 'Ibu', share: '1/6 bila ada anak/cucu atau dua saudara atau lebih; selain itu 1/3', dalil: 'QS. An-Nisa: 11' },
      { heir: 'Kakek', share: 'Seperti ayah bila ayah sudah tiada (lihat juga "Kakek bersama saudara")', dalil: 'Ijma\' ulama' },
      { heir: 'Nenek (dari ibu / dari ayah)', share: '1/6; bila keduanya ada, berbagi 1/6', dalil: 'HR. Abu Dawud no. 2894, At-Tirmidzi no. 2100' },
      { heir: 'Saudara Seibu', share: '1/6 (seorang) atau 1/3 dibagi rata laki-laki dan perempuan (dua atau lebih)', dalil: 'QS. An-Nisa: 12' },
      { heir: 'Saudara Perempuan Kandung', share: '1/2 (tunggal) atau 2/3 (dua atau lebih)', dalil: 'QS. An-Nisa: 176' },
      { heir: 'Saudara Perempuan Seayah', share: '1/2 atau 2/3 bila tidak ada saudari kandung; 1/6 pelengkap 2/3 bila ada satu saudari kandung', dalil: 'QS. An-Nisa: 176' },
    ],
  },
  {
    id: 'asabah',
    title: 'Ashabah',
    desc: 'Ahli waris yang mengambil sisa harta setelah ashabul furudh.',
    content: [
      { heir: 'Urutan ashabah binafsih', share: 'Anak laki-laki → cucu laki-laki → ayah → kakek → saudara laki-laki kandung → saudara laki-laki seayah → keponakan (anak saudara kandung) → keponakan (anak saudara seayah) → paman kandung → paman seayah → sepupu (anak paman kandung) → sepupu (anak paman seayah). Yang lebih dekat menghalangi yang lebih jauh.', dalil: 'HR. Al-Bukhari no. 6732, Muslim no. 1615: "sisanya untuk laki-laki yang paling dekat"' },
      { heir: 'Ashabah bil ghair', share: 'Anak, cucu, saudari kandung, dan saudari seayah perempuan menjadi ashabah bersama saudara laki-lakinya; laki-laki 2 bagian, perempuan 1 bagian.', dalil: 'QS. An-Nisa: 11 dan 176' },
      { heir: "Ashabah ma'al ghair", share: 'Saudari kandung/seayah menjadi ashabah (mengambil sisa) bila ada anak/cucu perempuan dan tidak ada saudara laki-lakinya.', dalil: 'HR. Al-Bukhari no. 6736' },
    ],
  },
  {
    id: 'wasiat-hutang',
    title: 'Wasiat & Hutang',
    desc: 'Kewajiban yang harus diselesaikan sebelum harta dibagi.',
    content: [
      { heir: 'Hutang', share: 'Wajib dilunasi lebih dulu dari seluruh harta peninggalan, tanpa batas jumlah', dalil: 'QS. An-Nisa: 11 — "sesudah dibayar hutangnya"' },
      { heir: 'Wasiat', share: 'Maksimal 1/3 dari sisa setelah hutang. Tidak boleh untuk ahli waris yang sudah dapat bagian', dalil: 'HR. Al-Bukhari no. 2742, Muslim no. 1628 (Sa\'ad bin Abi Waqqash)' },
      { heir: 'Catatan', share: 'Jika wasiat > 1/3 → kelebihan butuh persetujuan seluruh ahli waris. Wasiat untuk ahli waris → batal kecuali disetujui semua', dalil: 'HR. Abu Dawud no. 2870, At-Tirmidzi no. 2120' },
      { heir: 'Harta bersama (gono-gini)', share: 'Harta yang diperoleh selama pernikahan dibagi dua lebih dulu: separuh milik pasangan yang masih hidup, separuh lagi masuk harta peninggalan.', dalil: 'Kompilasi Hukum Islam Pasal 96 ayat (1)' },
    ],
  },
  {
    id: 'syarat',
    title: 'Syarat & Penghalang Waris',
    desc: 'Pastikan ini terpenuhi sebelum memakai hasil hitungan.',
    content: [
      { heir: 'Pewaris benar-benar wafat', share: 'Termasuk wafat secara hukum (misalnya dinyatakan meninggal oleh pengadilan).', dalil: 'Ijma\' ulama' },
      { heir: 'Ahli waris hidup saat pewaris wafat', share: 'Kerabat yang wafat lebih dulu tidak mewarisi. Bila ahli waris wafat setelah pewaris sebelum harta dibagi, bagiannya diwariskan lagi (munasakhat).', dalil: 'Ijma\' ulama' },
      { heir: 'Beda agama', share: 'Muslim tidak mewarisi kafir dan kafir tidak mewarisi muslim.', dalil: 'HR. Al-Bukhari no. 6764, Muslim no. 1614' },
      { heir: 'Pembunuhan', share: 'Ahli waris yang membunuh pewaris tidak mendapat warisan.', dalil: 'HR. At-Tirmidzi no. 2109, Ibnu Majah no. 2645' },
      { heir: 'Anak angkat & anak tiri', share: 'Bukan ahli waris. Dalam KHI, anak angkat bisa menerima wasiat wajibah maks. 1/3.', dalil: 'QS. Al-Ahzab: 4–5; KHI Pasal 209' },
    ],
  },
  {
    id: 'hijab',
    title: 'Hijab (Penghalang)',
    desc: 'Ahli waris yang terhalang oleh ahli waris lain.',
    content: [
      { heir: 'Tidak pernah terhalang', share: 'Suami/istri, anak laki-laki, anak perempuan, ayah, dan ibu selalu mendapat bagian (paling sedikit berkurang).', dalil: 'Ijma\' ulama' },
      { heir: 'Kakek', share: 'Terhalang oleh ayah', dalil: 'Ijma\' ulama' },
      { heir: 'Nenek dari ibu', share: 'Terhalang oleh ibu', dalil: 'Ijma\' ulama' },
      { heir: 'Nenek dari ayah', share: 'Terhalang oleh ibu dan oleh ayah (jumhur)', dalil: 'Pendapat Hanafi, Maliki, Syafi\'i' },
      { heir: 'Cucu dari anak laki-laki', share: 'Terhalang oleh anak laki-laki. Cucu perempuan juga terhalang oleh dua anak perempuan, kecuali ada cucu laki-laki yang menariknya.', dalil: 'HR. Al-Bukhari no. 6732 dan Al-Bukhari no. 6736' },
      { heir: 'Saudara seibu', share: 'Terhalang oleh anak/cucu (laki-laki maupun perempuan), ayah, atau kakek', dalil: 'QS. An-Nisa: 12 (kalalah)' },
      { heir: 'Saudara kandung', share: 'Terhalang oleh anak laki-laki, cucu laki-laki, atau ayah. Tidak terhalang oleh anak perempuan.', dalil: 'QS. An-Nisa: 176; ijma\'' },
      { heir: 'Saudara seayah', share: 'Terhalang seperti saudara kandung, ditambah oleh saudara laki-laki kandung dan saudari kandung yang menjadi ashabah ma\'al ghair. Saudari seayah juga terhalang oleh dua saudari kandung kecuali ada saudara laki-laki seayah.', dalil: 'Ijma\' ulama' },
      { heir: 'Keponakan, paman, sepupu', share: 'Terhalang oleh ahli waris laki-laki yang lebih dekat, termasuk kakek.', dalil: 'HR. Al-Bukhari no. 6732' },
    ],
  },
  {
    id: 'kasus-khusus',
    title: 'Kasus Khusus & Pendapat Madzhab',
    desc: 'Pendapat fiqih yang dipakai aplikasi ini untuk kasus-kasus tertentu.',
    content: [
      { heir: 'Umariyatain (Gharrawain)', share: 'Ahli waris hanya suami/istri, ibu, dan ayah: ibu mendapat 1/3 dari SISA setelah bagian suami/istri. Suami 1/2, ibu 1/6, ayah 1/3; atau istri 1/4, ibu 1/4, ayah 1/2.', dalil: 'Ijtihad Umar bin Al-Khaththab, diikuti jumhur sahabat dan empat mazhab' },
      { heir: 'Musytarakah (Himariyah)', share: 'Suami, ibu/nenek, dua saudara seibu atau lebih, dan saudara laki-laki kandung: harta habis untuk ashabul furudh. Bawaan aplikasi: saudara kandung ikut berbagi 1/3 bersama saudara seibu (bisa diubah di "Pendapat Fiqih").', dalil: 'Keputusan Umar (Syafi\'i, Maliki); pendapat lain: Ali (Hanafi, Hanbali)' },
      { heir: 'Kakek bersama saudara', share: 'Bawaan aplikasi mengikuti Zaid bin Tsabit: kakek mengambil yang paling menguntungkan dari muqasamah (berbagi seperti saudara laki-laki), 1/3 sisa, atau 1/6 harta. Saudara seayah ikut dihitung lalu bagiannya diambil saudara kandung (mu\'addah). Pendapat Abu Hanifah (kakek menghalangi saudara) bisa dipilih.', dalil: 'Zaid bin Tsabit (Syafi\'i, Maliki, Hanbali); Abu Bakar & Ibnu Abbas (Hanafi)' },
      { heir: 'Akdariyah', share: 'Suami, ibu, kakek, dan satu saudari: suami 1/2, ibu 1/3, kakek 1/6, saudari 1/2 → \'aul ke 9, lalu bagian kakek dan saudari digabung dan dibagi 2:1. Hasil akhir dari 27: suami 9, ibu 6, kakek 8, saudari 4.', dalil: 'Zaid bin Tsabit' },
      { heir: 'Takmilatu ats-tsulutsain', share: 'Cucu perempuan bersama satu anak perempuan, dan saudari seayah bersama satu saudari kandung, mendapat 1/6 sebagai pelengkap 2/3.', dalil: 'HR. Al-Bukhari no. 6736' },
    ],
  },
  {
    id: 'khi',
    title: 'Perbedaan dengan KHI (Pengadilan Agama)',
    desc: 'Kompilasi Hukum Islam dipakai Pengadilan Agama di Indonesia.',
    content: [
      { heir: 'Ahli waris pengganti', share: 'KHI Pasal 185 membolehkan cucu menggantikan orang tuanya yang wafat lebih dulu (termasuk cucu dari anak perempuan), bagiannya tidak melebihi yang digantikan. Fiqih klasik tidak mengenal ini; aplikasi ini mengikuti fiqih klasik.', dalil: 'KHI Pasal 185' },
      { heir: 'Wasiat wajibah', share: 'Anak angkat dan orang tua angkat bisa mendapat wasiat wajibah maks. 1/3. Masukkan nilainya di kolom wasiat bila diperlukan.', dalil: 'KHI Pasal 209' },
      { heir: 'Radd kepada suami/istri', share: 'Praktik peradilan di Indonesia umumnya mengembalikan sisa kepada pasangan bila tidak ada ahli waris lain. Ini sudah jadi bawaan aplikasi.', dalil: 'KHI Pasal 193' },
      { heir: 'Untuk penetapan resmi', share: 'Bila ada sengketa atau butuh surat penetapan ahli waris, ajukan ke Pengadilan Agama setempat.', dalil: 'UU No. 3 Tahun 2006 tentang Peradilan Agama' },
    ],
  },
  {
    id: 'aul-radd',
    title: 'Aul & Radd',
    desc: 'Penyesuaian jika total bagian melebihi atau kurang dari harta.',
    content: [
      { heir: "'Aul", share: "Jumlah bagian melebihi harta → asal masalah dinaikkan sehingga semua bagian berkurang sebanding. Contoh: suami 1/2 + dua saudari kandung 2/3 + ibu 1/6 = 8/6 → asal masalah 6 naik menjadi 8.", dalil: "Ijtihad Umar bin Al-Khaththab, disepakati sahabat (kecuali Ibnu Abbas)" },
      { heir: 'Radd', share: 'Tidak ada ashabah dan masih ada sisa → sisa dikembalikan ke ashabul furudh sebanding bagiannya, kecuali suami/istri.', dalil: "Pendapat Ali, Ibnu Mas'ud, Hanafi, Hanbali, dan muta'akhkhirin Syafi'iyah" },
      { heir: 'Tashih', share: 'Bila bagian satu kelompok tidak habis dibagi jumlah orangnya, asal masalah dikalikan supaya tiap orang mendapat angka bulat. Aplikasi menampilkan asal masalah akhir ini.', dalil: 'Kaidah hisab faraidh' },
    ],
  },
  {
    id: 'dzawil-arham',
    title: 'Dzawil Arham',
    desc: 'Kerabat yang tidak termasuk ashabul furudh maupun asabah.',
    content: [
      { heir: 'Cucu dari Anak Perempuan', share: 'Dzawil arham — mewarisi jika tidak ada ahli waris lain', dalil: 'Pendapat Abu Hanifah, Ahmad bin Hanbal (bukan ashabul furudh/asabah)' },
      { heir: 'Anak Saudara Perempuan', share: 'Dzawil arham', dalil: 'Pendapat Hanafiyyah dan Hanabilah' },
      { heir: 'Paman dari Ibu', share: 'Dzawil arham', dalil: 'Pendapat Hanafiyyah dan Hanabilah' },
      { heir: 'Bibi', share: 'Dzawil arham', dalil: 'Pendapat Hanafiyyah dan Hanabilah' },
    ],
  },
];

export const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: guides.flatMap(g =>
    g.content.map(item => ({
      '@type': 'Question',
      name: `${g.title}: ${item.heir}`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${item.share}. Dalil: ${item.dalil}`,
      },
    }))
  ),
};

export default function Panduan() {
  return (
    <PageShell title="WHARIS" headingSr="Panduan Waris Islam — WHARIS">
      <SEO
        title="Panduan Waris Islam — Ashabul Furudh, Asabah & Hijab | WHARIS"
        description="Panduan lengkap pembagian waris menurut syariat Islam: ashabul furudh, asabah, hijab, aul & radd, serta dzawil arham beserta dalilnya."
        path="/panduan"
        jsonLd={faqJsonLd}
      />
      <Accordion type="single" collapsible defaultValue="dasar" className="space-y-2">
        {guides.map(g => (
          <AccordionItem key={g.id} value={g.id} className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline py-3">
              <div className="text-left">
                <h2 className="font-brand text-base font-semibold text-foreground">{g.title}</h2>
                <p className="text-xs font-normal text-muted-foreground mt-0.5">{g.desc}</p>
              </div>
            </AccordionTrigger>
            <AccordionContent forceMount>
              <div className="space-y-3 pt-1">
                {g.content.map((item, i) => (
                  <div key={i} className="bg-muted/50 rounded-lg p-3">
                    <p className="text-sm font-medium">{item.heir}</p>
                    <p className="text-xs text-muted-foreground">{item.share}</p>
                    <p className="text-[11px] text-muted-foreground mt-1 italic"><Cited text={item.dalil} /></p>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </PageShell>
  );
}
