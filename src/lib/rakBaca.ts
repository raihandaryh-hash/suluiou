// Rak baca: mengumpulkan angka yang sudah tersusun di Insight, istilah di Kamus, simpul Peta Keterampilan, dan berkas tiap orang, supaya bisa dicari dari satu tempat.
import * as I from "@/data/insightContent";
import { BERKAS } from "@/data/berkasContent";
import { glossaryCategories } from "@/data/glossaryContent";
import { NODES } from "@/data/skillMapContent";
import { WAJAH, URUTAN, type IdWajah } from "@/data/seratusContent";
import { tautanPerSumber } from "@/data/tautanSumber";
import type { Data, Tempat } from "@/lib/seratus";

export interface Angka { id: string; nilai: string; label: string; isi: string; sumber: string; tema: string; u: string[] }
const TEMA: Array<[string, unknown]> = [["Anak muda", I.indonesiaSection], ["Dunia kerja", I.laborRealitySection], ["Kerja lepas", I.gigEconomySection], ["Ke mana dunia bergerak", I.worldSection], ["Hidup sehari-hari", I.sdgSection], ["Bimbingan karier", I.bkSection], ["Biaya kuliah", I.roiSection]];
export const TEMA_ANGKA = TEMA.map(([t]) => t);
interface Mentah { value?: unknown; label?: unknown; detail?: unknown; source?: unknown }
function petik(x: unknown, tema: string, sumber: string, ke: Angka[]) {
  if (Array.isArray(x)) { x.forEach((y) => petik(y, tema, sumber, ke)); return; }
  if (!x || typeof x !== "object") return;
  const o = x as Mentah, s = typeof o.source === "string" ? o.source : sumber;
  if (typeof o.value === "string" && typeof o.label === "string") { if (!ke.some((a) => a.nilai === o.value && a.label === o.label)) ke.push({ id: `${tema}-${ke.length}`, nilai: o.value, label: o.label, isi: typeof o.detail === "string" ? o.detail : "", sumber: s, tema, u: tautanPerSumber[s] ?? [] }); return; }
  Object.values(o).forEach((y) => petik(y, tema, s, ke));
}
export const ANGKA: Angka[] = TEMA.flatMap(([t, x]) => { const a: Angka[] = []; petik(x, t, "", a); return a; }).filter((a) => a.sumber);

export interface Temuan { jenis: "Berkas" | "Angka" | "Istilah" | "Skill"; judul: string; isi: string; ke: string }
const rata = (s: string) => s.toLowerCase();
const SEMUA: Array<Temuan & { cari: string }> = [
  ...URUTAN.map((w) => ({ jenis: "Berkas" as const, judul: WAJAH[w].label, isi: BERKAS[w].tanya, ke: `/baca/${w}`, cari: rata([WAJAH[w].label, WAJAH[w].sdg.nama, BERKAS[w].tanya, JSON.stringify(BERKAS[w])].join(" ")) })),
  ...ANGKA.map((a) => ({ jenis: "Angka" as const, judul: `${a.nilai} ${a.label}`, isi: a.sumber, ke: `/baca#${encodeURIComponent(a.id)}`, cari: rata([a.nilai, a.label, a.isi, a.sumber, a.tema].join(" ")) })),
  ...glossaryCategories.flatMap((c) => c.entries.map((e) => ({ jenis: "Istilah" as const, judul: e.term, isi: e.arti ?? e.padanan ?? "", ke: `/glossary#${e.id}`, cari: rata([e.term, e.padanan, e.arti, e.indonesia].join(" ")) }))),
  ...NODES.map((n) => ({ jenis: "Skill" as const, judul: n.name, isi: n.description, ke: `/skill-map#${n.id}`, cari: rata([n.name, n.techName, n.description].join(" ")) })),
];
/** Semua kata harus ada; yang cocok di judulnya didahulukan. */
export function cariRak(q: string, n = 24): Temuan[] {
  const k = rata(q).split(/\s+/).filter((x) => x.length > 1); if (!k.length) return [];
  return SEMUA.filter((x) => k.every((y) => x.cari.includes(y))).map((x) => ({ x, n: k.filter((y) => rata(x.judul).includes(y)).length })).sort((a, b) => b.n - a.n).slice(0, n).map(({ x }) => x);
}
export const istilah = (id: string) => glossaryCategories.flatMap((c) => c.entries).find((e) => e.id === id);

