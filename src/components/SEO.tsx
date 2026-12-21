// Metadata (title, canonical, og, JSON-LD) kini dirender statis oleh Astro di <head>
// (src/layouts/Base.astro + src/lib/site.ts). Komponen ini dipertahankan sebagai no-op
// supaya halaman React tidak perlu diubah.
interface SEOProps {
  title: string;
  description: string;
  path: string;
  jsonLd?: object;
}

export default function SEO(_props: SEOProps) {
  return null;
}
