import { hydration } from './hydration';
import { CalculationResult, DEFAULT_OPINIONS, Opinions } from './inheritance';

// v2: format hasil berubah (pecahan eksak, rincian harta). Riwayat v1 tidak dibaca lagi.
const STORAGE_KEY = 'wharis-history-v2';
const LEGACY_STORAGE_KEY = 'waris-islam-history';
const OPINIONS_KEY = 'wharis-opinions';

export function getHistory(): CalculationResult[] {
  if (hydration.pending) return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const list = data ? (JSON.parse(data) as CalculationResult[]) : [];
    return list.filter(x => x && x.version === 2);
  } catch {
    return [];
  }
}

export function saveCalculation(result: CalculationResult): void {
  try {
    const history = getHistory();
    history.unshift(result);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 50)));
  } catch {
    // penyimpanan penuh/diblokir: hasil tetap tampil, hanya tidak masuk riwayat
  }
}

export function deleteCalculation(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getHistory().filter(h => h.id !== id)));
  } catch {
    // abaikan
  }
}

export function clearHistory(): boolean {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function getOpinions(): Opinions {
  if (hydration.pending) return DEFAULT_OPINIONS;
  try {
    const raw = localStorage.getItem(OPINIONS_KEY);
    return raw ? { ...DEFAULT_OPINIONS, ...JSON.parse(raw) } : DEFAULT_OPINIONS;
  } catch {
    return DEFAULT_OPINIONS;
  }
}

export function saveOpinions(o: Opinions): void {
  // Saat hidrasi state masih bawaan; jangan timpa pilihan tersimpan sebelum dibaca.
  if (hydration.pending) return;
  try {
    localStorage.setItem(OPINIONS_KEY, JSON.stringify(o));
  } catch {
    // abaikan
  }
}
