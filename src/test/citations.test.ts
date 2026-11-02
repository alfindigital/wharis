import { describe, expect, it } from 'vitest';
import { citationUrl } from '@/lib/citations';
import { DALIL } from '@/lib/inheritance';

// Nomor yang sudah dicek manual di sunnah.com (2 Nov 2026) beserta isinya.
const VERIFIED = new Set([
  'bukhari:6732', // ilhaqul fara'idh, sisanya untuk laki-laki terdekat
  'bukhari:6736', // Ibnu Mas'ud: anak pr 1/2, cucu pr 1/6, sisa saudari
  'bukhari:6764', // muslim tidak mewarisi kafir
  'bukhari:2742', // Sa'd: wasiat 1/3
  'muslim:1614',
  'muslim:1615a',
  'muslim:1628a',
  'abudawud:2870', // tidak ada wasiat untuk ahli waris
  'abudawud:2894', // nenek 1/6
  'tirmidhi:2100', // nenek 1/6
  'tirmidhi:2109', // pembunuh tidak mewarisi
  'tirmidhi:2120', // tidak ada wasiat untuk ahli waris
  'ibnmajah:2645', // pembunuh tidak mewarisi
]);

const HADITH = /(?:Al-Bukhari|Muslim|Abu Dawud|At-Tirmidzi|Ibnu Majah) no\. \d+/g;

const SOURCES = import.meta.glob(['/src/lib/inheritance.ts', '/src/pages/Panduan.tsx'], {
  query: '?raw', import: 'default', eager: true,
}) as Record<string, string>;

function allSources() {
  expect(Object.keys(SOURCES).length).toBe(2);
  return Object.values(SOURCES).join('\n') + Object.values(DALIL).join('\n');
}

describe('rujukan dalil', () => {
  it('setiap nomor hadits di kode sudah terverifikasi dan punya tautan', () => {
    const refs = [...new Set(allSources().match(HADITH) ?? [])];
    expect(refs.length).toBeGreaterThan(5);
    for (const ref of refs) {
      const url = citationUrl(ref);
      expect(url, ref).not.toBeNull();
      expect(VERIFIED.has(url!.replace('https://sunnah.com/', '')), `${ref} → ${url} belum diverifikasi`).toBe(true);
    }
  });

  it('ayat ke quran.com', () => {
    expect(citationUrl('QS. An-Nisa: 11')).toBe('https://quran.com/4/11');
    expect(citationUrl('QS. Al-Ahzab: 4–5')).toBe('https://quran.com/33/4-5');
  });
});
