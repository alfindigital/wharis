import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertTriangle, ListOrdered, Scale, ShieldAlert, Info } from 'lucide-react';
import {
  CalculationResult, formatCurrency, HEIR_LABELS, STATUS_LABEL, HeirResult,
} from '@/lib/inheritance';
import { show, isZero } from '@/lib/fraction';
import { cn } from '@/lib/utils';
import { Cited } from '@/lib/citations';

const pct = (n: number) => `${n.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`;

export function buildResultText(res: CalculationResult): string {
  const e = res.estate;
  const lines: string[] = [];
  lines.push('HASIL PERHITUNGAN WARIS (FARAIDH)');
  lines.push(new Date(res.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
  lines.push('');
  lines.push(`Harta peninggalan: ${formatCurrency(e.harta)}`);
  if (e.hartaBersama) lines.push(`Harta bersama: ${formatCurrency(e.hartaBersama)} (separuh untuk pasangan: ${formatCurrency(e.bagianPasanganDariHartaBersama)})`);
  if (e.biayaJenazah) lines.push(`Biaya jenazah: -${formatCurrency(e.biayaJenazah)}`);
  if (e.hutang) lines.push(`Hutang: -${formatCurrency(e.hutang)}`);
  if (e.wasiatDipakai) lines.push(`Wasiat: -${formatCurrency(e.wasiatDipakai)}`);
  lines.push(`Harta yang dibagi: ${formatCurrency(res.netHarta)}`);
  if (res.specialCase) lines.push(`Kasus khusus: ${res.specialCase}`);
  if (res.isAul) lines.push(`'Aul${res.aulTo ? ` (asal masalah ${res.asalMasalah} → ${res.aulTo})` : ''}`);
  if (res.isRadd) lines.push('Radd (sisa dikembalikan)');
  lines.push('');
  lines.push('--- Pembagian ---');
  res.results.filter(r => !isZero(r.share)).forEach(r => {
    lines.push(`${r.label}${r.count > 1 ? ` (${r.count} orang)` : ''}: ${show(r.share)} = ${formatCurrency(r.amount)}`);
    if (r.count > 1) lines.push(`   per orang ${show(r.perPerson)} = ${formatCurrency(r.amountPerPerson)}`);
  });
  const none = res.results.filter(r => isZero(r.share));
  if (none.length) {
    lines.push('');
    lines.push('--- Tidak mendapat bagian ---');
    none.forEach(r => lines.push(`${r.label}: ${r.note ?? '-'}`));
  }
  if (res.baitulMalAmount) lines.push(`\nDzawil arham / baitul mal: ${formatCurrency(res.baitulMalAmount)}`);
  lines.push('');
  lines.push('Dihitung dengan wharis.web.id — alat bantu, bukan fatwa atau penetapan pengadilan.');
  return lines.join('\n');
}

function Row({ label, value, minus, strong }: { label: string; value: number; minus?: boolean; strong?: boolean }) {
  return (
    <div className={cn('flex justify-between text-xs', strong && 'text-sm font-semibold text-foreground')}>
      <span className={strong ? '' : 'text-muted-foreground'}>{label}</span>
      <span className="tabular-nums">{minus ? '−' : ''}{formatCurrency(value)}</span>
    </div>
  );
}

function HeirCard({ r }: { r: HeirResult }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-sm">{r.label}{r.count > 1 ? ` · ${r.count} orang` : ''}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="text-[10px] font-medium">{STATUS_LABEL[r.status]}</Badge>
              <span className="text-[11px] text-muted-foreground">Dasar: {r.basis}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-primary text-sm tabular-nums">{formatCurrency(r.amount)}</p>
            <p className="text-[11px] text-muted-foreground tabular-nums">{show(r.share)} · {pct(r.percentage)}</p>
          </div>
        </div>
        {r.count > 1 && (
          <p className="mt-2 text-xs text-muted-foreground tabular-nums">
            Per orang: <span className="text-foreground font-medium">{show(r.perPerson)}</span> = {formatCurrency(r.amountPerPerson)}
          </p>
        )}
        {r.dalil.length > 0 && (
          <>
            <Separator className="my-2" />
            <ul className="space-y-1">
              {r.dalil.map(d => (
                <li key={d} className="text-[11px] text-muted-foreground leading-relaxed"><Cited text={d} /></li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResultView({ result }: { result: CalculationResult }) {
  const e = result.estate;
  const gets = result.results.filter(r => !isZero(r.share));
  const none = result.results.filter(r => isZero(r.share));

  return (
    <div className="space-y-3">
      {/* Harta */}
      <Card>
        <CardContent className="p-4 space-y-1.5">
          <Row label="Harta peninggalan" value={e.harta} />
          {e.hartaBersama > 0 && <Row label="Harta bersama (gono-gini)" value={e.hartaBersama} />}
          {e.bagianPasanganDariHartaBersama > 0 && <Row label="Separuh harta bersama milik pasangan" value={e.bagianPasanganDariHartaBersama} minus />}
          {e.biayaJenazah > 0 && <Row label="Biaya pengurusan jenazah" value={e.biayaJenazah} minus />}
          {e.hutang > 0 && <Row label="Pelunasan hutang" value={e.hutang} minus />}
          {e.wasiatDipakai > 0 && <Row label="Wasiat (maks. 1/3)" value={e.wasiatDipakai} minus />}
          <Separator className="my-1" />
          <Row label="Harta yang dibagi ke ahli waris" value={result.netHarta} strong />
        </CardContent>
      </Card>

      <div className="flex gap-1.5 flex-wrap">
        {result.asalMasalah && <Badge variant="outline">Asal masalah {result.asalMasalah}</Badge>}
        {result.isAul && <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 gap-1"><Scale className="h-3 w-3" /> 'Aul{result.aulTo ? ` → ${result.aulTo}` : ''}</Badge>}
        {result.isRadd && <Badge className="bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30">Radd</Badge>}
        {result.specialCase && <Badge className="bg-primary/10 text-primary border-primary/20">{result.specialCase}</Badge>}
        {result.asalAkhir > 1 && result.asalAkhir !== (result.aulTo ?? result.asalMasalah) && (
          <Badge variant="outline">Tashih {result.asalAkhir}</Badge>
        )}
      </div>

      {/* Ringkasan */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left font-medium px-3 py-2">Ahli waris</th>
                <th className="text-right font-medium px-2 py-2">Bagian</th>
                <th className="text-right font-medium px-3 py-2">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {gets.map(r => (
                <tr key={r.type} className="border-b last:border-0">
                  <td className="px-3 py-2">{r.label}{r.count > 1 ? ` (${r.count})` : ''}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{show(r.share)}</td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold">{formatCurrency(r.amount)}</td>
                </tr>
              ))}
              {result.baitulMalAmount > 0 && (
                <tr>
                  <td className="px-3 py-2">Dzawil arham / baitul mal</td>
                  <td className="px-2 py-2 text-right tabular-nums">{show(result.baitulMal)}</td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold">{formatCurrency(result.baitulMalAmount)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <p className="text-xs font-semibold text-muted-foreground pt-1">Rincian & dalil</p>
      {gets.map(r => <HeirCard key={r.type} r={r} />)}

      {result.baitulMalAmount > 0 && (
        <Card className="border-primary/30">
          <CardContent className="p-4">
            <div className="flex justify-between text-sm font-semibold">
              <span>Dzawil arham / baitul mal</span>
              <span className="tabular-nums">{formatCurrency(result.baitulMalAmount)}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{show(result.baitulMal)} harta tidak punya penerima di antara ahli waris yang dipilih.</p>
          </CardContent>
        </Card>
      )}

      {none.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-1.5">Tidak mendapat bagian</p>
          <div className="space-y-1.5">
            {none.map(r => (
              <div key={r.type} className="rounded-lg border border-dashed px-3 py-2">
                <p className="text-sm font-medium">{HEIR_LABELS[r.type]}{r.count > 1 ? ` · ${r.count} orang` : ''}</p>
                <p className="text-xs text-muted-foreground">{r.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.steps.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold flex items-center gap-2 mb-2"><ListOrdered className="h-4 w-4 text-primary" /> Cara menghitung</p>
            <ol className="list-decimal pl-5 space-y-1.5">
              {result.steps.map(s => <li key={s} className="text-xs text-muted-foreground leading-relaxed">{s}</li>)}
            </ol>
          </CardContent>
        </Card>
      )}

      {result.warnings.length > 0 && (
        <Card className="border-amber-500/40">
          <CardContent className="p-4 space-y-1.5">
            <p className="text-sm font-semibold flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-600" /> Perlu diperhatikan</p>
            {result.warnings.map(w => <p key={w} className="text-xs text-muted-foreground leading-relaxed">{w}</p>)}
          </CardContent>
        </Card>
      )}

      <div className="rounded-lg bg-muted/60 p-3 flex gap-2">
        <ShieldAlert className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Hitungan ini mengikuti pendapat jumhur ulama (mazhab Syafi'i sebagai bawaan) dan pilihan pendapat di atas.
          Hasilnya alat bantu, bukan fatwa. Pastikan syarat waris terpenuhi (ahli waris beragama Islam dan bukan pembunuh pewaris),
          lalu konsultasikan dengan ustadz/ahli faraidh. Untuk penetapan resmi atau sengketa, ajukan ke Pengadilan Agama
          (yang memakai Kompilasi Hukum Islam).
        </p>
      </div>
    </div>
  );
}

export function OpinionNote() {
  return (
    <p className="text-[11px] text-muted-foreground flex gap-1.5">
      <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" /> Pilihan ini hanya berpengaruh pada kasus yang memang diperselisihkan ulama.
    </p>
  );
}
