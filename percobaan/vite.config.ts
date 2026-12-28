// Bangun halaman percobaan: kode layar dan fungsi server yang sama, dengan pintu ke luar (Supabase, AI, Google, alamat) ditiru.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

const akar = path.resolve(__dirname, "..");
const sini = (f: string) => path.resolve(__dirname, f);
const uji = (f: string) => path.resolve(akar, "supabase/functions/_uji", f);

export default defineConfig({
  root: __dirname,
  base: "./",
  publicDir: path.resolve(akar, "public"),
  css: { postcss: akar },
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify("https://percobaan.invalid"),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify("percobaan"),
    "import.meta.env.VITE_API_BASE_URL": JSON.stringify(""),
  },
  plugins: [
    {
      name: "tanpa-alamat",
      enforce: "pre",
      transform(kode, id) {
        // Halaman artifact tidak punya alamat sendiri per layar, jadi perute aplikasi diganti perute di memori.
        if (id.endsWith("/src/App.tsx")) {
          return kode.replace('import { BrowserRouter, Routes', 'import { RuterPercobaan as BrowserRouter } from "/ruter.tsx";\nimport { Routes');
        }
        const fungsi = /supabase\/functions\/([a-z-]+)\/index\.ts$/.exec(id)?.[1];
        if (fungsi) return kode.replace(/^(Deno\.)?serve\(/m, `((globalThis as any).FUNGSI ??= {})["${fungsi}"] = (`);
      },
    },
    react(),
    {
      name: "skrip-biasa",
      enforce: "post",
      // Skrip biasa, bukan modul: tidak bergantung pada izin lintas asal di tempat halaman dipasang.
      transformIndexHtml: (html) => html.replace('type="module" crossorigin', "defer").replace('rel="stylesheet" crossorigin', 'rel="stylesheet"'),
    },
  ],
  resolve: {
    alias: [
      { find: "https://deno.land/std@0.168.0/http/server.ts", replacement: uji("stub_serve.ts") },
      { find: "https://esm.sh/@supabase/supabase-js@2.45.4", replacement: uji("stub_supabase.ts") },
      { find: /^@\/integrations\/supabase\/client$/, replacement: sini("klien.ts") },
      { find: /^\.\.\/supabase\/client$/, replacement: sini("klien.ts") },
      { find: /^@\/integrations\/lovable(\/index)?$/, replacement: sini("google.ts") },
      { find: "@/lib/alamat", replacement: sini("alamat.ts") },
      { find: "@", replacement: path.resolve(akar, "src") },
    ],
  },
  build: { outDir: sini("dist"), emptyOutDir: true, target: "es2022", rollupOptions: { output: { format: "iife", inlineDynamicImports: true, entryFileNames: "sulu.js", assetFileNames: "[name][extname]" } } },
});
