// Jejak Peta Bekal: skill yang sedang atau sudah dicoba pengguna lewat "Coba minggu ini".
// Dasar niat: Raihan 22 Jun 2026, skill tumbuh lewat "nyemplung"; 3 Jun 2026, «Tidak diminta input per skill juga,
// lelah sekali … lalu mereka klik-klik» dan «jangan sampai ini jadi asesmen»; 8 Jul 2026, Peta Hidup + coba minggu ini
// («cukup resonate … Bisa eksplor dan perdalam lagi?»); EVAL 29 Nov 2026 §2 butir 4 (pertumbuhan dari waktu ke waktu).
// Bentuknya jejak, bukan skor: tidak ada angka, lencana, atau peringkat. Disimpan di perangkat saja (pola perangkat.ts,
// kedaluwarsa 30 hari sejak terakhir dibuka, ikut terhapus oleh "hapus dari perangkat"). Isi jejak tidak dikirim ke server;
// yang terkirim hanya peristiwa analitik {jenis aksi, id skill} dengan pengenal sesi harian acak (track.ts), tanpa id akun.
import { bacaPerangkat, intipPerangkat, kunciPerangkat, tulisPerangkat } from "@/lib/perangkat";

export type StatusJejak = "mencoba" | "sudah";
/**
 * Rencana percobaan berpola MCII (mental contrasting with implementation intentions): hasil terbaik, hambatan dari dalam
 * diri, lalu rencana "kalau … maka aku …". Dasar: Gollwitzer & Sheeran (2006), 94 uji, d = 0,65; Duckworth dkk. (2011),
 * remaja SMA: latihan soal 60% lebih banyak. Semua isian opsional; hanya di perangkat, tidak dikirim ke server mana pun.
 */
export interface RencanaPercobaan { hasil?: string; hambatan?: string; kalau?: string; dibuat?: number }
/** Teks rencana (bisa memuat hambatan pribadi) dibuang 30 hari sesudah dibuat, tanpa diperpanjang saat halaman dibuka. */
export const UMUR_RENCANA_HARI = 30;
export function rencanaBerisi(r?: RencanaPercobaan): boolean {
  return !!r && [r.hasil, r.hambatan, r.kalau].some((t) => (t ?? "").trim().length > 0);
}
export interface JejakSimpul { status: StatusJejak; sejak: number; selesai?: number; rencana?: RencanaPercobaan }
export type Jejak = Record<string, JejakSimpul>;

const NAMA = "peta_jejak";
export const PERISTIWA_JEJAK = "sulu-jejak-peta";

export function pemilikJejak(uid: string | null | undefined): string {
  return uid || "tamu";
}

function buangRencanaLama(j: Jejak, kini: number): { j: Jejak; berubah: boolean } {
  const batas = kini - UMUR_RENCANA_HARI * 86_400_000;
  let berubah = false;
  const hasil: Jejak = {};
  for (const [k, v] of Object.entries(j)) {
    if (v?.rencana && (!rencanaBerisi(v.rencana) || (v.rencana.dibuat ?? 0) < batas)) {
      const { rencana: _r, ...sisa } = v;
      hasil[k] = sisa;
      berubah = true;
    } else hasil[k] = v;
  }
  return { j: hasil, berubah };
}

export function bacaJejak(uid: string | null | undefined, kini = Date.now()): Jejak {
  const j = bacaPerangkat<Jejak>(NAMA, pemilikJejak(uid));
  if (!j || typeof j !== "object") return {};
  const b = buangRencanaLama(j, kini);
  if (b.berubah) tulisPerangkat(NAMA, pemilikJejak(uid), b.j);
  return b.j;
}

/** Baca tanpa menyentuh masa simpan, untuk pendengar antar-tab. */
export function intipJejak(uid: string | null | undefined): Jejak {
  const j = intipPerangkat<Jejak>(NAMA, pemilikJejak(uid));
  return j && typeof j === "object" ? buangRencanaLama(j, Date.now()).j : {};
}

/** Apakah peristiwa storage menyangkut jejak pemilik ini (null = storage dibersihkan seluruhnya). */
export function kunciJejakCocok(kunci: string | null, uid: string | null | undefined): boolean {
  return kunci === null || kunci === kunciPerangkat(NAMA, pemilikJejak(uid));
}

