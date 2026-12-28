// Menyusun teks siap pakai untuk Guru BK: rancangan layanan, lembar siswa, laporan, program setahun, rancangan proyek.
// Semua dari isian dan penanggalan, tanpa AI. Bentuknya mengikuti Permendikbud 111 Tahun 2014.
import { KAL } from "@/lib/penanggalan";
import { PENANGGALAN } from "@/data/penanggalanData";
import { LAIN, TEMA } from "@/data/pendampingContent";
import type { BukuGuru, CatatanKelas, KirimanLembar } from "@/lib/lingkar";

export type Kelas = 10 | 11 | 12;
export const KELAS: Kelas[] = [10, 11, 12];
export interface Momen { id: string; K: Kelas | "bk"; T: number; mulai: string; akhir: string; g: number; cocok: number; n: string; keadaan: string; bantu: string; hindari: string }
export interface Layanan { k: string; b: string; f: string; t: string; u: string; x: string[]; i: string[]; q: string[]; buka: string; s: string; p: string[] }

const BLN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const tgl = (d: string, tahun = false) => { const [y, m, h] = d.split("-").map(Number); return `${h} ${BLN[m - 1] ?? ""}${tahun ? ` ${y}` : ""}`; };
export const rentang = (a: string, b: string) => `${tgl(a, a.slice(0, 4) !== b.slice(0, 4))} sampai ${tgl(b, true)}`;
export const layanan = (id: string): Layanan => KAL.layanan(id) as Layanan;
export const punyaLayanan = (id: string) => id in PENANGGALAN.layanan;
export const momenKini = (k: Kelas | "bk", d: string): Momen => (KAL.momen(k, d) ?? KAL.berikut(k, d)) as Momen;
/** Kelas yang paling pas dilayani sekarang; saat sekolah libur, yang momennya paling dekat. */
export function kelasPas(d: string): Kelas {
  const f = KAL.fokus(d)[0] as { K: Kelas } | undefined;
  return f?.K ?? ([10, 11] as Kelas[]).map((k) => ({ k, m: momenKini(k, d) })).sort((a, b) => (a.m.mulai < b.m.mulai ? -1 : 1))[0].k;
}

export interface Bagian { jenis: "awal" | "inti" | "tanya" | "akhir"; isi: string; menit: number }
/** Urutan layar kelas beserta waktunya. Jumlah menitnya selalu sama dengan durasi yang dipilih. */
export function alurKelas(L: Layanan, menit: number): Bagian[] {
  const awal = Math.max(5, Math.round(menit / 6)), akhir = Math.max(5, Math.round(menit / 5)), sisa = menit - awal - akhir;
  const tanya = Math.min(3, Math.max(1, Math.floor(sisa / 2 / L.q.length))), inti = sisa - tanya * L.q.length;
  const per = Math.floor(inti / L.p.length);
  return [
    { jenis: "awal", isi: L.s, menit: awal },
    ...L.p.map((isi, i) => ({ jenis: "inti" as const, isi, menit: per + (i < inti - per * L.p.length ? 1 : 0) })),
    ...L.q.map((isi) => ({ jenis: "tanya" as const, isi, menit: tanya })),
    { jenis: "akhir", isi: "", menit: akhir },
  ];
}

