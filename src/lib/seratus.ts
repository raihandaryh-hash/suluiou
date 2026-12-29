// 100 cahaya: angka daerah menjadi hitungan "dari 100", tanpa AI dan tanpa server. Berkasnya disusun dari Dukcapil, BPS, dan SSGI.
import { SUKA, TEKS_SERATUS as T, URUTAN, WAJAH, type IdSuka, type IdWajah } from "@/data/seratusContent";

type Kab = [nama: string, jiwa: number, balita: number, muda: number, lansia: number, miskin: number | null, tahun: number | null, air: number | null, wc: number | null, pendek: number | null];
type Prov = [nama: string, neet: number, luar: number, nikah: number | null, kerja: number | null, lapar: number | null, siaga: number, desa: number];
export interface Data { nas: Kab; pnas: Prov; prov: Record<string, Prov>; kab: Record<string, Kab>; medan?: Record<string, number> }
export type Desa = [nama: string, kec: string, jiwa: number, balita: number, lansia: number, remaja: number, kuliah: number, medan?: number];
export interface Tempat { kode: string; desa?: Desa }

const DASAR = `${import.meta.env.BASE_URL}data/seratus/`;
const simpanan = new Map<string, Promise<unknown>>();
function ambil<X>(nama: string): Promise<X> {
  const ada = simpanan.get(nama) as Promise<X> | undefined;
  if (ada) return ada;
  const p = fetch(DASAR + nama).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<X>; });
  p.catch(() => simpanan.delete(nama));
  simpanan.set(nama, p);
  return p;
}
export const muatData = () => ambil<Data>("kab.json");
export const muatDesa = async (kab: string) => (await ambil<Record<string, Desa[]>>(`desa_${kab.slice(0, 2)}.json`))[kab] ?? [];

const rata = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Yang berawalan sama didahulukan; urutan aslinya dipertahankan. */
export function cari<X>(isi: X[], nama: (x: X) => string, q: string, n = 8): X[] {
  const k = rata(q); if (!k) return [];
  const inti = (x: X) => rata(nama(x).replace(/^(Kab\.|Kota) /, ""));
  return isi.filter((x) => rata(nama(x)).includes(k)).sort((a, b) => Number(inti(b).startsWith(k)) - Number(inti(a).startsWith(k))).slice(0, n);
}
export const ribu = (n: number) => n.toLocaleString("id-ID");
/** Persen menjadi banyaknya cahaya; yang ada tapi di bawah setengah tetap disebut. */
export const cahaya = (p: number) => (p > 0 && p < 0.5 ? 0 : Math.round(p));
export const sebut = (p: number) => (cahaya(p) ? String(cahaya(p)) : T.sedikit);

const kabDari = (D: Data, t: Tempat | null) => (t && D.kab[t.kode]) || D.nas;
const provDari = (D: Data, t: Tempat | null) => (t && D.prov[t.kode.slice(0, 2)]) || D.pnas;
export const namaTempat = (D: Data, t: Tempat | null) => (t?.desa ? t.desa[0] : t ? kabDari(D, t)[0] : "");

