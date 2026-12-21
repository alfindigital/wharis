import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const BUILD_ID = new Date().toISOString();
// Jumlah kasus uji faraidh dihitung dari berkas tes, supaya angka di UI tidak basi.
const TEST_CASES = (fs.readFileSync(path.join(root, 'src/test/faraid.test.ts'), 'utf8').match(/^\s*it\(/gm) ?? []).length;

// Output statis. Halaman React dirender di server lalu dihidrasi sebagai island.
// format 'file' + trailingSlash 'never' menghasilkan /panduan.html yang disajikan di /panduan.
export default defineConfig({
  site: 'https://wharis.web.id',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: {
    define: {
      __APP_BUILD_ID__: JSON.stringify(BUILD_ID),
      __TEST_CASES__: JSON.stringify(TEST_CASES),
    },
    resolve: { alias: { '@': path.join(root, 'src') } },
  },
});
