import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.tsx';
import './index.css';

// Aset ber-hash + index.html tanpa cache (default Cloudflare Pages) sudah menjamin
// pengunjung selalu mendapat versi terbaru; tidak perlu reload paksa atau service worker.
createRoot(document.getElementById('root')!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>,
);
