// Mesin hitung waris Islam (faraidh) — WHARIS v2.
//
// Seluruh hitungan memakai pecahan eksak (lib/fraction). Rupiah baru dihitung
// di akhir dengan pembulatan sisa terbesar supaya jumlahnya pas sama harta bersih.
//
// Patokan: jumhur ulama (mazhab Syafi'i sebagai bawaan). Masalah khilafiyah yang
// berpengaruh ke angka dibuat bisa dipilih lewat `Opinions`.

import {
  Frac, fr, ZERO, ONE, add, sub, mul, div, cmp, isZero, sum, max, lcm, show, toNumber,
} from './fraction';

// ---------------------------------------------------------------------------
// Ahli waris
// ---------------------------------------------------------------------------

export type HeirType =
  | 'suami' | 'istri'
  | 'anak_laki' | 'anak_perempuan'
  | 'cucu_laki' | 'cucu_perempuan'
  | 'ayah' | 'ibu'
  | 'kakek' | 'nenek_ibu' | 'nenek_ayah'
  | 'saudara_kandung' | 'saudari_kandung'
  | 'saudara_seayah' | 'saudari_seayah'
  | 'saudara_seibu' | 'saudari_seibu'
  | 'keponakan_kandung' | 'keponakan_seayah'
  | 'paman_kandung' | 'paman_seayah'
  | 'sepupu_kandung' | 'sepupu_seayah';

export interface HeirDef {
  type: HeirType;
  label: string;
  hint: string;
  male: boolean;
  max: number;
}

export const HEIRS: HeirDef[] = [
  { type: 'suami', label: 'Suami', hint: 'Suami almarhumah', male: true, max: 1 },
  { type: 'istri', label: 'Istri', hint: 'Istri almarhum (maks. 4)', male: false, max: 4 },
  { type: 'anak_laki', label: 'Anak Laki-laki', hint: 'Anak kandung laki-laki', male: true, max: 30 },
  { type: 'anak_perempuan', label: 'Anak Perempuan', hint: 'Anak kandung perempuan', male: false, max: 30 },
  { type: 'cucu_laki', label: 'Cucu Laki-laki', hint: 'Anak laki-laki dari anak laki-laki', male: true, max: 30 },
  { type: 'cucu_perempuan', label: 'Cucu Perempuan', hint: 'Anak perempuan dari anak laki-laki', male: false, max: 30 },
  { type: 'ayah', label: 'Ayah', hint: 'Ayah kandung', male: true, max: 1 },
  { type: 'ibu', label: 'Ibu', hint: 'Ibu kandung', male: false, max: 1 },
  { type: 'kakek', label: 'Kakek', hint: 'Ayah dari ayah', male: true, max: 1 },
  { type: 'nenek_ibu', label: 'Nenek dari Ibu', hint: 'Ibu dari ibu', male: false, max: 1 },
  { type: 'nenek_ayah', label: 'Nenek dari Ayah', hint: 'Ibu dari ayah', male: false, max: 1 },
  { type: 'saudara_kandung', label: 'Saudara Laki-laki Kandung', hint: 'Seayah dan seibu', male: true, max: 30 },
  { type: 'saudari_kandung', label: 'Saudara Perempuan Kandung', hint: 'Seayah dan seibu', male: false, max: 30 },
  { type: 'saudara_seayah', label: 'Saudara Laki-laki Seayah', hint: 'Satu ayah, lain ibu', male: true, max: 30 },
  { type: 'saudari_seayah', label: 'Saudara Perempuan Seayah', hint: 'Satu ayah, lain ibu', male: false, max: 30 },
  { type: 'saudara_seibu', label: 'Saudara Laki-laki Seibu', hint: 'Satu ibu, lain ayah', male: true, max: 30 },
  { type: 'saudari_seibu', label: 'Saudara Perempuan Seibu', hint: 'Satu ibu, lain ayah', male: false, max: 30 },
  { type: 'keponakan_kandung', label: 'Keponakan Laki-laki (dari Saudara Kandung)', hint: 'Anak laki-laki dari saudara laki-laki kandung', male: true, max: 30 },
  { type: 'keponakan_seayah', label: 'Keponakan Laki-laki (dari Saudara Seayah)', hint: 'Anak laki-laki dari saudara laki-laki seayah', male: true, max: 30 },
  { type: 'paman_kandung', label: 'Paman Kandung', hint: 'Saudara laki-laki kandung ayah', male: true, max: 30 },
  { type: 'paman_seayah', label: 'Paman Seayah', hint: 'Saudara laki-laki seayah dari ayah', male: true, max: 30 },
  { type: 'sepupu_kandung', label: 'Sepupu Laki-laki (dari Paman Kandung)', hint: 'Anak laki-laki paman kandung', male: true, max: 30 },
  { type: 'sepupu_seayah', label: 'Sepupu Laki-laki (dari Paman Seayah)', hint: 'Anak laki-laki paman seayah', male: true, max: 30 },
];

export const HEIR_DEF = Object.fromEntries(HEIRS.map(h => [h.type, h])) as Record<HeirType, HeirDef>;
export const HEIR_LABELS = Object.fromEntries(HEIRS.map(h => [h.type, h.label])) as Record<HeirType, string>;

export const HEIR_CATEGORIES: { label: string; heirs: HeirType[]; primary: boolean }[] = [
  { label: 'Pasangan', heirs: ['suami', 'istri'], primary: true },
  { label: 'Anak', heirs: ['anak_laki', 'anak_perempuan'], primary: true },
  { label: 'Orang Tua', heirs: ['ayah', 'ibu'], primary: true },
  { label: 'Cucu (dari Anak Laki-laki)', heirs: ['cucu_laki', 'cucu_perempuan'], primary: false },
  { label: 'Kakek & Nenek', heirs: ['kakek', 'nenek_ibu', 'nenek_ayah'], primary: false },
  { label: 'Saudara Kandung', heirs: ['saudara_kandung', 'saudari_kandung'], primary: false },
  { label: 'Saudara Seayah', heirs: ['saudara_seayah', 'saudari_seayah'], primary: false },
  { label: 'Saudara Seibu', heirs: ['saudara_seibu', 'saudari_seibu'], primary: false },
  { label: 'Keponakan', heirs: ['keponakan_kandung', 'keponakan_seayah'], primary: false },
  { label: 'Paman & Sepupu', heirs: ['paman_kandung', 'paman_seayah', 'sepupu_kandung', 'sepupu_seayah'], primary: false },
];

