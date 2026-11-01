// Kasus uji diambil dari contoh baku kitab faraidh (jawaban yang disepakati
// atau jawaban mazhab yang dipilih). Setiap angka adalah bagian KELOMPOK dari
// harta bersih.
import { describe, expect, it } from 'vitest';
import {
  computeShares, calculateInheritance, DEFAULT_OPINIONS, HeirType, Opinions,
} from '@/lib/inheritance';
import { show, sum, ONE, cmp } from '@/lib/fraction';

type H = Partial<Record<HeirType, number>>;

function shares(heirs: H, opinions: Opinions = DEFAULT_OPINIONS) {
  const r = computeShares(heirs, opinions);
  expect(r.errors).toEqual([]);
  const out: Record<string, string> = {};
  r.rows.forEach(row => (out[row.type] = show(row.share)));
  // total selalu 1 (termasuk baitul mal)
  const total = sum([...r.rows.map(x => x.share), r.baitulMal]);
  expect(cmp(total, ONE)).toBe(0);
  return { out, r };
}

describe('dasar ashabul furudh dan ashabah', () => {
  it('istri + anak laki + anak perempuan', () => {
    const { out, r } = shares({ istri: 1, anak_laki: 1, anak_perempuan: 1 });
    expect(out).toEqual({ istri: '1/8', anak_laki: '7/12', anak_perempuan: '7/24' });
    expect(r.asalMasalah).toBe(8);
    expect(r.asalAkhir).toBe(24);
  });

  it('suami + 2 anak laki + 1 anak perempuan', () => {
    const { out } = shares({ suami: 1, anak_laki: 2, anak_perempuan: 1 });
    // sisa 3/4 dibagi 5 bagian (2 anak laki × 2 + 1 anak perempuan × 1)
    expect(out).toEqual({ suami: '1/4', anak_laki: '3/5', anak_perempuan: '3/20' });
  });

  it('1 anak perempuan + ayah: ayah 1/6 + sisa (bukan radd)', () => {
    const { out, r } = shares({ anak_perempuan: 1, ayah: 1 });
    expect(out).toEqual({ anak_perempuan: '1/2', ayah: '1/2' });
    expect(r.isRadd).toBe(false);
    expect(r.rows.find(x => x.type === 'ayah')!.status).toBe('fardh_ashabah');
  });

  it('ibu + ayah saja: ibu 1/3, ayah sisa', () => {
    expect(shares({ ibu: 1, ayah: 1 }).out).toEqual({ ayah: '2/3', ibu: '1/3' });
  });

  it('ibu turun ke 1/6 karena 2 saudara walau saudara terhalang ayah', () => {
    const { out } = shares({ ibu: 1, ayah: 1, saudara_seibu: 2 });
    expect(out).toEqual({ ayah: '5/6', ibu: '1/6', saudara_seibu: '0' });
  });

  it('4 istri berbagi 1/4, paman kandung mengambil sisa', () => {
    const { out, r } = shares({ istri: 4, paman_kandung: 1 });
    expect(out).toEqual({ istri: '1/4', paman_kandung: '3/4' });
    expect(show(r.rows[0].perPerson)).toBe('1/16');
  });
});

describe("'aul", () => {
  it('suami + 2 saudari kandung + ibu: aul 6 → 8', () => {
    const { out, r } = shares({ suami: 1, saudari_kandung: 2, ibu: 1 });
    expect(out).toEqual({ suami: '3/8', ibu: '1/8', saudari_kandung: '1/2' });
    expect(r.isAul).toBe(true);
    expect(r.asalMasalah).toBe(6);
    expect(r.aulTo).toBe(8);
  });

  it('Mimbariyah: istri + 2 anak perempuan + ayah + ibu → aul 24 → 27', () => {
    const { out, r } = shares({ istri: 1, anak_perempuan: 2, ayah: 1, ibu: 1 });
    expect(out).toEqual({ istri: '1/9', anak_perempuan: '16/27', ayah: '4/27', ibu: '4/27' });
    expect(r.aulTo).toBe(27);
  });

  it('suami + 1 saudari kandung + 1 saudari seayah + ibu: aul 6 → 8', () => {
    const { out } = shares({ suami: 1, saudari_kandung: 1, saudari_seayah: 1, ibu: 1 });
    expect(out).toEqual({ suami: '3/8', ibu: '1/8', saudari_kandung: '3/8', saudari_seayah: '1/8' });
  });
});