/** Simpan rencana percobaan untuk satu simpul (memulai "mencoba" bila belum). Teks dipangkas 280 huruf per isian. */
export function simpanRencana(uid: string | null | undefined, simpul: string, r: RencanaPercobaan, kini = Date.now()): Jejak {
  const pangkas = (t?: string) => (t ?? "").trim().slice(0, 280) || undefined;
  const rencana: RencanaPercobaan = { hasil: pangkas(r.hasil), hambatan: pangkas(r.hambatan), kalau: pangkas(r.kalau), dibuat: kini };
  const j = { ...bacaJejak(uid) };
  const lama = j[simpul];
  j[simpul] = { status: lama?.status ?? "mencoba", sejak: lama?.sejak ?? kini, ...(lama?.selesai ? { selesai: lama.selesai } : {}), ...(rencanaBerisi(rencana) ? { rencana } : {}) };
  tulisPerangkat(NAMA, pemilikJejak(uid), j);
  try { window.dispatchEvent(new CustomEvent(PERISTIWA_JEJAK)); } catch { /* lingkungan tanpa window */ }
  return j;
}

/** Hapus teks rencana satu simpul; status percobaan tetap. */
export function hapusRencana(uid: string | null | undefined, simpul: string): Jejak {
  const j = { ...bacaJejak(uid) };
  if (j[simpul]?.rencana) {
    const { rencana: _r, ...sisa } = j[simpul];
    j[simpul] = sisa;
    tulisPerangkat(NAMA, pemilikJejak(uid), j);
    try { window.dispatchEvent(new CustomEvent(PERISTIWA_JEJAK)); } catch { /* lingkungan tanpa window */ }
  }
  return j;
}

/** Mulai ulang "mencoba" dari hari ini (tombol "Coba lagi"). */
export function ulangJejak(uid: string | null | undefined, simpul: string, kini = Date.now()): Jejak {
  const j = { ...bacaJejak(uid) };
  j[simpul] = { status: "mencoba", sejak: kini, ...(j[simpul]?.rencana ? { rencana: j[simpul].rencana } : {}) };
  tulisPerangkat(NAMA, pemilikJejak(uid), j);
  try { window.dispatchEvent(new CustomEvent(PERISTIWA_JEJAK)); } catch { /* lingkungan tanpa window */ }
  return j;
}

/** Simpul yang sedang dicoba sejak minimal `hari` hari lalu, terlama dulu (untuk sapaan kembali). */
export function mencobaLama(j: Jejak, hari = 7, kini = Date.now()): string[] {
  return Object.entries(j)
    .filter(([, v]) => v.status === "mencoba" && kini - v.sejak >= hari * 86400000)
    .sort((a, b) => a[1].sejak - b[1].sejak)
    .map(([k]) => k);
}

/** Ubah status satu simpul. status null = hapus jejak simpul itu. Mengembalikan jejak baru. */
export function aturJejak(uid: string | null | undefined, simpul: string, status: StatusJejak | null, kini = Date.now()): Jejak {
  const j = { ...bacaJejak(uid) };
  if (status === null) delete j[simpul];
  else if (status === "mencoba") j[simpul] = { status, sejak: j[simpul]?.sejak ?? kini, ...(j[simpul]?.rencana ? { rencana: j[simpul].rencana } : {}) };
  else j[simpul] = { status, sejak: j[simpul]?.sejak ?? kini, selesai: kini, ...(j[simpul]?.rencana ? { rencana: j[simpul].rencana } : {}) };
  tulisPerangkat(NAMA, pemilikJejak(uid), j);
  try { window.dispatchEvent(new CustomEvent(PERISTIWA_JEJAK)); } catch { /* lingkungan tanpa window */ }
  return j;
}

/** Ringkasan untuk Petaku: id simpul per status, terbaru dulu. */
export function ringkasJejak(j: Jejak): { mencoba: string[]; sudah: string[] } {
  const urut = Object.entries(j).sort((a, b) => (b[1].selesai ?? b[1].sejak) - (a[1].selesai ?? a[1].sejak));
  return {
    mencoba: urut.filter(([, v]) => v.status === "mencoba").map(([k]) => k),
    sudah: urut.filter(([, v]) => v.status === "sudah").map(([k]) => k),
  };
}