// ---------------------------------------------------------------------------
// Pilihan pendapat (khilafiyah)
// ---------------------------------------------------------------------------

export interface Opinions {
  /** Kakek bersama saudara kandung/seayah. jumhur = Zaid bin Tsabit (Syafi'i, Maliki, Hanbali); hanafi = kakek menghalangi saudara. */
  kakekSaudara: 'jumhur' | 'hanafi';
  /** Kasus Musytarakah. berbagi = Umar, Syafi'i, Maliki; tidak = Ali, Hanafi, Hanbali. */
  musytarakah: 'berbagi' | 'tidak';
  /** Sisa harta bila ahli waris hanya suami/istri. ya = dikembalikan ke pasangan (fatwa muta'akhkhirin, praktik KHI); tidak = baitul mal. */
  raddPasangan: 'ya' | 'tidak';
}

export const DEFAULT_OPINIONS: Opinions = {
  kakekSaudara: 'jumhur',
  musytarakah: 'berbagi',
  raddPasangan: 'ya',
};

// ---------------------------------------------------------------------------
// Dalil
// ---------------------------------------------------------------------------

export const DALIL = {
  nisa11: 'QS. An-Nisa: 11',
  nisa12: 'QS. An-Nisa: 12',
  nisa176: 'QS. An-Nisa: 176',
  ashabah: 'HR. Al-Bukhari no. 6732 & Muslim no. 1615: "Berikan bagian faraidh kepada yang berhak, sisanya untuk laki-laki yang paling dekat."',
  ibnatulIbn: 'HR. Al-Bukhari no. 6736 (keputusan Ibnu Mas\'ud): anak perempuan 1/2, cucu perempuan 1/6 pelengkap 2/3, sisanya untuk saudari.',
  nenek: 'HR. Abu Dawud no. 2894 & At-Tirmidzi no. 2100: Rasulullah ﷺ memberi nenek 1/6.',
  umariyatain: 'Ijtihad Umar bin Al-Khaththab, disepakati jumhur sahabat dan empat mazhab.',
  musytarakah: 'Keputusan Umar bin Al-Khaththab (dipegang Syafi\'i dan Maliki).',
  zaid: 'Pendapat Zaid bin Tsabit tentang kakek bersama saudara (dipegang Syafi\'i, Maliki, Hanbali).',
  akdariyah: 'Masalah Akdariyah menurut Zaid bin Tsabit.',
  radd: 'Radd: pendapat Ali, Ibnu Mas\'ud, Hanafi, Hanbali, dan muta\'akhkhirin Syafi\'iyah.',
  ijma: 'Ijma\' ulama.',
};

// ---------------------------------------------------------------------------
// Tipe hasil
// ---------------------------------------------------------------------------

export type HeirStatus = 'fardh' | 'ashabah' | 'fardh_ashabah' | 'terhijab' | 'tidak_dapat';

export interface HeirResult {
  type: HeirType;
  label: string;
  count: number;
  status: HeirStatus;
  /** Keterangan dasar bagian, mis. "1/6", "1/6 + sisa", "Sisa (2:1)". */
  basis: string;
  /** Bagian akhir seluruh kelompok (pecahan dari harta bersih). */
  share: Frac;
  /** Bagian akhir per orang. */
  perPerson: Frac;
  percentage: number;
  amount: number;
  amountPerPerson: number;
  dalil: string[];
  note?: string;
}

export interface EstateInput {
  /** Harta peninggalan milik pribadi almarhum. */
  harta: number;
  /** Harta bersama (gono-gini) dengan pasangan yang masih hidup. */
  hartaBersama: number;
  biayaJenazah: number;
  hutang: number;
  wasiat: number;
}

export interface CalculationInput extends EstateInput {
  heirs: Partial<Record<HeirType, number>>;
  opinions: Opinions;
}

export interface EstateBreakdown {
  harta: number;
  hartaBersama: number;
  bagianPasanganDariHartaBersama: number;
  tirkah: number;
  biayaJenazah: number;
  hutang: number;
  wasiatDiminta: number;
  wasiatMaks: number;
  wasiatDipakai: number;
  netHarta: number;
}

export interface CalculationResult {
  version: 2;
  id: string;
  date: string;
  input: CalculationInput;
  estate: EstateBreakdown;
  netHarta: number;
  results: HeirResult[];
  /** Asal masalah sebelum 'aul/radd (KPK penyebut bagian fardh). */
  asalMasalah: number | null;
  /** Asal masalah akhir: penyebut bersama bagian per orang (tashih). */
  asalAkhir: number;
  isAul: boolean;
  aulTo: number | null;
  isRadd: boolean;
  specialCase: string | null;
  baitulMal: Frac;
  baitulMalAmount: number;
  steps: string[];
  warnings: string[];
  errors: string[];
}

// ---------------------------------------------------------------------------
// Inti hitungan (tanpa rupiah) — diekspor untuk pengujian
// ---------------------------------------------------------------------------

interface Member {
  type: HeirType;
  /** Bobot per orang (laki-laki 2, perempuan 1 untuk ashabah bil ghair; 1 untuk bagi rata). */
  weight: number;
}

interface Pool {
  key: string;
  kind: 'fardh' | 'ashabah' | 'fixed';
  frac: Frac; // untuk fardh/fixed: bagian awal; ashabah: diisi saat dibagi
  members: Member[];
  basis: string;
  dalil: string[];
  spouse?: boolean;
}

export interface CoreResult {
  rows: {
    type: HeirType;
    count: number;
    status: HeirStatus;
    basis: string;
    share: Frac;
    perPerson: Frac;
    dalil: string[];
    note?: string;
  }[];
  asalMasalah: number | null;
  asalAkhir: number;
  isAul: boolean;
  aulTo: number | null;
  isRadd: boolean;
  specialCase: string | null;
  baitulMal: Frac;
  steps: string[];
  warnings: string[];
  errors: string[];
}

const LADDER_LOWER: HeirType[] = [
  'keponakan_kandung', 'keponakan_seayah', 'paman_kandung', 'paman_seayah', 'sepupu_kandung', 'sepupu_seayah',
];

const SIBLINGS: HeirType[] = [
  'saudara_kandung', 'saudari_kandung', 'saudara_seayah', 'saudari_seayah', 'saudara_seibu', 'saudari_seibu',
];

