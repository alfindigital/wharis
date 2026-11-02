import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

const BUILD_ID = new Date().toISOString();

// Jumlah kasus uji faraidh dihitung dari berkas tes, supaya angka di UI tidak basi.
const TEST_CASES = (fs.readFileSync(path.resolve(__dirname, "src/test/faraid.test.ts"), "utf8").match(/^\s*it\(/gm) ?? []).length;

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  define: {
    __APP_BUILD_ID__: JSON.stringify(BUILD_ID),
    __TEST_CASES__: JSON.stringify(TEST_CASES),
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));