describe('radd', () => {
  it('ibu + 1 anak perempuan', () => {
    const { out, r } = shares({ ibu: 1, anak_perempuan: 1 });
    expect(out).toEqual({ anak_perempuan: '3/4', ibu: '1/4' });
    expect(r.isRadd).toBe(true);
  });

  it('istri + ibu + 1 anak perempuan: istri tidak ikut radd', () => {
    const { out } = shares({ istri: 1, ibu: 1, anak_perempuan: 1 });
    expect(out).toEqual({ istri: '1/8', anak_perempuan: '21/32', ibu: '7/32' });
  });

  it('hanya suami: sisa dikembalikan ke suami (bawaan)', () => {
    expect(shares({ suami: 1 }).out).toEqual({ suami: '1' });
  });

  it('hanya istri, opsi baitul mal', () => {
    const { out, r } = shares({ istri: 1 }, { ...DEFAULT_OPINIONS, raddPasangan: 'tidak' });
    expect(out).toEqual({ istri: '1/4' });
    expect(show(r.baitulMal)).toBe('3/4');
  });
});

describe('Umariyatain', () => {
  it('suami + ibu + ayah', () => {
    const { out, r } = shares({ suami: 1, ibu: 1, ayah: 1 });
    expect(out).toEqual({ suami: '1/2', ayah: '1/3', ibu: '1/6' });
    expect(r.specialCase).toMatch(/Umariyatain/);
  });

  it('istri + ibu + ayah', () => {
    expect(shares({ istri: 1, ibu: 1, ayah: 1 }).out).toEqual({ istri: '1/4', ayah: '1/2', ibu: '1/4' });
  });

  it('suami + ibu + kakek: bukan Umariyatain, ibu 1/3 penuh', () => {
    expect(shares({ suami: 1, ibu: 1, kakek: 1 }).out).toEqual({ suami: '1/2', ibu: '1/3', kakek: '1/6' });
  });
});

describe('cucu dan saudari', () => {
  it('1 anak perempuan + 1 cucu perempuan + saudara laki kandung', () => {
    expect(shares({ anak_perempuan: 1, cucu_perempuan: 1, saudara_kandung: 1 }).out)
      .toEqual({ anak_perempuan: '1/2', cucu_perempuan: '1/6', saudara_kandung: '1/3' });
  });

  it('2 anak perempuan + cucu perempuan: cucu terhalang, radd ke anak', () => {
    const { out, r } = shares({ anak_perempuan: 2, cucu_perempuan: 1 });
    expect(out).toEqual({ anak_perempuan: '1', cucu_perempuan: '0' });
    expect(r.rows.find(x => x.type === 'cucu_perempuan')!.status).toBe('terhijab');
  });

  it('2 anak perempuan + cucu laki + cucu perempuan: cucu perempuan ditarik jadi ashabah', () => {
    expect(shares({ anak_perempuan: 2, cucu_laki: 1, cucu_perempuan: 1 }).out)
      .toEqual({ anak_perempuan: '2/3', cucu_laki: '2/9', cucu_perempuan: '1/9' });
  });

  it("anak perempuan + saudari kandung: 'ashabah ma'al ghair (HR. Bukhari 6736)", () => {
    expect(shares({ anak_perempuan: 1, cucu_perempuan: 1, saudari_kandung: 1 }).out)
      .toEqual({ anak_perempuan: '1/2', cucu_perempuan: '1/6', saudari_kandung: '1/3' });
  });

  it("saudari kandung ma'al ghair menghalangi saudara laki seayah", () => {
    const { out } = shares({ anak_perempuan: 1, saudari_kandung: 1, saudara_seayah: 1 });
    expect(out).toEqual({ anak_perempuan: '1/2', saudari_kandung: '1/2', saudara_seayah: '0' });
  });

  it('2 saudari kandung + saudara laki seayah + saudari seayah', () => {
    expect(shares({ saudari_kandung: 2, saudara_seayah: 1, saudari_seayah: 1 }).out)
      .toEqual({ saudari_kandung: '2/3', saudara_seayah: '2/9', saudari_seayah: '1/9' });
  });

  it('2 saudari kandung + saudari seayah tanpa saudara laki seayah: terhalang', () => {
    const { out } = shares({ saudari_kandung: 2, saudari_seayah: 1, paman_kandung: 1 });
    expect(out).toEqual({ saudari_kandung: '2/3', saudari_seayah: '0', paman_kandung: '1/3' });
  });

  it('nenek dari ibu + nenek dari ayah berbagi 1/6', () => {
    const { out } = shares({ nenek_ibu: 1, nenek_ayah: 1, anak_laki: 1 });
    expect(out).toEqual({ anak_laki: '5/6', nenek_ibu: '1/12', nenek_ayah: '1/12' });
  });

  it('nenek dari ayah terhalang ayah, nenek dari ibu tidak', () => {
    const { out } = shares({ ayah: 1, nenek_ibu: 1, nenek_ayah: 1 });
    expect(out).toEqual({ ayah: '5/6', nenek_ibu: '1/6', nenek_ayah: '0' });
  });

  it('urutan ashabah: keponakan kandung menghalangi paman', () => {
    const { out } = shares({ istri: 1, keponakan_kandung: 2, paman_kandung: 1 });
    expect(out).toEqual({ istri: '1/4', keponakan_kandung: '3/4', paman_kandung: '0' });
  });

  it('saudara seibu laki dan perempuan berbagi 1/3 sama rata', () => {
    const { out } = shares({ ibu: 1, saudara_seibu: 1, saudari_seibu: 1, saudara_kandung: 1 });
    expect(out).toEqual({ ibu: '1/6', saudara_kandung: '1/2', saudara_seibu: '1/6', saudari_seibu: '1/6' });
  });
});