export function computeShares(
  heirsIn: Partial<Record<HeirType, number>>,
  opinions: Opinions = DEFAULT_OPINIONS,
): CoreResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const steps: string[] = [];

  // --- normalisasi jumlah
  const counts = {} as Record<HeirType, number>;
  for (const h of HEIRS) {
    const raw = Math.floor(Number(heirsIn[h.type] ?? 0));
    const v = Number.isFinite(raw) ? Math.max(0, raw) : 0;
    if (v > h.max) errors.push(`${h.label} paling banyak ${h.max} orang.`);
    counts[h.type] = Math.min(v, h.max);
  }
  const c = (t: HeirType) => counts[t];
  const has = (t: HeirType) => counts[t] > 0;
  if (has('suami') && has('istri')) errors.push('Suami dan istri tidak bisa dipilih bersamaan. Pilih sesuai jenis kelamin almarhum/almarhumah.');

  const empty: CoreResult = {
    rows: [], asalMasalah: null, asalAkhir: 1, isAul: false, aulTo: null, isRadd: false,
    specialCase: null, baitulMal: ZERO, steps, warnings, errors,
  };
  if (errors.length) return empty;

  const present = HEIRS.map(h => h.type).filter(has);
  if (present.length === 0) {
    errors.push('Pilih minimal satu ahli waris.');
    return empty;
  }

  // --- penanda
  const farLaki = has('anak_laki') || has('cucu_laki');
  const farPr = has('anak_perempuan') || has('cucu_perempuan');
  const far = farLaki || farPr;
  const siblingTotal = SIBLINGS.reduce((s, t) => s + c(t), 0);
  const kakekAktif = has('kakek') && !has('ayah');
  const hanafi = opinions.kakekSaudara === 'hanafi';

  // --- hijab hirman
  const blocked: Partial<Record<HeirType, string>> = {};
  const block = (t: HeirType, by: string) => {
    if (has(t) && !blocked[t]) blocked[t] = by;
  };
  const blockAll = (ts: HeirType[], by: string) => ts.forEach(t => block(t, by));

  if (has('anak_laki')) blockAll(['cucu_laki', 'cucu_perempuan'], 'anak laki-laki');
  else if (c('anak_perempuan') >= 2 && !has('cucu_laki'))
    block('cucu_perempuan', '2 anak perempuan atau lebih (bagian 2/3 sudah habis) dan tidak ada cucu laki-laki yang menariknya menjadi ashabah');

  if (has('ayah')) blockAll(['kakek', 'nenek_ayah'], 'ayah');
  if (has('ibu')) blockAll(['nenek_ibu', 'nenek_ayah'], 'ibu');

  if (far || has('ayah') || has('kakek')) {
    const by = far ? 'anak/cucu almarhum' : has('ayah') ? 'ayah' : 'kakek';
    blockAll(['saudara_seibu', 'saudari_seibu'], by);
  }

  const kandungSeayah: HeirType[] = ['saudara_kandung', 'saudari_kandung', 'saudara_seayah', 'saudari_seayah'];
  // Kakek bersama saudara (mazhab jumhur) dihitung modul tersendiri.
  let kakekModule = false;

  const topBlocker = has('anak_laki') ? 'anak laki-laki' : has('cucu_laki') ? 'cucu laki-laki' : has('ayah') ? 'ayah' : null;
  if (topBlocker) {
    blockAll([...kandungSeayah, ...LADDER_LOWER], topBlocker);
  } else if (kakekAktif) {
    blockAll(LADDER_LOWER, 'kakek');
    if (hanafi) {
      blockAll(kandungSeayah, 'kakek (pendapat Abu Bakar, Ibnu Abbas, dan Abu Hanifah: kakek berkedudukan seperti ayah)');
    } else if (kandungSeayah.some(has)) {
      kakekModule = true;
    }
  } else {
    const ukhtKandungMaalGhair = has('saudari_kandung') && farPr && !has('saudara_kandung');
    if (has('saudara_kandung') || ukhtKandungMaalGhair) {
      const by = has('saudara_kandung') ? 'saudara laki-laki kandung' : "saudara perempuan kandung yang menjadi 'ashabah ma'al ghair";
      blockAll(['saudara_seayah', 'saudari_seayah', ...LADDER_LOWER], by);
    } else {
      if (c('saudari_kandung') >= 2 && !has('saudara_seayah'))
        block('saudari_seayah', '2 saudara perempuan kandung atau lebih (bagian 2/3 sudah habis) dan tidak ada saudara laki-laki seayah yang menariknya');
      const ukhtSeayahMaalGhair = has('saudari_seayah') && !blocked.saudari_seayah && farPr && !has('saudara_seayah');
      if (has('saudara_seayah') || ukhtSeayahMaalGhair) {
        const by = has('saudara_seayah') ? 'saudara laki-laki seayah' : "saudara perempuan seayah yang menjadi 'ashabah ma'al ghair";
        blockAll(LADDER_LOWER, by);
      } else {
        const first = LADDER_LOWER.find(has);
        if (first) blockAll(LADDER_LOWER.filter(t => t !== first), HEIR_LABELS[first].toLowerCase());
      }
    }
  }

  const ok = (t: HeirType) => has(t) && !blocked[t];

  // --- bagian fardh
  const pools: Pool[] = [];
  const addPool = (p: Pool) => pools.push(p);
  let specialCase: string | null = null;

  if (ok('suami')) {
    addPool({
      key: 'suami', kind: 'fardh', frac: far ? fr(1, 4) : fr(1, 2), spouse: true,
      members: [{ type: 'suami', weight: 1 }],
      basis: far ? '1/4' : '1/2',
      dalil: [`${DALIL.nisa12} — suami 1/2 bila tidak ada anak, 1/4 bila ada anak/cucu.`],
    });
  }
  if (ok('istri')) {
    addPool({
      key: 'istri', kind: 'fardh', frac: far ? fr(1, 8) : fr(1, 4), spouse: true,
      members: [{ type: 'istri', weight: 1 }],
      basis: far ? '1/8' : '1/4',
      dalil: [`${DALIL.nisa12} — istri 1/4 bila tidak ada anak, 1/8 bila ada anak/cucu; beberapa istri berbagi rata.`],
    });
  }

  const spouseFrac = pools.filter(p => p.spouse).reduce((s, p) => add(s, p.frac), ZERO);
  const umariyatain = ok('ibu') && ok('ayah') && (ok('suami') || ok('istri')) && !far && siblingTotal < 2;

  if (ok('ibu')) {
    if (umariyatain) {
      specialCase = 'Umariyatain (Gharrawain)';
      const f = mul(sub(ONE, spouseFrac), fr(1, 3));
      addPool({
        key: 'ibu', kind: 'fardh', frac: f, members: [{ type: 'ibu', weight: 1 }],
        basis: `1/3 sisa (= ${show(f)})`,
        dalil: [`${DALIL.nisa11}`, `Kasus Umariyatain: ibu mendapat 1/3 dari sisa setelah bagian suami/istri. ${DALIL.umariyatain}`],
      });
    } else if (far || siblingTotal >= 2) {
      addPool({
        key: 'ibu', kind: 'fardh', frac: fr(1, 6), members: [{ type: 'ibu', weight: 1 }],
        basis: '1/6',
        dalil: [`${DALIL.nisa11} — ibu 1/6 bila ada anak/cucu atau dua saudara atau lebih (saudara yang terhalang tetap dihitung).`],
      });
    } else {
      addPool({
        key: 'ibu', kind: 'fardh', frac: fr(1, 3), members: [{ type: 'ibu', weight: 1 }],
        basis: '1/3',
        dalil: [`${DALIL.nisa11} — ibu 1/3 bila tidak ada anak/cucu dan saudara kurang dari dua.`],
      });
    }
  }

  const nenekOk = (['nenek_ibu', 'nenek_ayah'] as HeirType[]).filter(ok);
  if (nenekOk.length) {
    addPool({
      key: 'nenek', kind: 'fardh', frac: fr(1, 6),
      members: nenekOk.map(t => ({ type: t, weight: 1 })),
      basis: nenekOk.length > 1 ? '1/6 dibagi rata' : '1/6',
      dalil: [DALIL.nenek, 'Bila ada dua nenek, keduanya berbagi 1/6 (keputusan Abu Bakar dan Umar).'],
    });
  }

  // Ayah: 1/6 bila ada keturunan; ashabah bila tidak ada keturunan laki-laki.
  if (ok('ayah') && far) {
    addPool({
      key: 'ayah', kind: 'fardh', frac: fr(1, 6), members: [{ type: 'ayah', weight: 1 }],
      basis: '1/6',
      dalil: [`${DALIL.nisa11} — ayah 1/6 bila almarhum punya anak/cucu.`],
    });
  }
  // Kakek di luar modul saudara: sama seperti ayah.
  if (ok('kakek') && !kakekModule && far) {
    addPool({
      key: 'kakek', kind: 'fardh', frac: fr(1, 6), members: [{ type: 'kakek', weight: 1 }],
      basis: '1/6',
      dalil: [`Kakek menggantikan kedudukan ayah (${DALIL.ijma}) — 1/6 bila ada anak/cucu.`],
    });
  }

  // Anak perempuan
  if (ok('anak_perempuan') && !has('anak_laki')) {
    const one = c('anak_perempuan') === 1;
    addPool({
      key: 'anak_perempuan', kind: 'fardh', frac: one ? fr(1, 2) : fr(2, 3),
      members: [{ type: 'anak_perempuan', weight: 1 }],
      basis: one ? '1/2' : '2/3',
      dalil: [`${DALIL.nisa11} — anak perempuan tunggal 1/2, dua atau lebih 2/3.`],
    });
  }
  // Cucu perempuan
  if (ok('cucu_perempuan') && !has('cucu_laki')) {
    const da = c('anak_perempuan');
    if (da === 1) {
      addPool({
        key: 'cucu_perempuan', kind: 'fardh', frac: fr(1, 6), members: [{ type: 'cucu_perempuan', weight: 1 }],
        basis: '1/6 (pelengkap 2/3)', dalil: [DALIL.ibnatulIbn],
      });
    } else {
      const one = c('cucu_perempuan') === 1;
      addPool({
        key: 'cucu_perempuan', kind: 'fardh', frac: one ? fr(1, 2) : fr(2, 3), members: [{ type: 'cucu_perempuan', weight: 1 }],
        basis: one ? '1/2' : '2/3',
        dalil: [`${DALIL.nisa11} — cucu perempuan dari anak laki-laki menempati kedudukan anak perempuan bila tidak ada anak (${DALIL.ijma}).`],
      });
    }
  }

  // Saudara seibu
  const seibuOk = (['saudara_seibu', 'saudari_seibu'] as HeirType[]).filter(ok);
  if (seibuOk.length) {
    const total = seibuOk.reduce((s, t) => s + c(t), 0);
    addPool({
      key: 'seibu', kind: 'fardh', frac: total === 1 ? fr(1, 6) : fr(1, 3),
      members: seibuOk.map(t => ({ type: t, weight: 1 })),
      basis: total === 1 ? '1/6' : '1/3 dibagi rata (laki-laki = perempuan)',
      dalil: [`${DALIL.nisa12} — saudara seibu seorang 1/6, dua atau lebih berbagi 1/3 sama rata.`],
    });
  }

  // Saudari kandung/seayah sebagai ashabul furudh (di luar modul kakek)
  if (!kakekModule) {
    if (ok('saudari_kandung') && !has('saudara_kandung') && !farPr) {
      const one = c('saudari_kandung') === 1;
      addPool({
        key: 'saudari_kandung', kind: 'fardh', frac: one ? fr(1, 2) : fr(2, 3), members: [{ type: 'saudari_kandung', weight: 1 }],
        basis: one ? '1/2' : '2/3',
        dalil: [`${DALIL.nisa176} — saudari tunggal 1/2, dua atau lebih 2/3.`],
      });
    }
    if (ok('saudari_seayah') && !has('saudara_seayah') && !farPr) {
      const sk = ok('saudari_kandung') && !has('saudara_kandung') ? c('saudari_kandung') : 0;
      if (sk === 1) {
        addPool({
          key: 'saudari_seayah', kind: 'fardh', frac: fr(1, 6), members: [{ type: 'saudari_seayah', weight: 1 }],
          basis: '1/6 (pelengkap 2/3)',
          dalil: [`${DALIL.nisa176}`, 'Saudari seayah bersama satu saudari kandung mendapat 1/6 pelengkap 2/3, diqiyaskan pada cucu perempuan bersama anak perempuan.'],
        });
      } else if (sk === 0) {
        const one = c('saudari_seayah') === 1;
        addPool({
          key: 'saudari_seayah', kind: 'fardh', frac: one ? fr(1, 2) : fr(2, 3), members: [{ type: 'saudari_seayah', weight: 1 }],
          basis: one ? '1/2' : '2/3',
          dalil: [`${DALIL.nisa176} — berlaku untuk saudari seayah bila tidak ada saudari kandung.`],
        });
      }
    }
  }

  // --- kelompok ashabah (hanya satu tingkat teratas yang menerima)
  let ashabah: Pool | null = null;
  const mk = (members: Member[], basis: string, dalil: string[]): Pool =>
    ({ key: 'ashabah', kind: 'ashabah', frac: ZERO, members, basis, dalil });

  if (ok('anak_laki')) {
    const m: Member[] = [{ type: 'anak_laki', weight: 2 }];
    if (ok('anak_perempuan')) m.push({ type: 'anak_perempuan', weight: 1 });
    ashabah = mk(m, m.length > 1 ? 'Sisa (laki-laki 2 : perempuan 1)' : 'Sisa',
      [`${DALIL.nisa11} — bagian anak laki-laki dua kali anak perempuan.`, DALIL.ashabah]);
  } else if (ok('cucu_laki')) {
    const m: Member[] = [{ type: 'cucu_laki', weight: 2 }];
    if (ok('cucu_perempuan')) m.push({ type: 'cucu_perempuan', weight: 1 });
    ashabah = mk(m, m.length > 1 ? 'Sisa (laki-laki 2 : perempuan 1)' : 'Sisa',
      [`${DALIL.nisa11} — cucu dari anak laki-laki menempati kedudukan anak.`, DALIL.ashabah]);
  } else if (ok('ayah')) {
    ashabah = mk([{ type: 'ayah', weight: 1 }], far ? '1/6 + sisa' : 'Sisa',
      [far ? `${DALIL.nisa11} — ayah 1/6, lalu mengambil sisa sebagai ashabah karena tidak ada keturunan laki-laki.` : `${DALIL.nisa11} — bila tidak ada anak, ayah mengambil sisa sebagai ashabah.`, DALIL.ashabah]);
  } else if (ok('kakek') && !kakekModule) {
    ashabah = mk([{ type: 'kakek', weight: 1 }], far ? '1/6 + sisa' : 'Sisa',
      [`Kakek menggantikan kedudukan ayah (${DALIL.ijma})`, DALIL.ashabah]);
  } else if (!kakekModule && ok('saudara_kandung')) {
    const m: Member[] = [{ type: 'saudara_kandung', weight: 2 }];
    if (ok('saudari_kandung')) m.push({ type: 'saudari_kandung', weight: 1 });
    ashabah = mk(m, m.length > 1 ? 'Sisa (laki-laki 2 : perempuan 1)' : 'Sisa',
      [`${DALIL.nisa176} — bila saudara laki-laki dan perempuan, bagian laki-laki dua kali perempuan.`, DALIL.ashabah]);
  } else if (!kakekModule && ok('saudari_kandung') && farPr) {
    ashabah = mk([{ type: 'saudari_kandung', weight: 1 }], "Sisa ('ashabah ma'al ghair)", [DALIL.ibnatulIbn]);
  } else if (!kakekModule && ok('saudara_seayah')) {
    const m: Member[] = [{ type: 'saudara_seayah', weight: 2 }];
    if (ok('saudari_seayah')) m.push({ type: 'saudari_seayah', weight: 1 });
    ashabah = mk(m, m.length > 1 ? 'Sisa (laki-laki 2 : perempuan 1)' : 'Sisa', [DALIL.nisa176, DALIL.ashabah]);
  } else if (!kakekModule && ok('saudari_seayah') && farPr) {
    ashabah = mk([{ type: 'saudari_seayah', weight: 1 }], "Sisa ('ashabah ma'al ghair)", [DALIL.ibnatulIbn]);
  } else if (!kakekModule) {
    const t = LADDER_LOWER.find(ok);
    if (t) ashabah = mk([{ type: t, weight: 1 }], 'Sisa', [DALIL.ashabah]);
  }

  // --- modul kakek bersama saudara (Zaid bin Tsabit)
  const tidakDapat: Partial<Record<HeirType, string>> = {};
  if (kakekModule) {
    const sk = { l: c('saudara_kandung'), p: c('saudari_kandung') };
    const sa = { l: c('saudara_seayah'), p: c('saudari_seayah') };
    const others = HEIRS.map(h => h.type).filter(t => ok(t) && !['kakek', ...kandungSeayah].includes(t));
    const akdariyah = ok('suami') && ok('ibu') && others.length === 2
      && sk.l + sa.l === 0 && sk.p + sa.p === 1;

    if (akdariyah) {
      specialCase = 'Akdariyah';
      const ukht: HeirType = sk.p ? 'saudari_kandung' : 'saudari_seayah';
      // suami 1/2, ibu 1/3, kakek 1/6, saudari 1/2 → 'aul ke 9; bagian kakek + saudari (4/9) dibagi 2:1.
      const total = fr(9, 6);
      const scale = (f: Frac) => div(f, total);
      pools.length = 0;
      addPool({ key: 'suami', kind: 'fixed', frac: scale(fr(1, 2)), spouse: true, members: [{ type: 'suami', weight: 1 }], basis: "1/2 ('aul)", dalil: [DALIL.nisa12, DALIL.akdariyah] });
      addPool({ key: 'ibu', kind: 'fixed', frac: scale(fr(1, 3)), members: [{ type: 'ibu', weight: 1 }], basis: "1/3 ('aul)", dalil: [DALIL.nisa11, DALIL.akdariyah] });
      const gabung = scale(add(fr(1, 6), fr(1, 2)));
      addPool({ key: 'kakek', kind: 'fixed', frac: mul(gabung, fr(2, 3)), members: [{ type: 'kakek', weight: 1 }], basis: '1/6 digabung dengan saudari, dibagi 2:1', dalil: [DALIL.akdariyah] });
      addPool({ key: ukht, kind: 'fixed', frac: mul(gabung, fr(1, 3)), members: [{ type: ukht, weight: 1 }], basis: '1/2 digabung dengan kakek, dibagi 2:1', dalil: [DALIL.nisa176, DALIL.akdariyah] });
      steps.push("Masalah Akdariyah: suami 1/2, ibu 1/3, kakek 1/6, saudari 1/2 → asal masalah 6 di-'aul-kan menjadi 9; lalu bagian kakek (1) dan saudari (3) digabung = 4 dan dibagi 2:1 → asal masalah akhir 27.");
    } else {
      const S = pools.reduce((s, p) => add(s, p.frac), ZERO);
      const R = sub(ONE, S);
      const units = 2 + 2 * (sk.l + sa.l) + (sk.p + sa.p);
      const muq = mul(R, fr(2, units));
      let kakekShare: Frac;
      let kakekBasis: string;
      if (isZero(S)) {
        kakekShare = max(muq, fr(1, 3));
        kakekBasis = cmp(muq, fr(1, 3)) >= 0 ? 'Muqasamah (dibagi bersama saudara)' : '1/3 harta (lebih baik dari muqasamah)';
      } else if (cmp(R, fr(1, 6)) <= 0) {
        kakekShare = fr(1, 6);
        kakekBasis = '1/6 (sisa harta tidak lebih dari 1/6)';
      } else {
        kakekShare = max(muq, mul(R, fr(1, 3)), fr(1, 6));
        kakekBasis = eq3(kakekShare, muq) ? 'Muqasamah (dibagi bersama saudara)'
          : eq3(kakekShare, mul(R, fr(1, 3))) ? '1/3 dari sisa' : '1/6 harta';
      }
      addPool({ key: 'kakek', kind: 'fixed', frac: kakekShare, members: [{ type: 'kakek', weight: 1 }], basis: kakekBasis, dalil: [DALIL.zaid] });
      steps.push(`Kakek bersama saudara (pendapat Zaid bin Tsabit): sisa setelah ashabul furudh = ${show(R)}. Kakek mengambil yang paling menguntungkan dari muqasamah (${show(muq)}), 1/3 sisa, atau 1/6 harta → ${show(kakekShare)}.`);

      const sib = cmp(R, fr(1, 6)) <= 0 ? ZERO : sub(R, kakekShare);
      const zeroAll = (ts: HeirType[], why: string) => ts.filter(has).forEach(t => (tidakDapat[t] = why));
      if (isZero(sib)) {
        zeroAll(kandungSeayah, 'Sisa harta habis untuk bagian kakek (1/6).');
      } else if (sk.l > 0) {
        const m: Member[] = [{ type: 'saudara_kandung', weight: 2 }];
        if (sk.p) m.push({ type: 'saudari_kandung', weight: 1 });
        addPool({ key: 'sib_kandung', kind: 'fixed', frac: sib, members: m, basis: 'Sisa setelah kakek (laki-laki 2 : perempuan 1)', dalil: [DALIL.nisa176, DALIL.zaid] });
        zeroAll(['saudara_seayah', 'saudari_seayah'], "Ikut dihitung saat berbagi dengan kakek (mu'addah), lalu bagiannya diambil saudara kandung.");
      } else if (sk.p > 0) {
        const hak = sk.p === 1 ? fr(1, 2) : fr(2, 3);
        const ambil = cmp(sib, hak) <= 0 || sa.l + sa.p === 0 ? sib : hak;
        addPool({ key: 'sib_kandung', kind: 'fixed', frac: ambil, members: [{ type: 'saudari_kandung', weight: 1 }], basis: sa.l + sa.p ? `Mengambil haknya (maks. ${show(hak)}) dari bagian saudara` : 'Bagian bersama kakek', dalil: [DALIL.nisa176, DALIL.zaid] });
        const rest = sub(sib, ambil);
        if (sa.l + sa.p > 0) {
          if (isZero(rest)) zeroAll(['saudara_seayah', 'saudari_seayah'], "Ikut dihitung saat berbagi dengan kakek (mu'addah), tetapi bagiannya habis diambil saudari kandung.");
          else {
            const m: Member[] = [];
            if (sa.l) m.push({ type: 'saudara_seayah', weight: 2 });
            if (sa.p) m.push({ type: 'saudari_seayah', weight: 1 });
            addPool({ key: 'sib_seayah', kind: 'fixed', frac: rest, members: m, basis: 'Sisa setelah saudari kandung', dalil: [DALIL.zaid] });
          }
        }
      } else {
        const m: Member[] = [];
        if (sa.l) m.push({ type: 'saudara_seayah', weight: 2 });
        if (sa.p) m.push({ type: 'saudari_seayah', weight: 1 });
        addPool({ key: 'sib_seayah', kind: 'fixed', frac: sib, members: m, basis: m.length > 1 ? 'Sisa setelah kakek (laki-laki 2 : perempuan 1)' : 'Sisa setelah kakek', dalil: [DALIL.nisa176, DALIL.zaid] });
      }
    }
  }

  // --- Musytarakah
  const fardhPools = () => pools.filter(p => p.kind !== 'ashabah');
  let S = sum(fardhPools().map(p => p.frac));
  const seibuPool = pools.find(p => p.key === 'seibu');
  if (
    ashabah && ashabah.members.some(m => m.type === 'saudara_kandung') && seibuPool
    && cmp(S, ONE) === 0 && ok('suami') && (ok('ibu') || nenekOk.length > 0)
    && seibuPool.members.reduce((s, m) => s + c(m.type), 0) >= 2
  ) {
    specialCase = 'Musytarakah (Himariyah)';
    if (opinions.musytarakah === 'berbagi') {
      seibuPool.members.push(...ashabah.members.map(m => ({ type: m.type, weight: 1 })));
      seibuPool.basis = '1/3 dibagi rata bersama saudara kandung';
      seibuPool.dalil.push(DALIL.musytarakah);
      const sharedDalil = [DALIL.nisa12, DALIL.musytarakah];
      ashabah.members.forEach(m => (tidakDapat[m.type] = undefined));
      pools.forEach(p => p.key === 'seibu' && (p.dalil = sharedDalil));
      ashabah = null;
      steps.push('Masalah Musytarakah: harta habis oleh ashabul furudh sehingga saudara kandung (ashabah) tidak kebagian. Menurut keputusan Umar (Syafi\'i, Maliki), saudara kandung digabung dengan saudara seibu dan berbagi 1/3 sama rata.');
    } else {
      steps.push('Masalah Musytarakah: harta habis oleh ashabul furudh. Menurut Ali, Hanafi, dan Hanbali, saudara kandung (ashabah) tidak mendapat apa-apa.');
    }
  }

  // --- 'aul / ashabah / radd
  S = sum(fardhPools().map(p => p.frac));
  const finalOf = new Map<Pool, Frac>();
  let isAul = false;
  let aulTo: number | null = null;
  let isRadd = false;
  let baitulMal: Frac = ZERO;

  const dens = fardhPools().map(p => p.frac.d);
  let asalMasalah = dens.length ? dens.reduce(lcm, 1) : null;

  if (cmp(S, ONE) > 0) {
    isAul = true;
    fardhPools().forEach(p => finalOf.set(p, div(p.frac, S)));
    if (asalMasalah) {
      aulTo = Math.round(toNumber(S) * asalMasalah);
      steps.push(`Jumlah saham ${aulTo} melebihi asal masalah ${asalMasalah} (bagian-bagian berjumlah ${aulTo}/${asalMasalah}). Terjadi 'aul: asal masalah dinaikkan menjadi ${aulTo}, sehingga semua bagian berkurang secara sebanding.`);
    }
    if (ashabah) ashabah.members.forEach(m => (tidakDapat[m.type] = 'Harta sudah habis (bahkan kurang) untuk ashabul furudh.'));
  } else {
    fardhPools().forEach(p => finalOf.set(p, p.frac));
    const R = sub(ONE, S);
    if (ashabah) {
      if (isZero(R)) ashabah.members.forEach(m => (tidakDapat[m.type] ??= 'Harta sudah habis untuk ashabul furudh, tidak ada sisa.'));
      else {
        finalOf.set(ashabah, R);
        pools.push(ashabah);
        if (asalMasalah) steps.push(`Sisa harta ${show(R)} diberikan kepada ashabah.`);
      }
    } else if (!isZero(R)) {
      const eligible = fardhPools().filter(p => !p.spouse);
      if (eligible.length) {
        isRadd = true;
        const base = sum(eligible.map(p => p.frac));
        eligible.forEach(p => finalOf.set(p, add(p.frac, mul(R, div(p.frac, base)))));
        steps.push(`Tidak ada ashabah dan masih ada sisa ${show(R)}. Terjadi radd: sisa dikembalikan kepada ${eligible.map(p => p.members.map(m => HEIR_LABELS[m.type]).join(' & ')).join(', ')} sebanding bagiannya (suami/istri tidak ikut radd).`);
      } else if (fardhPools().length && opinions.raddPasangan === 'ya') {
        isRadd = true;
        fardhPools().forEach(p => finalOf.set(p, add(p.frac, R)));
        steps.push(`Ahli waris hanya suami/istri. Sisa ${show(R)} dikembalikan kepadanya (fatwa muta'akhkhirin karena baitul mal tidak tertib; dipakai juga dalam praktik KHI).`);
        warnings.push('Radd kepada suami/istri adalah pendapat sebagian ulama. Pendapat lain: sisa diserahkan ke baitul mal atau dzawil arham.');
      } else {
        baitulMal = R;
        steps.push(`Tidak ada ashabah maupun penerima radd. Sisa ${show(R)} diserahkan kepada dzawil arham (kerabat lain) atau baitul mal.`);
      }
    }
  }

  if (specialCase === 'Akdariyah') {
    asalMasalah = 6;
    isAul = true;
    aulTo = 9;
  }

  // --- rincian per jenis ahli waris
  const rows: CoreResult['rows'] = [];
  const shareOf = new Map<HeirType, { share: Frac; basis: string[]; dalil: string[]; kinds: Set<string> }>();
  for (const p of pools) {
    const f = finalOf.get(p);
    if (!f) continue;
    const totalW = p.members.reduce((s, m) => s + m.weight * c(m.type), 0);
    for (const m of p.members) {
      const part = mul(f, fr(m.weight * c(m.type), totalW));
      const cur = shareOf.get(m.type) ?? { share: ZERO, basis: [], dalil: [], kinds: new Set<string>() };
      cur.share = add(cur.share, part);
      cur.basis.push(p.basis);
      p.dalil.forEach(d => !cur.dalil.includes(d) && cur.dalil.push(d));
      cur.kinds.add(p.kind === 'ashabah' ? 'ashabah' : 'fardh');
      shareOf.set(m.type, cur);
    }
  }

  for (const t of present) {
    const n = c(t);
    if (blocked[t]) {
      rows.push({ type: t, count: n, status: 'terhijab', basis: '-', share: ZERO, perPerson: ZERO, dalil: [], note: `Terhalang (hijab) oleh ${blocked[t]}.` });
      continue;
    }
    const s = shareOf.get(t);
    if (!s || isZero(s.share)) {
      rows.push({ type: t, count: n, status: 'tidak_dapat', basis: '-', share: ZERO, perPerson: ZERO, dalil: s?.dalil ?? [], note: tidakDapat[t] ?? 'Tidak mendapat bagian.' });
      continue;
    }
    const status: HeirStatus = s.kinds.has('ashabah') && s.kinds.has('fardh') ? 'fardh_ashabah' : s.kinds.has('ashabah') ? 'ashabah' : 'fardh';
    const basis = t === 'ayah' || t === 'kakek'
      ? (status === 'fardh_ashabah' ? '1/6 + sisa' : s.basis[s.basis.length - 1])
      : s.basis.join(' + ');
    rows.push({ type: t, count: n, status, basis, share: s.share, perPerson: mul(s.share, fr(1, n)), dalil: s.dalil, note: undefined });
  }

  // urutkan sesuai daftar ahli waris
  const order = new Map(HEIRS.map((h, i) => [h.type, i]));
  rows.sort((a, b) => order.get(a.type)! - order.get(b.type)!);

  // asal masalah akhir (tashih): penyebut bersama bagian per orang
  const perDens = rows.filter(r => !isZero(r.perPerson)).map(r => r.perPerson.d);
  if (!isZero(baitulMal)) perDens.push(baitulMal.d);
  const asalAkhir = perDens.length ? perDens.reduce(lcm, 1) : 1;

  if (asalMasalah && !isAul) {
    const saham = fardhPools().map(p => `${p.members.map(m => HEIR_LABELS[m.type]).join(' & ')} ${show(p.frac)} = ${toNumber(p.frac) * asalMasalah}`);
    if (saham.length) steps.unshift(`Asal masalah ${asalMasalah} (KPK penyebut bagian). Saham: ${saham.join('; ')}.`);
  }
  if (Object.keys(blocked).length) {
    steps.unshift(`Terhalang (hijab hirman): ${present.filter(t => blocked[t]).map(t => `${HEIR_LABELS[t]} oleh ${blocked[t]}`).join('; ')}.`);
  }
  if (asalAkhir > 1) {
    steps.push(`Asal masalah akhir (tashih) ${asalAkhir}: ${rows.filter(r => !isZero(r.perPerson)).map(r => `${HEIR_LABELS[r.type]} ${r.count > 1 ? `${r.count} × ` : ''}${toNumber(r.perPerson) * asalAkhir}`).join('; ')}${isZero(baitulMal) ? '' : `; baitul mal ${toNumber(baitulMal) * asalAkhir}`}.`);
  }

  return { rows, asalMasalah, asalAkhir, isAul, aulTo, isRadd, specialCase, baitulMal, steps, warnings, errors };
}

