import { useEffect, useState } from 'react';
import { BrowserRouter, StaticRouter } from 'react-router-dom';
import App from '@/App';
import { hydration } from '@/lib/hydration';

// Dipakai sebagai island Astro (client:load). Di server: StaticRouter pada path halaman
// sehingga HTML berisi konten sebenarnya. Di klien: BrowserRouter seperti sebelumnya.
export default function AppRoot({ path }: { path: string }) {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    document.documentElement.classList.add('hydrated');
    // Hidrasi selesai: buka pembacaan localStorage lalu buat ulang halaman agar
    // riwayat/opini/tema tersimpan terbaca (state awal halaman membacanya saat mount).
    if (hydration.pending) {
      hydration.pending = false;
      // Tema dibaca ulang lewat event (tanpa remount). Hanya halaman yang state awalnya
      // membaca localStorage (opini di beranda, riwayat) dibuat ulang; panduan tidak,
      // supaya akordeonnya tidak beranimasi dua kali (CLS).
      window.dispatchEvent(new Event('theme-change'));
      if (path === '/' || path === '/riwayat' || path === '/pengaturan') setVersion(1);
    }
  }, [path]);

  const Router = typeof window === 'undefined' ? StaticRouter : BrowserRouter;
  const props = typeof window === 'undefined' ? { location: path } : {};
  return (
    <Router {...props}>
      <App key={version} />
    </Router>
  );
}