export interface Layar { besar: string; isi: string; n: number; kamu?: boolean }
export function susunLayar(D: Data, t: Tempat | null): Layar[] {
  const k = kabDari(D, t), p = provDari(D, t), d = t?.desa, L: Layar[] = [];
  const tambah = (x: { besar: string; isi: string }, n: number) => L.push({ ...x, n });
  tambah(T.buka(d ? d[0] : k[0], ribu(d ? d[2] : k[1])), 0);
  const b = d ? (100 * d[3]) / d[2] : k[2], l = d ? (100 * d[4]) / d[2] : k[4];
  if (b > 0) tambah(T.balita(sebut(b)), cahaya(b));
  if (l > 0) tambah(T.lansia(sebut(l)), cahaya(l));
  if (d && d[6] > 0) { const u = (100 * d[6]) / d[2]; if (u < 20) tambah(T.kuliah(sebut(u)), cahaya(u)); }
  if (k[5]) tambah(T.miskin(sebut(k[5]), k[0]), cahaya(k[5]));
  if (k[8] && k[8] >= 0.5) tambah(T.wc(sebut(k[8]), k[0]), cahaya(k[8]));
  tambah(T.muda(sebut(p[1]), p[0]), cahaya(p[1]));
  L.push({ ...T.kamu, n: 1, kamu: true });
  return L;
}
/** Pemain judi online yang teridentifikasi PPATK, diumumkan OJK Jawa Barat 17 Des 2026 dan PPATK 14 Nov 2025 (data per November 2025). Daerah lain memakai angka provinsi atau nasional. */
const JUDOL: Record<string, number> = { "3201": 321589, "3202": 171429, "3204": 182450, "3215": 176508, "3216": 168316, "3273": 151365, "3275": 125243 }, JUDOL_JABAR = 2638849, JUDOL_NASIONAL = 12.3e6;
export function judolDari(D: Data, t: Tempat | null): { n: number; di: string } {
  const j = t && JUDOL[t.kode]; if (t && j) return { n: (100 * j) / D.kab[t.kode][1], di: D.kab[t.kode][0] };
  if (t?.kode.startsWith("32")) return { n: (100 * JUDOL_JABAR) / Object.entries(D.kab).reduce((a, [k, v]) => a + (k.startsWith("32") ? v[1] : 0), 0), di: "Jawa Barat" };
  return { n: (100 * JUDOL_NASIONAL) / D.nas[1], di: "Indonesia" };
}
/** Satu kalimat angka per orang, dengan cakupan wilayahnya. Kosong bila angkanya tidak ada di daerah itu. */
export function angka(D: Data, t: Tempat | null, w: IdWajah): string {
  const k = kabDari(D, t), p = provDari(D, t), d = t?.desa, x = (a: number | null, u: string, s: string) => (a === null || a === undefined ? "" : a < 0.5 ? `Kurang dari 1 dari 100 ${u} ${s}` : `${cahaya(a)} dari 100 ${u} ${s}`);
  switch (w) {
    case "uang": return x(k[5], "orang", `di ${k[0]} hidup di bawah garis kemiskinan`);
    case "gizi": return x(k[9], "balita", `di ${k[0]} tumbuh terlalu pendek`);
    case "berhenti": return x(p[1], "anak muda", `di ${p[0]} nggak sekolah, nggak kerja, dan nggak ikut pelatihan`);
    case "lansia": return d ? `${ribu(d[4])} orang di ${d[0]} sudah 60 tahun ke atas` : `${ribu(Math.round((k[1] * k[4]) / 100000) * 1000)} orang di ${k[0]} sudah 60 tahun ke atas`;
    case "air": { const a = (k[8] ?? 0) >= (k[7] ?? 0); return a ? x(k[8], "rumah", `di ${k[0]} belum punya WC yang layak`) : x(k[7], "rumah", `di ${k[0]} belum punya air minum yang layak`); }
    case "bencana": return `${Math.round(100 - (100 * p[6]) / p[7])} dari 100 desa di ${p[0]} belum punya peringatan dini bencana`;
    case "kerja": return x(p[4], "anak umur 5 sampai 17 tahun", `di ${p[0]} sudah jadi pekerja`);
    case "nikah": return x(p[3], "perempuan muda", `di ${p[0]} menikah sebelum 18 tahun`);
    case "judol": { const j = judolDari(D, t); return `Sekitar ${cahaya(j.n)} dari 100 orang di ${j.di} teridentifikasi bermain judi online`; }
    case "pinjol": return "Lebih dari separuh pinjaman online perorangan yang macet di Indonesia ditanggung orang umur 19 sampai 34 tahun";
    case "jalanan": return `${t?.kode === "3273" ? "Di kotamu" : "Di Kota Bandung saja"}, 156 orang tercatat menggelandang pada 2025. Setahun sebelumnya 113`;
    case "korban": return "1 dari 4 perempuan Indonesia umur 15 sampai 64 tahun pernah mengalami kekerasan fisik atau seksual";
    case "pulang": return "272 ribu orang mengisi lapas dan rutan di Indonesia, padahal tempatnya untuk 146 ribu orang";
    case "difabel": return "2 dari 100 orang di Indonesia punya kesulitan berat, misalnya saat berjalan, melihat, atau mendengar";
  }
}
/** `r` = benda yang tumbuh di kampung dari ide ini; `a` = kesukaan atau ide dengan kata siswa sendiri. */
export interface Peduli { id: string; d: string; j: "peduli"; w: IdWajah | "lain"; s: IdSuka; t: string; k: string; b?: string; o?: string; r?: string; a?: string }
export const pendek = (x: Pick<Peduli, "w" | "o">) => (x.w === "lain" ? x.o ?? "" : WAJAH[x.w].pendek);
export const idePeduli = (w: IdWajah | "lain", s: IdSuka) => (w === "lain" ? [T.lainIde.kecil, T.lainIde.besar] : WAJAH[w].ide[s]);
/** Kebalikannya, untuk Peta Keterampilan: satu keterampilan, tiga orang yang bisa dijangkaunya. */
export function sampaiKe(simpul: string): Array<{ w: IdWajah; s: IdSuka; k: string }> {
  const S = (Object.keys(SUKA) as IdSuka[]).filter((s) => SUKA[s].peta.includes(simpul));
  if (!S.length) return [];
  const awal = [...simpul].reduce((a, c) => a + c.charCodeAt(0), 0);
  return [0, 1, 2].map((i) => { const w = URUTAN[(awal + i * 4) % URUTAN.length], s = S[i % S.length]; return { w, s, k: WAJAH[w].ide[s][0] }; });
}
/** Titipan ke Obor dan Jalan Bakti; dibaca sekali lalu dihapus. */
export const LS_AWAL_OBOR = "sulu_obor_awal", LS_TANDA_JB = "sulu_jb_tanda";
export function titip(x: Peduli, tujuan: "obor" | "jalan") {
  const w = x.w === "lain" ? null : WAJAH[x.w];
  try {
    if (tujuan === "obor") localStorage.setItem(LS_AWAL_OBOR, JSON.stringify({ berat: w?.berat ?? "tanya", aksi: x.k }));
    else if (w) localStorage.setItem(LS_TANDA_JB, JSON.stringify({ sub: w.sub, peduli: w.peduli, tag: w.tag }));
  } catch { /* tetap dibuka tanpa titipan */ }
}

