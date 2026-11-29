#!/usr/bin/env node
// Daftar rujukan Insight untuk penjaga bulanan (lapis rujukan hidup, EVAL 29 Nov 2026 §2 butir 2).
// Keluaran JSON: tiap teks sumber → tautan, tanggal cek terakhir, umur hari, dan angka yang tampil bersama sumber itu.
// Pakai: node skrip/daftar-rujukan.mjs [--hari YYYY-MM-DD] > daftar.json
// Butuh esbuild (npx --yes esbuild@0.21.5) untuk membaca berkas TypeScript tanpa node_modules proyek.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const argHari = process.argv.indexOf("--hari");
const hari = argHari > 0 ? new Date(process.argv[argHari + 1] + "T00:00:00Z") : new Date();
const sementara = mkdtempSync(join(tmpdir(), "rujukan-"));

async function muat(berkas) {
  const keluar = join(sementara, berkas.replace(/[\/.]/g, "_") + ".mjs");
  execFileSync("npx", ["--yes", "esbuild@0.21.5", berkas, "--format=esm", `--outfile=${keluar}`, "--log-level=error"], { stdio: "inherit" });
  return import(pathToFileURL(keluar).href);
}

const { tautanPerSumber, dicekPerSumber } = await muat("src/data/tautanSumber.ts");
const konten = await muat("src/data/insightContent.ts");

// Kumpulkan pasangan (sumber → angka) dari semua objek di insightContent yang punya source atau badge.
const angkaPerSumber = {};
const KUNCI_ANGKA = ["value", "statNumber", "angka", "displaced", "created"];
function jelajah(x) {
  if (Array.isArray(x)) return x.forEach(jelajah);
  if (!x || typeof x !== "object") return;
  const sumber = typeof x.source === "string" ? x.source : typeof x.badge === "string" ? x.badge : null;
  if (sumber) {
    const angka = KUNCI_ANGKA.map((k) => x[k]).filter((v) => typeof v === "string");
    const teks = [x.detail, x.body, x.story, x.statLabel, x.label].filter((v) => typeof v === "string").join(" ");
    const dalamTeks = teks.match(/\d[\d.,]*\s?(?:%|juta|ribu|triliun)?/g) ?? [];
    (angkaPerSumber[sumber] ??= new Set());
    [...angka, ...dalamTeks].forEach((a) => angkaPerSumber[sumber].add(a.trim()));
  }
  Object.values(x).forEach(jelajah);
}
Object.values(konten).forEach(jelajah);

const daftar = Object.entries(tautanPerSumber).map(([sumber, tautan]) => {
  const dicek = dicekPerSumber[sumber] ?? null;
  const umur = dicek ? Math.floor((hari - new Date(dicek + "T00:00:00Z")) / 86400000) : null;
  return { sumber, tautan, dicek, umur_hari: umur, angka: [...(angkaPerSumber[sumber] ?? [])].slice(0, 12) };
});
daftar.sort((a, b) => (b.umur_hari ?? 9999) - (a.umur_hari ?? 9999));
console.log(JSON.stringify({ hari: hari.toISOString().slice(0, 10), jumlah: daftar.length, belum_dicek: daftar.filter((d) => !d.dicek).length, daftar }, null, 1));
