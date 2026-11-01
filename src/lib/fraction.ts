// Pecahan eksak untuk hitungan faraidh. Disimpan sebagai objek biasa {n, d}
// supaya aman diserialisasi ke riwayat (localStorage).

export interface Frac {
  n: number;
  d: number;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export function fr(n: number, d = 1): Frac {
  if (d === 0) throw new Error('Penyebut nol');
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

export const ZERO = fr(0);
export const ONE = fr(1);

export const add = (a: Frac, b: Frac) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Frac, b: Frac) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Frac, b: Frac) => fr(a.n * b.n, a.d * b.d);
export const div = (a: Frac, b: Frac) => fr(a.n * b.d, a.d * b.n);
export const cmp = (a: Frac, b: Frac) => a.n * b.d - b.n * a.d;
export const isZero = (a: Frac) => a.n === 0;
export const sum = (xs: Frac[]) => xs.reduce(add, ZERO);
export const max = (...xs: Frac[]) => xs.reduce((m, x) => (cmp(x, m) > 0 ? x : m));
export const toNumber = (a: Frac) => a.n / a.d;
export const eq = (a: Frac, b: Frac) => cmp(a, b) === 0;

export function show(a: Frac): string {
  if (a.n === 0) return '0';
  if (a.d === 1) return String(a.n);
  return `${a.n}/${a.d}`;
}