function eq3(a: Frac, b: Frac) {
  return cmp(a, b) === 0;
}

// ---------------------------------------------------------------------------
// Harta → rupiah
// ---------------------------------------------------------------------------

export function computeEstate(e: EstateInput, adaPasangan: boolean): { estate: EstateBreakdown; warnings: string[] } {
  const warnings: string[] = [];
  const n = (x: number) => (Number.isFinite(x) ? Math.max(0, Math.floor(x)) : 0);
  const harta = n(e.harta);
  const hb = n(e.hartaBersama);
  let bagianPasangan = 0;
  if (hb > 0) {
    if (adaPasangan) bagianPasangan = Math.floor(hb / 2);
    else warnings.push('Harta bersama diisi tetapi tidak ada suami/istri yang masih hidup; seluruhnya dianggap milik almarhum.');
  }
  const tirkah = harta + hb - bagianPasangan;
  const jenazah = Math.min(n(e.biayaJenazah), tirkah);
  const afterJenazah = tirkah - jenazah;
  const hutang = Math.min(n(e.hutang), afterJenazah);
  if (n(e.hutang) > afterJenazah) warnings.push('Hutang melebihi harta. Harta habis untuk melunasi hutang; ahli waris tidak wajib menanggung kekurangannya dari harta pribadi.');
  const afterHutang = afterJenazah - hutang;
  const wasiatMaks = Math.floor(afterHutang / 3);
  const wasiatDiminta = n(e.wasiat);
  const wasiatDipakai = Math.min(wasiatDiminta, wasiatMaks);
  if (wasiatDiminta > wasiatMaks) warnings.push(`Wasiat melebihi 1/3 harta setelah hutang. Yang dihitung hanya ${formatCurrency(wasiatMaks)}; kelebihannya hanya sah bila disetujui seluruh ahli waris (HR. Al-Bukhari no. 2742, Muslim no. 1628).`);
  if (wasiatDipakai > 0) warnings.push('Wasiat tidak boleh untuk ahli waris kecuali disetujui ahli waris lainnya (HR. Abu Dawud no. 2870, At-Tirmidzi no. 2120).');
  return {
    estate: {
      harta, hartaBersama: hb, bagianPasanganDariHartaBersama: bagianPasangan, tirkah,
      biayaJenazah: jenazah, hutang, wasiatDiminta, wasiatMaks, wasiatDipakai,
      netHarta: afterHutang - wasiatDipakai,
    },
    warnings,
  };
}