describe('Musytarakah', () => {
  const kasus: H = { suami: 1, ibu: 1, saudara_seibu: 2, saudara_kandung: 1 };

  it('pendapat Umar/Syafi\'i: saudara kandung ikut berbagi 1/3', () => {
    const { out, r } = shares(kasus);
    expect(out).toEqual({ suami: '1/2', ibu: '1/6', saudara_kandung: '1/9', saudara_seibu: '2/9' });
    expect(r.specialCase).toMatch(/Musytarakah/);
  });

  it('pendapat Hanafi/Hanbali: saudara kandung tidak mendapat apa-apa', () => {
    const { out } = shares(kasus, { ...DEFAULT_OPINIONS, musytarakah: 'tidak' });
    expect(out).toEqual({ suami: '1/2', ibu: '1/6', saudara_kandung: '0', saudara_seibu: '1/3' });
  });
});

describe('kakek bersama saudara (Zaid bin Tsabit)', () => {
  it('kakek + 1 saudara laki: muqasamah 1/2', () => {
    expect(shares({ kakek: 1, saudara_kandung: 1 }).out).toEqual({ kakek: '1/2', saudara_kandung: '1/2' });
  });

  it('kakek + 3 saudara laki: kakek 1/3 lebih baik dari muqasamah', () => {
    expect(shares({ kakek: 1, saudara_kandung: 3 }).out).toEqual({ kakek: '1/3', saudara_kandung: '2/3' });
  });

  it('kakek + 1 saudari kandung: muqasamah 2/3 : 1/3', () => {
    expect(shares({ kakek: 1, saudari_kandung: 1 }).out).toEqual({ kakek: '2/3', saudari_kandung: '1/3' });
  });

  it('suami + kakek + 2 saudara laki: semua 1/6', () => {
    expect(shares({ suami: 1, kakek: 1, saudara_kandung: 2 }).out)
      .toEqual({ suami: '1/2', kakek: '1/6', saudara_kandung: '1/3' });
  });

  it("mu'addah: kakek + saudara kandung + saudara seayah", () => {
    expect(shares({ kakek: 1, saudara_kandung: 1, saudara_seayah: 1 }).out)
      .toEqual({ kakek: '1/3', saudara_kandung: '2/3', saudara_seayah: '0' });
  });

  it('Zaidiyah: kakek + saudari kandung + saudara laki seayah → 4/10, 5/10, 1/10', () => {
    expect(shares({ kakek: 1, saudari_kandung: 1, saudara_seayah: 1 }).out)
      .toEqual({ kakek: '2/5', saudari_kandung: '1/2', saudara_seayah: '1/10' });
  });

  it('anak perempuan + kakek + saudari kandung', () => {
    expect(shares({ anak_perempuan: 1, kakek: 1, saudari_kandung: 1 }).out)
      .toEqual({ anak_perempuan: '1/2', kakek: '1/3', saudari_kandung: '1/6' });
  });

  it('2 anak perempuan + ibu + kakek + saudara laki: sisa 1/6 untuk kakek', () => {
    expect(shares({ anak_perempuan: 2, ibu: 1, kakek: 1, saudara_kandung: 1 }).out)
      .toEqual({ anak_perempuan: '2/3', ibu: '1/6', kakek: '1/6', saudara_kandung: '0' });
  });

  it("2 anak perempuan + istri + ibu + kakek + saudara: kakek tetap 1/6 dengan 'aul 27", () => {
    const { out, r } = shares({ istri: 1, anak_perempuan: 2, ibu: 1, kakek: 1, saudara_kandung: 1 });
    expect(out).toEqual({ istri: '1/9', anak_perempuan: '16/27', ibu: '4/27', kakek: '4/27', saudara_kandung: '0' });
    expect(r.isAul).toBe(true);
  });

  it('Akdariyah: suami 9/27, ibu 6/27, kakek 8/27, saudari 4/27', () => {
    const { out, r } = shares({ suami: 1, ibu: 1, kakek: 1, saudari_kandung: 1 });
    expect(out).toEqual({ suami: '1/3', ibu: '2/9', kakek: '8/27', saudari_kandung: '4/27' });
    expect(r.specialCase).toBe('Akdariyah');
    expect([r.asalMasalah, r.aulTo, r.asalAkhir]).toEqual([6, 9, 27]);
  });

  it('pendapat Hanafi: kakek menghalangi saudara', () => {
    const { out } = shares({ kakek: 1, saudara_kandung: 2 }, { ...DEFAULT_OPINIONS, kakekSaudara: 'hanafi' });
    expect(out).toEqual({ kakek: '1', saudara_kandung: '0' });
  });

  it('kakek menghalangi saudara seibu dan paman', () => {
    const { out } = shares({ kakek: 1, saudari_seibu: 1, paman_kandung: 1, istri: 1 });
    expect(out).toEqual({ istri: '1/4', kakek: '3/4', saudari_seibu: '0', paman_kandung: '0' });
  });
});