/** Letak 82 ribu desa, urutannya sama dengan berkas desa_*.json. */
export interface Titik { n: number; x: Uint16Array; y: Uint16Array; p: Uint8Array; mulai: Record<string, [number, number]> }
let titik: Promise<Titik> | null = null;
export function muatTitik(): Promise<Titik> {
  titik ??= (async () => {
    const [U, r] = await Promise.all([ambil<Array<[string, number]>>("titik.json"), fetch(`${DASAR}titik.bin`)]);
    if (!r.ok) throw new Error(String(r.status));
    const b = await r.arrayBuffer(), n = b.byteLength / 5, mulai: Titik["mulai"] = {};
    let i = 0; for (const [k, m] of U) { mulai[k] = [i, i + m]; i += m; }
    return { n, x: new Uint16Array(b, 0, n), y: new Uint16Array(b, n * 2, n), p: new Uint8Array(b, n * 4, n), mulai };
  })();
  titik.catch(() => { titik = null; });
  return titik;
}
export const LS_TEMPAT = "sulu_seratus";
export const bacaTempat = (): Tempat | null => { try { return JSON.parse(localStorage.getItem(LS_TEMPAT) ?? "null") as Tempat | null; } catch { return null; } };
export const simpanTempat = (t: Tempat | null) => { try { localStorage.setItem(LS_TEMPAT, JSON.stringify(t)); } catch { /* tetap jalan */ } };

/** Berapa dari seratus warga yang mengalami tiap hal. Yang angkanya per anak, per rumah, atau per anak muda dikalikan dulu dengan bagian mereka di kampung itu. */
export function hitungWarga(D: Data, t: Tempat | null): { warga: Record<IdWajah, number>; anak: number } {
  const k = kabDari(D, t), p = provDari(D, t), d = t?.desa, n = (x: number | null) => Math.max(1, Math.round(x ?? 1)), balita = d ? (100 * d[3]) / d[2] : k[2], lansia = d ? (100 * d[4]) / d[2] : k[4];
  return { anak: Math.round(balita + 14), warga: { uang: n(k[5]), lansia: n(lansia), gizi: n(((k[9] ?? 20) * balita) / 100), berhenti: n(p[1] * 0.16), air: n(Math.max(k[7] ?? 0, k[8] ?? 0)), kerja: n((p[4] ?? 5) * 0.18), nikah: 1, difabel: 2, bencana: 2, judol: n(judolDari(D, t).n), pinjol: 2, jalanan: 1, korban: 8, pulang: 1 } };
}
/** Pesisir, kota padat, dan mayoritas warganya tidak muslim, dari batas desa (BIG) dan penduduknya (Dukcapil). */
export function bentangDari(D: Data, t: Tempat | null) { const m = t?.desa?.[7] ?? (t && D.medan?.[t.kode]) ?? 0; return { pesisir: Boolean(m & 1), kota: Boolean(m & 2), balai: Boolean(m & 4) }; }