/** Bagi harta bersih ke tiap orang dengan pembulatan sisa terbesar supaya totalnya pas. */
function allocate(net: number, slots: { key: string; frac: Frac }[]): Map<string, number> {
  const raw = slots.map(s => ({ key: s.key, exact: (net * s.frac.n) / s.frac.d }));
  const out = new Map<string, number>();
  let used = 0;
  raw.forEach(r => {
    const f = Math.floor(r.exact + 1e-9);
    out.set(r.key, f);
    used += f;
  });
  let left = net - used;
  const order = [...raw].sort((a, b) => (b.exact - Math.floor(b.exact + 1e-9)) - (a.exact - Math.floor(a.exact + 1e-9)));
  for (let i = 0; left > 0 && i < order.length; i++, left--) out.set(order[i].key, out.get(order[i].key)! + 1);
  return out;
}

export function calculateInheritance(input: CalculationInput): CalculationResult {
  const adaPasangan = (input.heirs.suami ?? 0) > 0 || (input.heirs.istri ?? 0) > 0;
  const { estate, warnings: estateWarnings } = computeEstate(input, adaPasangan);
  const core = computeShares(input.heirs, input.opinions);
  const net = estate.netHarta;

  const slots: { key: string; frac: Frac }[] = [];
  core.rows.forEach(r => {
    for (let i = 0; i < r.count; i++) if (!isZero(r.perPerson)) slots.push({ key: `${r.type}#${i}`, frac: r.perPerson });
  });
  if (!isZero(core.baitulMal)) slots.push({ key: 'baitulmal', frac: core.baitulMal });
  const alloc = allocate(net, slots);

  const results: HeirResult[] = core.rows.map(r => {
    let amount = 0;
    let first = 0;
    for (let i = 0; i < r.count; i++) {
      const a = alloc.get(`${r.type}#${i}`) ?? 0;
      if (i === 0) first = a;
      amount += a;
    }
    return {
      type: r.type, label: HEIR_LABELS[r.type], count: r.count, status: r.status, basis: r.basis,
      share: r.share, perPerson: r.perPerson, percentage: toNumber(r.share) * 100,
      amount, amountPerPerson: first, dalil: r.dalil, note: r.note,
    };
  });

  return {
    version: 2,
    id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()),
    date: new Date().toISOString(),
    input,
    estate,
    netHarta: net,
    results,
    asalMasalah: core.asalMasalah,
    asalAkhir: core.asalAkhir,
    isAul: core.isAul,
    aulTo: core.aulTo,
    isRadd: core.isRadd,
    specialCase: core.specialCase,
    baitulMal: core.baitulMal,
    baitulMalAmount: alloc.get('baitulmal') ?? 0,
    steps: core.steps,
    warnings: [...estateWarnings, ...core.warnings],
    errors: core.errors,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const STATUS_LABEL: Record<HeirStatus, string> = {
  fardh: 'Ashabul furudh',
  ashabah: 'Ashabah',
  fardh_ashabah: 'Furudh + ashabah',
  terhijab: 'Terhalang',
  tidak_dapat: 'Tidak kebagian',
};
