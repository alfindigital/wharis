// Ubah rujukan dalil di teks menjadi tautan ke sumber yang bisa dicek pengguna.
// Nomor hadits mengikuti penomoran sunnah.com (diverifikasi 2 Nov 2026).

const BOOK: Record<string, string> = {
  'Al-Bukhari': 'bukhari',
  Muslim: 'muslim',
  'Abu Dawud': 'abudawud',
  'At-Tirmidzi': 'tirmidhi',
  'Ibnu Majah': 'ibnmajah',
};

// Sahih Muslim di sunnah.com memakai sub-nomor untuk hadits yang punya beberapa jalur.
const MUSLIM_SUB: Record<string, string> = { '1615': '1615a', '1628': '1628a' };

const SURAH: Record<string, number> = { 'An-Nisa': 4, 'Al-Ahzab': 33 };

const PATTERN = /((?:Al-Bukhari|Muslim|Abu Dawud|At-Tirmidzi|Ibnu Majah) no\. \d+)|(QS\. (?:An-Nisa|Al-Ahzab): \d+(?:[–-]\d+)?)/g;

export function citationUrl(ref: string): string | null {
  const h = ref.match(/^(Al-Bukhari|Muslim|Abu Dawud|At-Tirmidzi|Ibnu Majah) no\. (\d+)$/);
  if (h) {
    const no = h[1] === 'Muslim' ? MUSLIM_SUB[h[2]] ?? h[2] : h[2];
    return `https://sunnah.com/${BOOK[h[1]]}:${no}`;
  }
  const q = ref.match(/^QS\. (An-Nisa|Al-Ahzab): (\d+)(?:[–-](\d+))?$/);
  if (q) return `https://quran.com/${SURAH[q[1]]}/${q[2]}${q[3] ? `-${q[3]}` : ''}`;
  return null;
}

export function Cited({ text }: { text: string }) {
  const parts: (string | JSX.Element)[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const ref = m[0];
    const url = citationUrl(ref);
    if (m.index! > last) parts.push(text.slice(last, m.index));
    parts.push(
      url ? (
        <a key={m.index} href={url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted underline-offset-2 hover:text-primary">
          {ref}
        </a>
      ) : ref,
    );
    last = m.index! + ref.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
