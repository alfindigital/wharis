import { Input } from '@/components/ui/input';

interface Props {
  id: string;
  value: number;
  onChange: (v: number) => void;
  placeholder?: string;
}

const fmt = new Intl.NumberFormat('id-ID');

/** Input rupiah dengan pemisah ribuan; nilai disimpan sebagai angka bulat. */
export default function MoneyInput({ id, value, onChange, placeholder = '0' }: Props) {
  return (
    <div className="relative mt-1">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">Rp</span>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={value ? fmt.format(value) : ''}
        onChange={e => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 15);
          onChange(digits ? Number(digits) : 0);
        }}
        className="pl-9 tabular-nums"
      />
    </div>
  );
}
