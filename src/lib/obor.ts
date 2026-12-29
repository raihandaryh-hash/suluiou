// Obor: berguna dulu, baru mengenali bekal, baru merancang jalan. Lihat src/data/oborContent.ts untuk akarnya.
// Rantainya hidup di dalam tautan: tiap orang membaca pesan orang sebelumnya, mencoba, lalu meneruskan dengan pesannya sendiri.
import { daftarAkun } from "@/lib/daftarAkun";
import { T_, bukaApa, idBaru, kemasApa } from "@/lib/lingkar";
import { BERAT, TEKS_OBOR as T, type IdBerat } from "@/data/oborContent";

/** Satu orang di rantai: nama (boleh kosong), yang ia lakukan (boleh kosong), dan pesannya untuk yang berikutnya. */
export interface Ruas { n: string; a: string; p: string }
export interface Rantai { v: 1; j: "obor"; id: string; t: number; r: Ruas[] }
export type Hasil = "ringan" | "sebagian" | "belum";
export interface Kebaikan {
  id: string; d: string; siapa: string; berat: IdBerat; aksi: string;
  hasil?: Hasil; cerita?: string; alat?: string[]; selesai?: string;
  banyak?: "satu" | "beberapa" | "banyak"; dari?: Rantai; diteruskan?: number;
}
export const KUNCI_OBOR = "obor";
const daftar = daftarAkun<Kebaikan>("sulu_obor_v1", KUNCI_OBOR, (a) => a.filter((x) => x.berat in BERAT).sort((x, y) => (x.d < y.d ? 1 : x.d > y.d ? -1 : 0)).slice(0, 200));
export const bacaObor = daftar.baca, simpanObor = daftar.simpan, hapusObor = daftar.hapus, selaraskanObor = daftar.selaraskan;
export const selesai = (K: Kebaikan[]) => K.filter((k) => k.hasil);

/** Rantai menyimpan dua belas orang terakhir; jumlah seluruhnya tetap dihitung. */
const RUAS = 12;
export async function bukaRantai(s: string): Promise<Rantai | null> {
  const x = await bukaApa(s);
  if (x?.v !== 1 || x.j !== "obor" || !Array.isArray(x.r)) return null;
  const r = (x.r as Array<Record<string, unknown>>).slice(-RUAS).map((y) => ({ n: T_(y?.n, 30), a: T_(y?.a, 140), p: T_(y?.p, 240) }));
  const t = Math.round(Number(x.t));
  return { v: 1, j: "obor", id: T_(x.id, 24), t: Math.max(r.length, Number.isFinite(t) ? Math.min(t, 1e6) : 0), r };
}
export const sambung = (dari: Rantai | undefined, ruas: Ruas): Rantai => ({ v: 1, j: "obor", id: dari?.id || idBaru(), t: (dari?.t ?? 0) + 1, r: [...(dari?.r ?? []), ruas].slice(-RUAS) });
export const kemasRantai = (r: Rantai) => kemasApa(r);

const kecil = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const sering = (a: string[]) => [...a.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((x, y) => y[1] - x[1]);
/** Pola dari yang sudah dikerjakan. Yang disebut hanya yang benar-benar berulang. */
export function benang(K: Kebaikan[]): string[] {
  const S = selesai(K);
  if (S.length < 2) return [];
  const o: string[] = [`Kamu sudah bantu ${S.length} orang.`];
  const b = sering(S.filter((k) => k.berat !== "tanya").map((k) => k.berat))[0], a = sering(S.flatMap((k) => k.alat ?? []));
  if (b && b[1] > 1) o.push(`Sudah ${b[1]} kali kamu bantu orang yang ${BERAT[b[0] as IdBerat].masalah}. Kayaknya kamu peduli soal ini.`);
  const u = a.filter((x) => x[1] > 1).slice(0, 2).map((x) => kecil(x[0]));
  if (u.length) o.push(`Yang paling sering kamu pakai: ${u.join(" dan ")}. Kayaknya itu kekuatanmu.`);
  else if (a.length > 3) o.push("Kelebihan yang kamu pakai beda-beda terus. Coba lagi, nanti kelihatan polanya.");
  return o;
}
/** Kelebihan yang sudah terbukti dipakai, dengan buktinya; menjadi bekal di Jalan Bakti. */
export function bekalObor(K: Kebaikan[]): string[] {
  return selesai(K).filter((k) => k.alat?.length).slice(0, 4).map((k) => `${k.alat!.join(", ")}: sudah aku pakai waktu ${kecil(sudahDikerjakan(k.aksi))}`);
}
// Pilihan ditulis sebagai ajakan ("Ajari satu hal"); sesudah dikerjakan dibaca sebagai cerita ("Mengajari satu hal").
const KERJA: Record<string, string> = { ambil: "mengambil", temani: "menemani", siapkan: "menyiapkan", dengarkan: "mendengarkan", ajak: "mengajak", ajari: "mengajari", bantu: "membantu", cek: "mengecek", jelaskan: "menjelaskan", latihan: "latihan", carikan: "mencarikan", antarkan: "mengantarkan", kerjakan: "mengerjakan", betulkan: "membetulkan", rapikan: "merapikan", kirim: "mengirim", buatkan: "membuatkan", foto: "memfoto", tanya: "menanyai" };
export const sudahDikerjakan = (s: string) => s.replace(/(^|, lalu )([A-Za-z]+)/g, (u, a: string, v: string) => {
  const k = KERJA[v.toLowerCase()];
  return k ? a + (/^[A-Z]/.test(v) ? k[0].toUpperCase() + k.slice(1) : k) : u;
});
export const baris = (k: Kebaikan) => `${sudahDikerjakan(k.aksi)}${k.cerita ? `. ${k.cerita}` : ""}`;
/** Dari satu orang menjadi masalah yang dirancang jalannya. */
export function bibit(k: Kebaikan): string {
  const j = k.banyak === "banyak" ? "Banyak orang di sekitarku" : "Beberapa orang di sekitarku";
  return `${j} ${BERAT[k.berat].masalah}. Aku tahu karena habis bantu satu orang yang aku kenal.${k.cerita ? ` ${k.cerita}` : ""}`;
}
export const LS_BIBIT = "sulu_obor_bibit";
export const pesanWa = (p: string, url: string) => `${T.pesanWa(p)}\n${url}`;
