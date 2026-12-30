// Bengkel: mesin yang menangkap bara dari kisah dan mengubahnya menjadi sesuatu yang dipakai orang. Tujuh bagian, satu yang terbuka pada satu waktu.
// Akar (Raihan 30 Des 2026 12.12): «do not let the ember … just go off like that … It must be captured in an engine. If you have no engines, no pipelines … nothing happens tomorrow or 10 days after, or 2 weeks, or even a year».
// Urutannya mengikuti caranya sendiri: melihat, mencari literatur dan praktik terbaik, bertanya ke orang yang paham, menimbang, membuat, lalu dipakai orang.
import { daftarAkun } from "@/lib/daftarAkun";
import { ics, lipat, tambahHari } from "@/lib/rencana30";
export type IdBagian = "lihat" | "cari" | "tanya" | "timbang" | "buat" | "pakai";
export const BAGIAN: IdBagian[] = ["lihat", "cari", "tanya", "timbang", "buat", "pakai"];
export type Bentuk = "benda" | "digital" | "kegiatan" | "usaha" | "ilmu";
export interface Proyek { id: string; d: string; asal: string; apa: string; untuk: string; bentuk: Bentuk;
  /** Isian tiap bagian; yang sudah punya tanggal di `beres` selesai. */
  isi: Record<string, string>; beres: Partial<Record<IdBagian, string>>; ubah: string; putaran: number; tutup?: string }
