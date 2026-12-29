// Menghitung mundur tangga per semester. Tersimpan sebagai teks datar di isian Rencana Aksi (kunci t_*), tanpa tabel baru.
import { ANAK_TANGGA, BIDANG, PUNCAK, type IdBidang, type IdPuncak } from "@/data/tanggaContent";
import type { IdSuka } from "@/data/seratusContent";
import { SULIT, type IdSulit } from "@/data/teduhContent";
import { KAL } from "@/lib/penanggalan";
import type { Isian } from "@/lib/rencana30";
export interface Semester { kelas: number; sem: 1 | 2; mulai: string; nama: string }
/** Kelas hari ini, dihitung dari kelas dan tanggal saat siswa memilihnya; naik sendiri tiap tahun ajaran. 13 = sudah lulus. */
export const kelasKini = (f: Isian, kini: string): number => { const k = Number(f.t_kelas); if (!(k >= 5 && k <= 13)) return 0; const n = /^\d{4}-\d{2}-\d{2}$/.test(f.t_sejak ?? "") ? k + Math.max(0, KAL.taSaat(kini) - KAL.taSaat(f.t_sejak)) : k; return Math.min(13, n); };
const namaSem = (k: number, s: number, ke: number) => (k <= 12 ? `Kelas ${k}, semester ${s}` : `Sesudah lulus, tahun ${Math.floor(ke / 2) + 1}`);
/** Semester dari sekarang sampai lulus SMA, paling sedikit lima. Saat libur akhir tahun, hitungan dimulai dari semester berikutnya. */
export function semester(kelas: number, kini: string): Semester[] {
  const T = KAL.taSaat(kini), genap = kini >= `${T}-12-15`, o: Semester[] = []; let k = kelas, s: 1 | 2 = genap ? 2 : 1, y = T, lulus = 0;
  const n = Math.max(5, kelas <= 12 ? (12 - kelas) * 2 + (genap ? 1 : 2) : 5);
  for (let i = 0; i < n; i++) { o.push({ kelas: k, sem: s, mulai: s === 1 ? `Juli ${y}` : `Januari ${y + 1}`, nama: namaSem(k, s, k > 12 ? lulus++ : 0) }); if (s === 1) s = 2; else { s = 1; y++; if (k <= 12) k++; } }
  return o;
}
/** Lima anak tangga yang ditulis ulang dari cerita siswa. Hanya berlaku untuk puncak dan bidang yang sama saat ditulis. */
export interface Anakku { bangun: string; belajar: string[]; ulang: string }
const sidikTangga = (f: Isian) => [(f.t_lain ?? "").trim() || f.t_puncak || "", f.t_bidang ?? ""].join("|");
export const simpanAnakku = (f: Isian, a: Anakku[]): string => JSON.stringify({ s: sidikTangga(f), a });
export function anakku(f: Isian): Anakku[] | null {
  try { const x = JSON.parse(f.t_ai || "null") as { s: string; a: Anakku[] } | null; return x && x.s === sidikTangga(f) && x.a?.length === 5 && x.a.every((y) => y.bangun && y.ulang && y.belajar?.length === 3) ? x.a : null; } catch { return null; }
}
/** Satu baris untuk AI di Jalan Bakti: ke mana ia menuju dan ia sedang di mana. */
export function puncakUntukAI(f: Isian, kini: string): string {
  const t = susunTangga(f, kini), k = kelasKini(f, kini); if (!t) return "";
  return `${t.puncak}. Ia ${k <= 12 ? `kelas ${k}` : "sudah lulus sekolah"} dan paling suka ${BIDANG[t.bidang].label.toLowerCase()}.${t.kini ? ` Yang sedang ia bangun: ${t.kini.bangun}` : ""}`;
}
export interface Pijak { ke: number; judul: string; bangun: string; belajar: string[]; ulang: string; kapan: Semester; keadaan: "sudah" | "kini" | "nanti"; bukti: string }
export interface Tangga { puncak: string; id: IdPuncak | null; bidang: IdBidang; pijak: Pijak[]; kini: Pijak | null }
export function susunTangga(f: Isian, kini: string): Tangga | null {
  const id = (f.t_puncak in PUNCAK ? f.t_puncak : null) as IdPuncak | null, puncak = (f.t_lain ?? "").trim() || (id ? PUNCAK[id].judul : ""), b = f.t_bidang as IdBidang, k = kelasKini(f, kini);
  if (!puncak || !BIDANG[b] || !k) return null;
  const t = Math.max(0, Math.min(5, Math.floor(Number(f.t_tahap)) || 0)), S = semester(k, kini), sisa = 5 - t;
  const punyaku = anakku(f)?.map((x): [string, string[], string] => [x.bangun, x.belajar, x.ulang]);
  const pijak = (punyaku ?? BIDANG[b].anak).map(([bangun, belajar, ulang], i): Pijak => ({ ke: i, judul: ANAK_TANGGA[i].judul, bangun, belajar, ulang, kapan: S[i < t ? 0 : Math.floor(((i - t) * S.length) / sisa)], keadaan: i < t ? "sudah" : i === t ? "kini" : "nanti", bukti: (f[`t_bukti${i}`] ?? "").trim() }));
  return { puncak, id, bidang: b, pijak, kini: pijak[t] ?? null };
}
/** Baris untuk Proposal Diri dan lembar yang dibaca orang tua. */
export function barisTangga(f: Isian, kini: string): string[] {
  const t = susunTangga(f, kini); if (!t) return [];
  return [`Puncaknya: ${t.puncak}`, ...t.pijak.filter((x) => x.keadaan === "sudah").map((x) => `Sudah: ${x.bangun.replace(/\.$/, "")}${x.bukti ? ` (${x.bukti})` : ""}`), ...(t.kini ? [`Sekarang: ${t.kini.bangun}`, `Yang sedang kupelajari: ${t.kini.belajar.join(", ")}`] : []), ...t.pijak.filter((x) => x.keadaan === "nanti").slice(0, 2).map((x) => `${x.kapan.nama}: ${x.bangun}`)];
}
/** Versi pendek untuk tautan orang tua. */
export const intiTangga = (f: Isian, kini: string): string[] => barisTangga(f, kini).filter((x) => /^(Puncaknya|Sekarang|Yang sedang)/.test(x));
const CIRI: Array<[IdBidang, RegExp]> = [["coba", /percobaan|eksperimen|meneliti|penasaran|suka tanya|sains/i], ["benda", /memperbaiki|servis|bengkel|merakit|mesin/i], ["tanam", /bertani|beternak|kebun(?!,)|ternak/i], ["rawat", /merawat/i], ["ajar", /mengajar/i], ["jual", /jualan|masak|menjahit|dagang/i], ["cerita", /menulis|menggambar|video|desain/i], ["hitung", /berhitung|matematika/i], ["ilmu", /mengaji/i], ["kode", /komputer|aplikasi|coding|ngoprek|koding/i]];
/** Usul bidang dari yang sudah ditandai di Jalan Bakti. Siswa tetap yang memilih. */
/** Kesukaan yang ditunjuk di kampung sudah cukup untuk mengusulkan bidangnya. */
const DARI_SUKA: Record<IdSuka, IdBidang[]> = { ngobrol: ["cerita", "rawat"], gambar: ["cerita"], ngoprek: ["benda", "kode"], jualan: ["jual"], hitung: ["hitung", "coba"], ajar: ["ajar", "ilmu"], alam: ["tanam", "coba"], kumpul: ["ajar", "jual"] };
export const bidangSuka = (s: IdSuka[]): IdBidang[] => [...new Set(s.flatMap((x) => DARI_SUKA[x] ?? []))].slice(0, 3);
export const usulBidang = (bekal: string[]): IdBidang[] => CIRI.filter(([, r]) => bekal.some((b) => b !== "Halaman, kebun, atau sawah" && r.test(b))).map(([k]) => k).slice(0, 3);
/** Keadaan yang ditunjuk siswa, tersimpan sebagai teks "hp,waktu". Tidak ikut ke Proposal Diri atau lembar orang tua. */
export const sulitDari = (f: Isian): IdSulit[] => (f.t_sulit ?? "").split(",").filter((x): x is IdSulit => x in SULIT);
/** Keadaan yang sudah ditandai di Jalan Bakti ditawarkan di tangga, supaya siswa tidak menjawab dua kali. Hanya selama ia belum menunjuk sendiri. */
export const sulitDariBakti = (keadaan: string[]): IdSulit[] => { const o: IdSulit[] = []; if (keadaan.includes("Harus segera punya penghasilan") || keadaan.includes("Biaya kuliah berat")) o.push("uang"); if (keadaan.includes("Sudah bekerja") || keadaan.includes("Mengurus rumah dan anak")) o.push("waktu"); if (keadaan.includes("Keluarga punya harapan lain untukku")) o.push("restu"); return o; };