describe('validasi', () => {
  it('suami dan istri tidak boleh bersamaan', () => {
    expect(computeShares({ suami: 1, istri: 1 }).errors.length).toBeGreaterThan(0);
  });

  it('tanpa ahli waris', () => {
    expect(computeShares({}).errors.length).toBeGreaterThan(0);
  });
});

describe('rupiah', () => {
  const base = { harta: 0, hartaBersama: 0, biayaJenazah: 0, hutang: 0, wasiat: 0, opinions: DEFAULT_OPINIONS };

  it('jumlah rupiah pas sama harta bersih (pembulatan sisa terbesar)', () => {
    const res = calculateInheritance({ ...base, harta: 100_000_001, heirs: { istri: 1, anak_laki: 3, anak_perempuan: 2 } });
    const total = res.results.reduce((s, r) => s + r.amount, 0) + res.baitulMalAmount;
    expect(total).toBe(res.netHarta);
    expect(res.netHarta).toBe(100_000_001);
  });

  it('urutan potongan: jenazah, hutang, wasiat maks 1/3', () => {
    const res = calculateInheritance({ ...base, harta: 130_000_000, biayaJenazah: 10_000_000, hutang: 30_000_000, wasiat: 50_000_000, heirs: { anak_laki: 1 } });
    expect(res.estate.wasiatMaks).toBe(30_000_000);
    expect(res.estate.wasiatDipakai).toBe(30_000_000);
    expect(res.netHarta).toBe(60_000_000);
    expect(res.warnings.some(w => w.includes('1/3'))).toBe(true);
  });

  it('harta bersama: separuh untuk pasangan dulu', () => {
    const res = calculateInheritance({ ...base, harta: 0, hartaBersama: 200_000_000, heirs: { istri: 1, anak_laki: 1 } });
    expect(res.estate.bagianPasanganDariHartaBersama).toBe(100_000_000);
    expect(res.netHarta).toBe(100_000_000);
    expect(res.results.find(r => r.type === 'istri')!.amount).toBe(12_500_000);
  });
});