const kepala = (b: BukuGuru) => [b.sekolah && `Sekolah: ${b.sekolah}`, b.nama && `Guru BK: ${b.nama}`].filter(Boolean).join("\n");
export function lembarSiswa(L: Layanan): string {
  return `LEMBAR SISWA\n${L.t}\n\nNama:                         Kelas:\n\n${L.q.map((q, i) => `${i + 1}. ${q}\n\n\n`).join("")}Satu langkah yang akan kukerjakan, dan kapan:\n\n\nAku ingin bicara lebih lanjut dengan Guru BK:  ya / belum`;
}
export function rancangan(m: Momen, menit: number, b: BukuGuru): string {
  const L = layanan(m.id), A = alurKelas(L, menit), jml = (j: Bagian["jenis"][]) => A.filter((x) => j.includes(x.jenis)).reduce((s, x) => s + x.menit, 0);
  return `RANCANGAN LAYANAN BIMBINGAN DAN KONSELING\n${kepala(b) ? kepala(b) + "\n" : ""}
Komponen layanan: ${L.k}
Bidang layanan: ${L.b}
Topik: ${L.t}
Fungsi layanan: ${L.f}
Sasaran: Kelas ${m.K}
Waktu: ${menit} menit
Pelaksanaan: ${rentang(m.mulai, m.akhir)}

Tujuan umum
${L.u}

Tujuan khusus
1. Pengenalan: ${L.x[0]}
2. Akomodasi: ${L.x[1]}
3. Tindakan: ${L.x[2]}

Metode: diskusi kelompok dan refleksi tertulis
Media: lembar siswa, papan tulis atau proyektor

Tahap awal (${jml(["awal"])} menit)
Salam, tujuan kegiatan, dan kesepakatan bahwa isi lembar tidak dibacakan tanpa izin pemiliknya.

Tahap inti (${jml(["inti", "tanya"])} menit)
${[...L.i, "Siswa menjawab pertanyaan di lembarnya."].map((x, i) => `${i + 1}. ${x}`).join("\n")}

Tahap penutup (${jml(["akhir"])} menit)
Tiap siswa menulis satu langkah dan waktunya. Yang ingin bicara lebih lanjut membuat janji dengan Guru BK.

Evaluasi proses: keterlibatan siswa saat diskusi
Evaluasi hasil: jumlah siswa yang menulis satu langkah yang jelas
Tindak lanjut: konseling perorangan atau kelompok kecil bagi yang membutuhkan

${lembarSiswa(L)}`;
}

