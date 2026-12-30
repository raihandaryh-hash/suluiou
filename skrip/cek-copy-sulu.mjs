// cek-copy-sulu (G2-26, titipan Kepala Staf 23 Nov 2026 butir 6). Keluar 0 bila bersih, 1 bila ada temuan.
// 1) Teks berawalan "DRAF: " di literal string src/ (teks tayang tidak boleh berlabel draf).
// 2) Jadwal pendaftaran yang sudah lewat: baris berkata kunci jadwal (daftar, pendaftaran, dibuka, membuka,
//    tutup, batas, jadwal) yang memuat "<bulan>[–<bulan>] <tahun>" dengan akhir bulan sebelum hari ini.
//    Label sumber dilewati: tanggal terbit sebuah berita bukan jadwal (usul Chief Sulu, disetujui Kepala Staf 30 Des 2026).
// Baris komentar (// atau *) dilewati. Pemakaian: node skrip/cek-copy-sulu.mjs [YYYY-MM-DD]
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const BULAN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
const reDraf = /['"`]DRAF: /;
const reKunci = /\b(daftar|pendaftaran|dibuka|membuka|tutup|batas|jadwal)\b/i;
const reJadwal = /\b(jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)[a-z]*\.?(?:\s*[–-]\s*(jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)[a-z]*\.?)?\s+(20\d\d)\b/gi;

// Label sumber = teks yang berpasangan langsung dengan tautannya: ["label", "https…"], { t: "label", u: … }, s: "label", u: …, atau label: '…' dengan url.
const TEKS = String.raw`(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\`(?:\\.|[^\`\\])*\`)`;
const reSumber = [
  new RegExp(String.raw`(\[\s*)${TEKS}(?=\s*,\s*["'\`]https?:)`, "g"),
  new RegExp(String.raw`(\{\s*t\s*:\s*|\bs(?:umber)?\s*:\s*)${TEKS}(?=\s*,\s*u\s*:)`, "g"),
  new RegExp(String.raw`(\{\s*id\s*:\s*${TEKS}\s*,\s*label\s*:\s*)${TEKS}`, "g"),
];
const tanpaLabelSumber = (baris) => reSumber.reduce((b, r) => b.replace(r, '$1""'), baris);

export function periksaBaris(baris, hariIni = new Date()) {
  const t = baris.trim(), temuan = [];
  if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return temuan;
  if (reDraf.test(baris)) temuan.push('teks berawalan "DRAF: "');
  const isi = tanpaLabelSumber(baris);
  if (!reKunci.test(isi)) return temuan;
  for (const m of isi.matchAll(reJadwal)) {
    if (/(diperbarui|per)\s*$/i.test(isi.slice(0, m.index))) continue; // stempel pembaruan, bukan jadwal
    const akhir = BULAN[(m[2] || m[1]).toLowerCase().slice(0, 3)];
    const batas = new Date(Date.UTC(Number(m[3]), akhir, 1)); // hari pertama bulan sesudah akhir jadwal
    if (batas <= hariIni) temuan.push(`jadwal sudah lewat ("${m[0]}")`);
  }
  return temuan;
}

function* berkas(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "test" && n !== "node_modules") yield* berkas(p); }
    else if (/\.(ts|tsx)$/.test(n) && !n.endsWith(".d.ts")) yield p;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const hariIni = process.argv[2] ? new Date(process.argv[2] + "T00:00:00Z") : new Date();
  const temuan = [];
  for (const p of berkas("src")) readFileSync(p, "utf8").split("\n").forEach((baris, i) => periksaBaris(baris, hariIni).forEach((x) => temuan.push(`${p}:${i + 1}: ${x}`)));
  if (temuan.length) { console.error(temuan.join("\n")); console.error(`GAGAL: ${temuan.length} temuan.`); process.exit(1); }
  console.log("LULUS: tanpa DRAF dan tanpa jadwal lewat.");
}
