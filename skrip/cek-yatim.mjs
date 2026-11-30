#!/usr/bin/env node
// Penjaga anti-lupa (Gelombang 0, KEPUTUSAN Raihan 30 Nov 2026 17.06, pagar 1). Tanpa token AI, tanpa jaringan kecuali --tayang.
// Mencetak:
//   1) komponen dan halaman di src/ yang tidak diimpor dari mana pun (yatim);
//   2) flag di src/data/flags.ts yang masih false;
//   3) dengan --register <REGISTER_Sulu.json>: satu angka butir register yang belum tayang (register ada di luar repo publik);
//   4) dengan --tayang: penanda teks PR yang sudah digabung tetapi belum ada di bundel situs tayang (skrip/penanda-rilis.json).
// Gagal (exit 1) hanya bila ada yatim BARU yang belum tercatat di skrip/yatim-dikenal.json, supaya komponen tidak
// diam-diam tercabut lagi seperti PetaMedan.tsx (dipasang lalu dicabut 6 Jul 2026, yatim empat bulan tanpa alarm).
// Pakai: node skrip/cek-yatim.mjs [--register <path>] [--tayang] [--json]
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(AKAR, "src");
const argumen = process.argv.slice(2);
const ambil = (nama) => { const i = argumen.indexOf(nama); return i >= 0 ? argumen[i + 1] : null; };
const keluarJson = argumen.includes("--json");

function semuaBerkas(dir) {
  const hasil = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    const s = statSync(p);
    if (s.isDirectory()) hasil.push(...semuaBerkas(p));
    else if ([".ts", ".tsx"].includes(extname(p))) hasil.push(p);
  }
  return hasil;
}

const tanpaEkstensi = (p) => p.replace(/\.(tsx?|jsx?)$/, "");
const berkas = semuaBerkas(SRC);
const dikenal = new Set(berkas.map(tanpaEkstensi));

// Kumpulkan semua modul yang diimpor (statis, dinamis, re-export) dari berkas mana pun di src/.
const diimpor = new Set();
const POLA = /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;
for (const f of berkas) {
  const isi = readFileSync(f, "utf8");
  for (const m of isi.matchAll(POLA)) {
    const spes = m[1];
    let mutlak = null;
    if (spes.startsWith("@/")) mutlak = join(SRC, spes.slice(2));
    else if (spes.startsWith(".")) mutlak = resolve(dirname(f), spes);
    if (!mutlak) continue;
    const t = tanpaEkstensi(mutlak);
    if (dikenal.has(t)) diimpor.add(t);
    else if (dikenal.has(join(t, "index"))) diimpor.add(join(t, "index"));
  }
}

const TITIK_MASUK = new Set(["src/main", "src/App", "src/vite-env.d"].map((p) => join(AKAR, p)));
const calon = berkas
  .map(tanpaEkstensi)
  // src/components/ui = pustaka shadcn bawaan templat; komponen yang tak terpakai di sana wajar.
  .filter((p) => /\/src\/(components|pages)\//.test(p) && !/\/src\/components\/ui\//.test(p) && !/\.test$/.test(p) && !TITIK_MASUK.has(p));
const yatim = calon.filter((p) => !diimpor.has(p)).map((p) => relative(AKAR, p)).sort();

const jalurDikenal = join(AKAR, "skrip", "yatim-dikenal.json");
const daftarDikenal = existsSync(jalurDikenal) ? JSON.parse(readFileSync(jalurDikenal, "utf8")) : {};
const yatimBaru = yatim.filter((p) => !(p in daftarDikenal));

// Flag yang masih false.
const isiFlag = readFileSync(join(SRC, "data", "flags.ts"), "utf8");
const flagMati = [...isiFlag.matchAll(/export const ([A-Z0-9_]+)\s*=\s*false\b/g)].map((m) => m[1]);

// Register (opsional, berkas di luar repo).
let register = null;
const jalurRegister = ambil("--register");
if (jalurRegister) {
  const d = JSON.parse(readFileSync(jalurRegister, "utf8"));
  const baris = Array.isArray(d) ? d : d.kebutuhan ?? [];
  const STATUS_TERBUKA = new Set(["TERCAKUP", "DITUNDA", "CELAH"]);
  const KODE_SELESAI = new Set(["TAYANG", "DIGANTI"]);
  const terbuka = baris.filter((b) => STATUS_TERBUKA.has(b.status_jejak) && !KODE_SELESAI.has(b.status_kode));
  register = {
    total: baris.length,
    belum_tayang: terbuka.length,
    tanpa_status_kode: terbuka.filter((b) => !b.status_kode).length,
    contoh: terbuka.slice(0, 10).map((b) => b.id),
  };
}

// Rilis (opsional, butuh jaringan): penanda teks PR yang sudah digabung, dicari di bundel situs tayang.
let rilis = null;
if (argumen.includes("--tayang")) {
  const penanda = JSON.parse(readFileSync(join(AKAR, "skrip", "penanda-rilis.json"), "utf8"));
  const situs = penanda.situs;
  const html = await (await fetch(situs)).text();
  const js = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  let bundel = "";
  const antre = [...js];
  const dilihat = new Set();
  while (antre.length) {
    const p = antre.shift();
    if (dilihat.has(p)) continue;
    dilihat.add(p);
    const t = await (await fetch(new URL(p, situs))).text();
    bundel += t;
    for (const m of t.matchAll(/["'(](?:\.\/|\/assets\/)?([A-Za-z0-9_.-]+\.js)["')]/g)) {
      const q = `/assets/${m[1]}`;
      if (!dilihat.has(q)) antre.push(q);
    }
  }
  rilis = penanda.pr.map((p) => ({ pr: p.pr, tayang: p.teks.every((s) => bundel.includes(s)) }));
}

if (keluarJson) {
  console.log(JSON.stringify({ yatim, yatimBaru, flagMati, register, rilis }, null, 2));
} else {
  console.log(`Komponen/halaman yatim: ${yatim.length} (baru, belum tercatat: ${yatimBaru.length})`);
  for (const p of yatim) console.log(`  - ${p}${p in daftarDikenal ? `  · ${daftarDikenal[p]}` : "  · BARU"}`);
  console.log(`Flag masih tertutup: ${flagMati.length} (${flagMati.join(", ")})`);
  if (register) {
    console.log(`Register: ${register.belum_tayang} dari ${register.total} butir belum tayang` +
      ` (${register.tanpa_status_kode} belum diberi status kode). Contoh: ${register.contoh.join(", ")}`);
  }
  if (rilis) {
    const belum = rilis.filter((r) => !r.tayang).map((r) => `#${r.pr}`);
    console.log(`PR digabung tetapi belum tayang: ${belum.length ? belum.join(", ") : "tidak ada"}`);
  }
}
if (yatimBaru.length) {
  console.error(`Yatim baru tanpa catatan: ${yatimBaru.join(", ")}. Pasang, hapus lewat PR, atau catat alasannya di skrip/yatim-dikenal.json.`);
  process.exit(1);
}