export const KUNCI_BENGKEL = "bengkel";
const BENTUK: Bentuk[] = ["benda", "digital", "kegiatan", "usaha", "ilmu"], sah = (x: Proyek) => typeof x?.apa === "string" && Boolean(x.apa) && BENTUK.includes(x.bentuk) && Boolean(x.isi) && Boolean(x.beres);
const daftar = daftarAkun<Proyek>("sulu_bengkel_v1", KUNCI_BENGKEL, (a) => a.filter(sah).sort((x, y) => (x.ubah < y.ubah ? 1 : x.ubah > y.ubah ? -1 : 0)).slice(0, 30));
export const bacaBengkel = daftar.baca, simpanBengkel = daftar.simpan, hapusBengkel = daftar.hapus, selaraskanBengkel = daftar.selaraskan;
export const proyekBaru = (id: string, d: string, p: Pick<Proyek, "asal" | "apa" | "untuk" | "bentuk">): Proyek => ({ id, d, ...p, isi: {}, beres: {}, ubah: d, putaran: 1 });
export const kini = (p: Proyek): IdBagian | null => (p.tutup ? null : BAGIAN.find((b) => !p.beres[b]) ?? null);
export const berjalan = (P: Proyek[]) => P.find((p) => !p.tutup) ?? null;
/** Nyala apinya: penuh saat baru disentuh, mengecil sampai seperempat dalam tiga minggu, tidak pernah padam. */
export const nyala = (p: Proyek, hari: string) => { const n = Math.max(0, (Date.parse(hari) - Date.parse(p.ubah)) / 864e5); return Math.max(0.25, 1 - (n / 21) * 0.75); };
/** Yang wajib ada sebelum satu bagian boleh ditutup. Bertanya boleh dilewati: orang yang ditanya tidak selalu menjawab. */
export const WAJIB: Record<IdBagian, string[]> = { lihat: ["lihat"], cari: ["temu1"], tanya: [], timbang: ["kecil"], buat: ["jadi"], pakai: ["kata"] };
export const boleh = (p: Proyek, b: IdBagian) => WAJIB[b].every((k) => Boolean(p.isi[k]?.trim()));
export const bereskan = (p: Proyek, b: IdBagian, d: string): Proyek => (boleh(p, b) ? { ...p, beres: { ...p.beres, [b]: d }, ubah: d } : p);
/** Putaran berikutnya: yang dipelajari dari pemakainya dibawa, bagian membuat dan memakai dibuka lagi. */
export const putarLagi = (p: Proyek, d: string): Proyek => { const { timbang: _t, buat: _b, pakai: _p, ...beres } = p.beres; void _t; void _b; void _p; const n = p.putaran; return { ...p, beres, putaran: n + 1, ubah: d, isi: { ...p.isi, [`kata_${n}`]: p.isi.kata ?? "", [`jadi_${n}`]: p.isi.jadi ?? "", kecil: "", jadi: "", kata: "" } }; };
const q = (s: string) => encodeURIComponent(s.replace(/\s+/g, " ").trim());
/** Tempat mencari yang berbeda jawabannya: cara, ilmu, dan yang sudah pernah gagal. */
export function pencarian(p: Pick<Proyek, "apa" | "bentuk">): Array<{ id: "video" | "luar" | "ilmu" | "ilmuID" | "gagal" | "kode"; u: string }> {
  const g = "https://www.google.com/search?q="; const o: Array<{ id: "video" | "luar" | "ilmu" | "ilmuID" | "gagal" | "kode"; u: string }> = [
    { id: "video", u: `https://www.youtube.com/results?search_query=${q(`cara ${p.apa} sederhana`)}` }, { id: "luar", u: g + q(`${p.apa} low cost community project case study in English`) }, { id: "ilmuID", u: `https://garuda.kemdiktisaintek.go.id/documents?q=${q(p.apa)}` }, { id: "ilmu", u: `https://scholar.google.com/scholar?q=${q(p.apa)}` }, { id: "gagal", u: g + q(`${p.apa} kendala kegagalan evaluasi program`) }];
  if (p.bentuk === "digital") o.splice(2, 0, { id: "kode", u: `https://github.com/search?type=repositories&q=${q(p.apa)}` }); return o;
}
const kecilkan = (s: string) => { const x = s.trim().replace(/[.!?]+$/, ""); return x ? x[0].toLowerCase() + x.slice(1) : x; };
/** "membuat saringan", "membaca kontrak kerja", "menjalankan kelas sore": kata kerjanya mengikuti bentuk, tanpa dobel. */
export const kerjaan = (p: Pick<Proyek, "apa" | "bentuk">) => { const x = kecilkan(p.apa); return /^(me|ber)[a-z]{3,}/.test(x) ? x : `${{ benda: "membuat", digital: "membuat", kegiatan: "menjalankan", usaha: "membuka", ilmu: "menguasai" }[p.bentuk]} ${x}`; };
/** Pesan untuk orang yang paham: siapa aku, apa yang sudah kukerjakan sendiri, dan satu pertanyaan yang bisa dijawab singkat. */
export const pesanAhli = (p: Proyek, siapa: string) => [`Assalamualaikum, ${siapa}.`, `Saya siswa yang sedang mencoba ${kerjaan(p)}${p.untuk ? ` untuk ${kecilkan(p.untuk)}` : ""}.`, p.isi.lihat ? `Saya sudah melihat langsung keadaannya: ${kecilkan(p.isi.lihat)}.` : "", p.isi.temu1 ? `Saya juga sudah mencari contohnya dan menemukan ${kecilkan(p.isi.temu1)}.` : "", `Satu hal yang belum saya pahami: ${p.isi.bingung ? kecilkan(p.isi.bingung) : "…"}?`, "Bila Bapak atau Ibu berkenan, jawaban singkat pun sangat membantu saya. Terima kasih."].filter(Boolean).join("\n\n");
/** Tiga pengingat: besok, dua minggu lagi, dan setahun lagi. */
export function kalenderBengkel(p: Proyek, d: string): string {
  const acara = (n: number, judul: string) => { const t = tambahHari(d, n).replace(/-/g, ""); return ["BEGIN:VEVENT", `UID:bengkel-${p.id}-${n}@sulu`, `DTSTAMP:${d.replace(/-/g, "")}T000000Z`, `DTSTART:${t}T160000`, "DURATION:PT15M", `SUMMARY:${ics(judul)}`, `DESCRIPTION:${ics(`${p.apa}. Buka Bengkel di Sulu, kerjakan satu bagian.`)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${ics(judul)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"]; };
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sulu//Bengkel//ID", "CALSCALE:GREGORIAN", ...acara(1, `Mulai: ${p.apa}`), ...acara(14, `Dua minggu: ${p.apa}, sudah sampai mana?`), ...acara(365, `Setahun: siapa yang memakai ${p.apa}?`), "END:VCALENDAR"].map(lipat).join("\r\n") + "\r\n";
}
