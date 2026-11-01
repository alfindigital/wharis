import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import PageShell from '@/components/PageShell';
import SEO from '@/components/SEO';
import ResultView from '@/components/ResultView';
import { getHistory, deleteCalculation } from '@/lib/storage';
import { formatCurrency, CalculationResult } from '@/lib/inheritance';

const seo = (
  <SEO
    title="Riwayat Perhitungan Waris — WHARIS"
    description="Daftar riwayat perhitungan pembagian waris yang tersimpan di perangkat Anda."
    path="/riwayat"
  />
);

export default function Riwayat() {
  const [history, setHistory] = useState(getHistory);
  const [expanded, setExpanded] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    deleteCalculation(id);
    setHistory(getHistory());
  };

  if (history.length === 0) {
    return (
      <PageShell title="WHARIS" headingSr="Riwayat Perhitungan Waris — WHARIS">
        {seo}
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <p className="text-sm">Belum ada riwayat perhitungan</p>
          <p className="text-xs mt-1">Hasil hitungan tersimpan otomatis di perangkat ini.</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title="WHARIS" headingSr="Riwayat Perhitungan Waris — WHARIS">
      {seo}
      <h2 className="sr-only">Daftar Riwayat Perhitungan</h2>
      <div className="space-y-3">
        {history.map((item: CalculationResult) => {
          const open = expanded === item.id;
          const penerima = item.results.filter(r => r.amount > 0).length;
          return (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <button
                    type="button"
                    className="flex-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                    onClick={() => setExpanded(open ? null : item.id)}
                    aria-expanded={open}
                  >
                    <p className="text-sm font-semibold">
                      {new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Dibagi {formatCurrency(item.netHarta)} · {penerima} penerima{item.specialCase ? ` · ${item.specialCase}` : ''}
                    </p>
                  </button>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setExpanded(open ? null : item.id)} aria-label={open ? 'Tutup detail' : 'Buka detail'}>
                      {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(item.id)} aria-label="Hapus riwayat ini">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {open && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <Separator />
                    <ResultView result={item} />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </PageShell>
  );
}
