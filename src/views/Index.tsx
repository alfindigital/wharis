import { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import {
  Plus, Minus, RotateCcw, FileDown, Image, Copy, Wallet, Users, Calculator, BookOpen, X,
  ChevronDown, ChevronUp, HelpCircle, Scale, BadgeCheck,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import PageShell from '@/components/PageShell';
import SEO from '@/components/SEO';
import MoneyInput from '@/components/MoneyInput';
import ResultView, { buildResultText, OpinionNote } from '@/components/ResultView';
import {
  calculateInheritance, computeEstate, formatCurrency, HEIR_CATEGORIES, HEIR_DEF,
  HeirType, CalculationResult, Opinions, DEFAULT_OPINIONS,
} from '@/lib/inheritance';
import { saveCalculation, getOpinions, saveOpinions } from '@/lib/storage';
import { cn } from '@/lib/utils';

const OPINION_FIELDS: {
  key: keyof Opinions;
  title: string;
  options: { value: string; label: string; desc: string }[];
}[] = [
  {
    key: 'kakekSaudara',
    title: 'Kakek bersama saudara kandung/seayah',
    options: [
      { value: 'jumhur', label: 'Berbagi (jumhur)', desc: "Zaid bin Tsabit; Syafi'i, Maliki, Hanbali. Kakek ambil yang terbaik: muqasamah, 1/3, atau 1/6." },
      { value: 'hanafi', label: 'Kakek menghalangi saudara', desc: 'Abu Bakar, Ibnu Abbas; Abu Hanifah. Kakek seperti ayah.' },
    ],
  },
  {
    key: 'musytarakah',
    title: 'Kasus Musytarakah (suami, ibu, 2+ saudara seibu, saudara kandung)',
    options: [
      { value: 'berbagi', label: 'Saudara kandung ikut berbagi 1/3', desc: "Keputusan Umar; Syafi'i, Maliki." },
      { value: 'tidak', label: 'Saudara kandung tidak dapat', desc: 'Ali; Hanafi, Hanbali.' },
    ],
  },
  {
    key: 'raddPasangan',
    title: 'Sisa harta bila ahli waris hanya suami/istri',
    options: [
      { value: 'ya', label: 'Dikembalikan ke pasangan', desc: "Fatwa muta'akhkhirin; praktik KHI." },
      { value: 'tidak', label: 'Ke dzawil arham / baitul mal', desc: 'Pendapat klasik jumhur.' },
    ],
  },
];

export default function Index() {
  const { toast } = useToast();
  const resultRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const [harta, setHarta] = useState(0);
  const [hartaBersama, setHartaBersama] = useState(0);
  const [biayaJenazah, setBiayaJenazah] = useState(0);
  const [hutang, setHutang] = useState(0);
  const [wasiat, setWasiat] = useState(0);
  const [selected, setSelected] = useState<Map<HeirType, number>>(new Map());
  const [opinions, setOpinions] = useState<Opinions>(getOpinions);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [showMore, setShowMore] = useState(false);
  const [showOpinions, setShowOpinions] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingJpg, setExportingJpg] = useState(false);

  useEffect(() => saveOpinions(opinions), [opinions]);

  const adaPasangan = selected.has('suami') || selected.has('istri');
  const { estate } = computeEstate({ harta, hartaBersama: adaPasangan ? hartaBersama : 0, biayaJenazah, hutang, wasiat }, adaPasangan);
  const primaryCats = HEIR_CATEGORIES.filter(c => c.primary);
  const secondaryCats = HEIR_CATEGORIES.filter(c => !c.primary);
  const hasSecondaryActive = secondaryCats.some(c => c.heirs.some(h => selected.has(h)));
  const totalPeople = Array.from(selected.values()).reduce((a, b) => a + b, 0);

  const toggleHeir = (type: HeirType) => {
    const next = new Map(selected);
    if (next.has(type)) next.delete(type);
    else {
      next.set(type, 1);
      // Pewaris hanya punya salah satu: suami (pewaris perempuan) atau istri (pewaris laki-laki).
      if (type === 'suami') next.delete('istri');
      if (type === 'istri') next.delete('suami');
    }
    setSelected(next);
  };

  const updateCount = (type: HeirType, delta: number) => {
    const next = new Map(selected);
    const v = Math.max(1, Math.min(HEIR_DEF[type].max, (next.get(type) || 1) + delta));
    next.set(type, v);
    setSelected(next);
  };

  const handleCalculate = () => {
    const res = calculateInheritance({
      harta,
      hartaBersama: adaPasangan ? hartaBersama : 0,
      biayaJenazah,
      hutang,
      wasiat,
      heirs: Object.fromEntries(selected),
      opinions,
    });
    if (res.errors.length) {
      toast({ title: 'Periksa lagi', description: res.errors.join(' '), variant: 'destructive' });
      return;
    }
    setResult(res);
    saveCalculation(res);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const handleReset = () => {
    setHarta(0);
    setHartaBersama(0);
    setBiayaJenazah(0);
    setHutang(0);
    setWasiat(0);
    setSelected(new Map());
    setResult(null);
    setTimeout(() => topRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleCopyText = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildResultText(result));
      toast({ title: 'Tersalin', description: 'Hasil perhitungan disalin.' });
    } catch {
      toast({ title: 'Gagal', description: 'Tidak dapat menyalin teks.', variant: 'destructive' });
    }
  };

  const capture = async () => {
    const html2canvas = (await import('html2canvas')).default;
    const bg = getComputedStyle(document.body).backgroundColor || '#ffffff';
    return html2canvas(resultRef.current!, { backgroundColor: bg, scale: 2 });
  };

  const handleSaveImage = async () => {
    if (!resultRef.current || exportingJpg) return;
    setExportingJpg(true);
    try {
      const canvas = await capture();
      const link = document.createElement('a');
      link.download = `waris-${Date.now()}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    } catch {
      toast({ title: 'Gagal', description: 'Tidak dapat menyimpan gambar.', variant: 'destructive' });
    } finally {
      setExportingJpg(false);
    }
  };

  const handleExportPDF = async () => {
    if (!resultRef.current || exportingPdf) return;
    setExportingPdf(true);
    try {
      const canvas = await capture();
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageW = 190;
      const pageH = 277;
      const pxPerMm = canvas.width / pageW;
      const sliceH = Math.floor(pageH * pxPerMm);
      // Potong per halaman A4 supaya hasil panjang tidak terpotong.
      for (let y = 0, page = 0; y < canvas.height; y += sliceH, page++) {
        const part = document.createElement('canvas');
        part.width = canvas.width;
        part.height = Math.min(sliceH, canvas.height - y);
        part.getContext('2d')!.drawImage(canvas, 0, y, canvas.width, part.height, 0, 0, canvas.width, part.height);
        if (page > 0) pdf.addPage();
        pdf.addImage(part.toDataURL('image/jpeg', 0.92), 'JPEG', 10, 10, pageW, part.height / pxPerMm);
      }
      pdf.save(`waris-${Date.now()}.pdf`);
    } catch {
      toast({ title: 'Gagal', description: 'Tidak dapat membuat PDF.', variant: 'destructive' });
    } finally {
      setExportingPdf(false);
    }
  };

  const canCalculate = harta + hartaBersama > 0 && selected.size > 0;

  return (
    <PageShell title="WHARIS" headingSr="WHARIS — Kalkulator Waris Islam (Faraidh)">
      <SEO
        title="WHARIS — Kalkulator Waris Islam (Faraidh) Lengkap & Terperinci"
        description="Hitung pembagian waris Islam sesuai Al-Qur'an, Sunnah, dan ijma': 23 jenis ahli waris, hijab, 'aul, radd, Umariyatain, Musytarakah, Akdariyah, kakek bersama saudara. Lengkap dengan dalil dan langkah hitung."
        path="/"
      />
      <div ref={topRef} />

      <div className="mb-3 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
        <BadgeCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Hitungan pecahan eksak dengan asal masalah, 'aul, radd, dan tashih. Diuji dengan {__TEST_CASES__} kasus baku kitab faraidh.
          Tiap bagian disertai dalil yang bisa diklik ke sumbernya. Semua data tetap di perangkatmu.
        </p>
      </div>

      {/* Harta */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <h2 className="font-brand text-base font-semibold flex items-center gap-2 text-foreground">
            <Wallet className="h-4 w-4 text-primary" /> Harta Peninggalan
          </h2>
          <div>
            <Label htmlFor="harta" className="text-xs">Harta milik almarhum/almarhumah</Label>
            <MoneyInput id="harta" value={harta} onChange={setHarta} />
          </div>
          {adaPasangan && (
            <div>
              <div className="flex items-center gap-1">
                <Label htmlFor="hartaBersama" className="text-xs">Harta bersama dengan pasangan (opsional)</Label>
                <Tooltip>
                  <TooltipTrigger asChild><HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[260px] text-xs">
                    Harta yang diperoleh bersama selama menikah (gono-gini). Separuhnya milik pasangan yang masih hidup dan tidak ikut diwariskan (KHI Pasal 96). Kosongkan bila harta sudah dipisah.
                  </TooltipContent>
                </Tooltip>
              </div>
              <MoneyInput id="hartaBersama" value={hartaBersama} onChange={setHartaBersama} />
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <div className="flex h-4 items-center"><Label htmlFor="jenazah" className="text-xs">Biaya jenazah</Label></div>
              <MoneyInput id="jenazah" value={biayaJenazah} onChange={setBiayaJenazah} />
            </div>
            <div>
              <div className="flex h-4 items-center"><Label htmlFor="hutang" className="text-xs">Hutang</Label></div>
              <MoneyInput id="hutang" value={hutang} onChange={setHutang} />
            </div>
            <div>
              <div className="flex h-4 items-center gap-1">
                <Label htmlFor="wasiat" className="text-xs">Wasiat</Label>
                <Tooltip>
                  <TooltipTrigger asChild><HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[260px] text-xs">
                    Wasiat paling banyak 1/3 harta setelah hutang, dan tidak untuk ahli waris kecuali disetujui ahli waris lain. Kelebihannya otomatis tidak dihitung.
                  </TooltipContent>
                </Tooltip>
              </div>
              <MoneyInput id="wasiat" value={wasiat} onChange={setWasiat} />
            </div>
          </div>
          {harta + hartaBersama > 0 && (
            <p className="text-xs text-primary font-semibold">Harta yang dibagi: {formatCurrency(estate.netHarta)}</p>
          )}
        </CardContent>
      </Card>

      {/* Ahli waris */}
      <Card className="mt-3">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-brand text-base font-semibold flex items-center gap-2 text-foreground">
              <Users className="h-4 w-4 text-primary" /> Ahli Waris yang Masih Hidup
            </h2>
            {selected.size > 0 && (
              <span className="text-[11px] text-muted-foreground">{selected.size} jenis · {totalPeople} orang</span>
            )}
          </div>

          {[...primaryCats, ...(showMore || hasSecondaryActive ? secondaryCats : [])].map(cat => (
            <div key={cat.label}>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">{cat.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {cat.heirs.map(type => {
                  const def = HEIR_DEF[type];
                  const active = selected.has(type);
                  const count = selected.get(type) || 0;
                  if (!active) {
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleHeir(type)}
                        title={def.hint}
                        aria-label={`Tambah ${def.label} (${def.hint})`}
                        className="rounded-lg border border-border bg-card px-3 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 text-left"
                        style={{ flexGrow: 0.6, flexBasis: '120px', minHeight: 44 }}
                      >
                        {def.label}
                      </button>
                    );
                  }
                  return (
                    <div
                      key={type}
                      className="relative flex items-center gap-2 rounded-lg border border-primary bg-primary px-2 py-2 text-primary-foreground shadow-sm"
                      style={{ flexGrow: 1 + count * 0.3, flexBasis: '150px', minHeight: 60 }}
                    >
                      {def.max > 1 && (
                        <button
                          type="button"
                          onClick={() => updateCount(type, -1)}
                          disabled={count <= 1}
                          aria-label={`Kurangi ${def.label}`}
                          className="h-7 w-7 rounded-md bg-primary-foreground/15 hover:bg-primary-foreground/25 disabled:opacity-40 flex items-center justify-center shrink-0"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                      )}
                      <div className="flex-1 min-w-0 text-center">
                        <p className="text-[11px] leading-tight opacity-90">{def.label}</p>
                        <p className="font-bold text-base leading-tight tabular-nums">{count}</p>
                      </div>
                      {def.max > 1 && (
                        <button
                          type="button"
                          onClick={() => updateCount(type, 1)}
                          disabled={count >= def.max}
                          aria-label={`Tambah ${def.label}`}
                          className="h-7 w-7 rounded-md bg-primary-foreground/15 hover:bg-primary-foreground/25 disabled:opacity-40 flex items-center justify-center shrink-0"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleHeir(type)}
                        aria-label={`Hapus ${def.label}`}
                        className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-background text-foreground border border-border shadow flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {!hasSecondaryActive && (
            <button
              type="button"
              onClick={() => setShowMore(v => !v)}
              className="w-full text-xs text-muted-foreground hover:text-primary flex items-center justify-center gap-1 py-1.5 border-t border-border/60 mt-2"
            >
              {showMore
                ? <><ChevronUp className="h-3 w-3" /> Sembunyikan kerabat lain</>
                : <><ChevronDown className="h-3 w-3" /> Kerabat lain: cucu, kakek/nenek, saudara, keponakan, paman, sepupu</>}
            </button>
          )}
          <p className="text-[11px] text-muted-foreground">
            Pilih semua kerabat yang masih hidup saat pewaris wafat, termasuk yang menurutmu terhalang. Aplikasi akan menentukan siapa yang mendapat bagian.
          </p>
        </CardContent>
      </Card>

      {/* Pendapat fiqih */}
      <Card className="mt-3">
        <CardContent className="p-4">
          <button type="button" onClick={() => setShowOpinions(v => !v)} className="w-full flex items-center justify-between text-left">
            <span className="font-brand text-base font-semibold flex items-center gap-2 text-foreground">
              <Scale className="h-4 w-4 text-primary" /> Pendapat Fiqih
            </span>
            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
              {JSON.stringify(opinions) === JSON.stringify(DEFAULT_OPINIONS) ? 'Bawaan jumhur' : 'Diubah'}
              {showOpinions ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </span>
          </button>
          {showOpinions && (
            <div className="mt-3 space-y-4">
              <OpinionNote />
              {OPINION_FIELDS.map(f => (
                <div key={f.key}>
                  <p className="text-xs font-semibold mb-2">{f.title}</p>
                  <RadioGroup
                    value={opinions[f.key]}
                    onValueChange={v => setOpinions(o => ({ ...o, [f.key]: v }))}
                    className="gap-2"
                  >
                    {f.options.map(o => (
                      <Label
                        key={o.value}
                        htmlFor={`${f.key}-${o.value}`}
                        className={cn('flex items-start gap-2 rounded-lg border p-2.5 cursor-pointer font-normal', opinions[f.key] === o.value && 'border-primary bg-primary/5')}
                      >
                        <RadioGroupItem id={`${f.key}-${o.value}`} value={o.value} className="mt-0.5" />
                        <span>
                          <span className="block text-xs font-medium">{o.label}</span>
                          <span className="block text-[11px] text-muted-foreground">{o.desc}</span>
                        </span>
                      </Label>
                    ))}
                  </RadioGroup>
                </div>
              ))}
              <Button variant="ghost" size="sm" className="text-xs" onClick={() => setOpinions(DEFAULT_OPINIONS)}>
                Kembalikan ke bawaan
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* CTA */}
      <div className="sticky bottom-20 z-40 mt-3">
        <Card className={cn('border-primary/40 shadow-xl backdrop-blur-md', canCalculate ? 'bg-primary/15' : 'bg-muted/80')}>
          <CardContent className="p-3 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Harta yang dibagi</span>
              <span className="font-semibold text-primary tabular-nums">{formatCurrency(estate.netHarta)}</span>
            </div>
            <Button className="w-full font-semibold" disabled={!canCalculate} onClick={handleCalculate}>
              <Calculator className="h-4 w-4 mr-2" />
              {canCalculate ? `Hitung Pembagian · ${totalPeople} ahli waris` : 'Isi harta dan pilih ahli waris'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {result && (
        <div className="mt-4 space-y-3">
          <Separator />
          <div ref={resultRef} className="space-y-3 bg-background pt-1">
            <h2 className="font-brand text-lg font-semibold flex items-center gap-2 text-foreground">
              <BookOpen className="h-4 w-4 text-primary" /> Hasil Pembagian
            </h2>
            <ResultView result={result} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={exportingPdf}>
              <FileDown className="h-4 w-4 mr-1" /> {exportingPdf ? '…' : 'PDF'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleSaveImage} disabled={exportingJpg}>
              <Image className="h-4 w-4 mr-1" /> {exportingJpg ? '…' : 'JPG'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopyText}>
              <Copy className="h-4 w-4 mr-1" /> Salin
            </Button>
          </div>
          <Button variant="outline" className="w-full" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-1" /> Hitung Ulang
          </Button>
        </div>
      )}

      <div className="h-4" />
    </PageShell>
  );
}