/** Angka daerah yang bisa dibandingkan. `i` = letaknya di berkas kabupaten. */
export const UKURAN = [
  { id: "uang", label: "Hidup di bawah garis kemiskinan", per: "dari 100 orang", i: 5, s: "BPS, Susenas Maret 2026, sebagian daerah masih 2025" },
  { id: "gizi", label: "Balita tumbuh terlalu pendek", per: "dari 100 balita", i: 9, s: "Kemenkes, SSGI 2024" },
  { id: "wc", label: "Rumah tanpa WC yang layak", per: "dari 100 rumah", i: 8, s: "BPS, 2025" },
  { id: "air", label: "Rumah tanpa air minum yang layak", per: "dari 100 rumah", i: 7, s: "BPS, 2025" },
  { id: "lansia", label: "Berumur 60 tahun ke atas", per: "dari 100 orang", i: 4, s: "BPS, SUPAS 2025" },
] as const;
const UKURAN_PROV: Partial<Record<IdWajah, { i: number; per: string }>> = { berhenti: { i: 1, per: "dari 100 anak muda" }, nikah: { i: 3, per: "dari 100 perempuan muda" }, kerja: { i: 4, per: "dari 100 anak" }, bencana: { i: -1, per: "dari 100 desa" } };
export interface Baris { kode: string; nama: string; n: number }
export const barisKab = (D: Data, i: number): Baris[] => Object.entries(D.kab).flatMap(([kode, v]) => (typeof v[i] === "number" ? [{ kode, nama: String(v[0]), n: v[i] as number }] : [])).sort((a, b) => b.n - a.n);
export interface Sebaran { titik: number[]; aku: number; nama: string; prov: boolean; per: string }
/** Sebaran seluruh daerah untuk satu orang, dengan daerah pembaca ditandai. Kosong bila angkanya tidak ada per daerah. */
export function sebaran(D: Data, t: Tempat | null, id: string): Sebaran | null {
  const u = UKURAN.find((x) => x.id === id); if (u) { const k = t && D.kab[t.kode], ada = k && typeof k[u.i] === "number" ? k : D.nas; return { titik: barisKab(D, u.i).map((b) => b.n), aku: ada[u.i] as number, nama: String(ada[0]), prov: false, per: u.per }; }
  const p = UKURAN_PROV[id as IdWajah]; if (!p) return null; const nilai = (x: Data["pnas"]) => (p.i < 0 ? 100 - (100 * x[6]) / x[7] : (x[p.i] as number | null)), q = (t && D.prov[t.kode.slice(0, 2)]) || D.pnas, n = nilai(q);
  return n === null ? null : { titik: Object.values(D.prov).map(nilai).filter((x): x is number => x !== null), aku: n, nama: q[0], prov: true, per: p.per };
}
export function csvDaerah(D: Data): string {
  const q = (x: unknown) => (x === null || x === undefined ? "" : typeof x === "string" ? `"${x.replace(/"/g, '""')}"` : String(x));
  return ["kode_bps,daerah,jumlah_penduduk,balita_persen,lansia_persen,miskin_persen,miskin_tahun,air_tidak_layak_persen,wc_tidak_layak_persen,balita_pendek_persen", ...Object.entries(D.kab).map(([k, v]) => [k, v[0], v[1], v[2], v[4], v[5], v[6], v[7], v[8], v[9]].map(q).join(","))].join("\n");
}