const label = (id: string) => TEMA.find((t) => t.id === id)?.label ?? LAIN.label;
const dari100 = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0);
export function laporKegiatan(c: CatatanKelas, b: BukuGuru): string {
  const L = layanan(c.momen);
  return `LAPORAN PELAKSANAAN LAYANAN BIMBINGAN DAN KONSELING\n${kepala(b) ? kepala(b) + "\n" : ""}
Topik: ${L.t}
Komponen: ${L.k}
Bidang: ${L.b}
Sasaran: ${c.rombel || `Kelas ${c.momen.slice(0, 2)}`}, ${c.hadir} siswa
Tanggal: ${tgl(c.tgl, true)}, ${c.menit} menit

Evaluasi hasil
${c.menulis} dari ${c.hadir} siswa menulis satu langkah yang akan dikerjakan.
${c.bicara} siswa ingin bicara lebih lanjut.
${c.tema.length ? `\nYang paling sering ditulis siswa\n${c.tema.map((t) => `- ${label(t)}`).join("\n")}\n` : ""}${c.catatan ? `\nCatatan\n${c.catatan}\n` : ""}
Tindak lanjut
${c.bicara ? `Konseling perorangan atau kelompok kecil bagi ${c.bicara} siswa yang meminta.` : "Memantau langkah yang ditulis siswa pada pertemuan berikutnya."}`;
}
const semester = (d: string): { nama: string; mulai: string; akhir: string } => {
  const T = KAL.taSaat(d) as number, tengah = KAL.kapan("smt2", T + 1).d as string, awal = KAL.kapan("ta", T).d as string, habis = KAL.tambah(KAL.kapan("ta", T + 1).d, -1) as string;
  return d < tengah ? { nama: `Semester ganjil ${T}/${T + 1}`, mulai: awal, akhir: KAL.tambah(tengah, -1) } : { nama: `Semester genap ${T}/${T + 1}`, mulai: tengah, akhir: habis };
};
export function laporSemester(b: BukuGuru, d: string): string {
  const s = semester(d), C = b.kelas.filter((c) => c.tgl >= s.mulai && c.tgl <= s.akhir).sort((x, y) => (x.tgl < y.tgl ? -1 : 1));
  const jml = (f: (c: CatatanKelas) => number) => C.reduce((a, c) => a + f(c), 0), menit = jml((c) => c.menit);
  const komp = [...new Set(C.map((c) => layanan(c.momen).k))].map((k) => { const m = C.filter((c) => layanan(c.momen).k === k).reduce((a, c) => a + c.menit, 0); return `- ${k}: ${m} menit, ${dari100(m, menit)} dari 100 menit yang tercatat`; });
  const H = hitungTema({ ...b, kelas: C, siswa: b.siswa.filter((x) => x.diterima >= s.mulai && x.diterima <= s.akhir) });
  const S = b.siswa.filter((x) => x.diterima >= s.mulai && x.diterima <= s.akhir);
  return `LAPORAN LAYANAN BIMBINGAN DAN KONSELING\n${s.nama}\n${kepala(b) ? kepala(b) + "\n" : ""}
Ringkasan
${C.length} kegiatan kelas, ${jml((c) => c.hadir)} kehadiran siswa.
${jml((c) => c.menulis)} kali siswa menulis satu langkah, ${dari100(jml((c) => c.menulis), jml((c) => c.hadir))} dari 100 kehadiran.
${jml((c) => c.bicara)} permintaan bicara lebih lanjut.
${S.length ? `${S.length} siswa membagikan rancangannya; ${S.filter((x) => x.jawab).length} sudah dijawab dan ${S.filter((x) => x.kabar.length).length} sudah ditanya kabarnya.\n` : ""}
Waktu menurut komponen
${komp.join("\n") || "- Belum ada kegiatan yang dicatat."}

Kegiatan
${C.map((c) => `- ${tgl(c.tgl, true)}, ${c.rombel || `Kelas ${c.momen.slice(0, 2)}`}: ${layanan(c.momen).t} (${c.menulis} dari ${c.hadir} siswa menulis langkahnya)`).join("\n") || "- Belum ada."}
${H.length ? `\nMasalah yang paling sering dilihat siswa\n${H.slice(0, 5).map((h) => `- ${h.label}: ${sumberTema(h)}`).join("\n")}\n` : ""}
Laporan ini hanya memuat kegiatan yang dicatat di Sulu.`;
}
export function programSetahun(d: string, b: BukuGuru): string {
  const kini = KAL.momen("bk", d) as Momen | null, T = (KAL.taSaat(d) as number) + (kini?.id === "bkh" ? 1 : 0), tengah = KAL.kapan("smt2", T + 1).d as string;
  const Q = KELAS.flatMap((K) => (KAL.semuaM(K, T) as Momen[]).filter((m) => punyaLayanan(m.id))).map((m) => (m.mulai < tengah && m.akhir > tengah ? { ...m, mulai: tengah } : m)).sort((x, y) => (x.mulai < y.mulai ? -1 : 1));
  const baris = (m: Momen) => { const L = layanan(m.id); return `- Kelas ${m.K}, ${rentang(m.mulai, m.akhir)}: ${L.t} (${L.k}, bidang ${L.b.toLowerCase()})`; };
  return `PROGRAM BIMBINGAN KARIER ${T}/${T + 1}\n${kepala(b) ? kepala(b) + "\n" : ""}\nSemester ganjil\n${Q.filter((m) => m.akhir < tengah).map(baris).join("\n")}\n\nSemester genap\n${Q.filter((m) => m.akhir >= tengah).map(baris).join("\n")}\n\nTiap kegiatan satu jam per kelas. Komponen dan bidang mengikuti Permendikbud 111 Tahun 2014.${Q.some((m) => m.g) ? " Sebagian tanggal masih perkiraan dari tahun-tahun sebelumnya." : ""}`;
}

// ---------- tema: dari cerita siswa menjadi proyek atau penelitian kecil ----------
export const temaDari = (k: KirimanLembar): string[] => { const s = k.l.kulihat ?? ""; const t = TEMA.filter((x) => x.kata.test(s)).map((x) => x.id); return t.length ? t : s.trim() ? [LAIN.id] : []; };
export interface HitungTema { id: string; label: string; temui: string; kelas: number; siswa: number; cerita: string[] }
export function hitungTema(b: BukuGuru): HitungTema[] {
  return [...TEMA, LAIN].map((t) => {
    const S = b.siswa.filter((s) => temaDari(s.k).includes(t.id));
    return { id: t.id, label: t.label, temui: t.temui, kelas: b.kelas.filter((c) => c.tema.includes(t.id)).length, siswa: S.length, cerita: S.map((s) => (s.k.l.kulihat ?? "").trim()).filter(Boolean) };
  }).filter((t) => t.kelas + t.siswa > 0).sort((x, y) => y.kelas + y.siswa - (x.kelas + x.siswa));
}
export const sumberTema = (h: HitungTema) => [h.kelas && `${h.kelas} kelas`, h.siswa && `${h.siswa} lembar siswa`].filter(Boolean).join(" dan ");
/** Rancangan proyek tanpa nama siswa. Kutipan ditandai supaya guru memeriksa dulu sebelum dibagikan. */
export function rancanganProyek(h: HitungTema, b: BukuGuru): string {
  return `RANCANGAN PROYEK SISWA\n${h.label}\n${kepala(b) ? kepala(b) + "\n" : ""}
Mengapa tema ini
Muncul di ${sumberTema(h)}.
${h.cerita.length ? `\nCerita siswa, tanpa nama (periksa dulu sebelum dibagikan)\n${h.cerita.slice(0, 6).map((c) => `- “${c.length > 220 ? c.slice(0, 219).trimEnd() + "…" : c}”`).join("\n")}\n` : ""}
Pertanyaan yang dicari jawabannya
1. Siapa yang paling merasakan masalah ini, dan sejak kapan?
2. Apa yang sudah pernah dicoba, dan mengapa belum cukup?
3. Bagian mana yang bisa dikerjakan siswa dalam sebulan?

Yang perlu ditemui
${h.temui[0].toUpperCase() + h.temui.slice(1)}.

Langkah
1. Pekan pertama: tiap kelompok menemui dua orang dan mencatat ceritanya.
2. Pekan kedua: cocokkan cerita itu dengan data desa, sekolah, atau dinas.
3. Pekan ketiga: rancang satu percobaan kecil bersama orang yang mengalaminya.
4. Pekan keempat: jalankan, lalu tulis apa yang berubah dan apa yang tidak.

Hasil yang diserahkan
Catatan wawancara, satu halaman temuan, dan cerita percobaannya.

Batasnya
Tema ini berasal dari siswa yang bercerita, jadi belum mewakili seluruh sekolah. Untuk penelitian, tambahkan pengambilan sampel dan izin peserta.`;
}

/** Yang belum terjawab di lembar menjadi bahan bertanya. */
export function yangDigali(k: KirimanLembar): string[] {
  const l = k.l, ada = (x?: string) => (x ?? "").trim().length > 3, o: string[] = [];
  if (!ada(l.kulihat)) o.push("Masalah apa yang paling sering kamu lihat di sekitarmu, dan siapa yang mengalaminya?");
  if (!ada(l.kupunya)) o.push("Apa yang sering orang mintai tolong kepadamu?");
  if (!ada(l.mingguini)) o.push("Apa langkah terkecil yang bisa kamu kerjakan minggu ini?");
  if (!ada(l.menghidupi)) o.push("Siapa yang bersedia membayar untuk ini, dan mengapa?");
  const w = `${l.khawatir ?? ""} ${k.t ?? ""} ${l.minta ?? ""}`;
  if (/orang ?tua|ayah|ibu|bapak|mama|papa|umi|abi/i.test(w)) o.push("Menurutmu, apa yang paling dikhawatirkan orang tuamu?");
  if (/biaya|uang|mahal|ongkos|dana/i.test(w)) o.push("Berapa biaya yang sebenarnya dibutuhkan untuk langkah pertamanya?");
  o.push("Siapa yang sudah menjalani hal serupa dan bisa kamu temui?", "Kalau jalan ini tertutup, apa jalan berikutnya?");
  return o.slice(0, 5);
}
