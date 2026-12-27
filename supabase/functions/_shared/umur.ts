// Peran dan umur akun. Murni, tanpa jaringan, supaya bisa diuji.
// KEPUTUSAN Raihan 25 Des 2026 23.36: peran dan umur boleh diubah sendiri kapan saja.
export type Peran = "siswa" | "mahasiswa" | "orang_tua" | "guru_bk" | "guru" | "umum";
export const PERAN: Peran[] = ["siswa", "mahasiswa", "orang_tua", "guru_bk", "guru", "umum"];
export type Jenjang = "kelas_10_11" | "kelas_12" | "baru_lulus" | null;

export interface MetaUmur {
  peran?: Peran;
  jenjang?: Jenjang;
  mahasiswa_iou?: boolean; // hanya untuk isi (jam bakti, rujukan HSA), bukan keselamatan
  dewasa?: boolean;
  umur_terkunci?: boolean;
  umur_ditulis_pada?: string; // ISO, tulisan pertama
  umur_sumber?: string; // diri | backfill_* | aktivasi_peserta | admin
}

export interface Permintaan {
  peran: Peran;
  jenjang?: Jenjang;
  mahasiswaIou?: boolean;
  menyatakan18: boolean;
}

/** Siswa selalu di bawah 18; peran lain dewasa hanya bila menyatakan 18+. */
export function dewasaDari(p: Permintaan): boolean {
  return p.peran !== "siswa" && p.menyatakan18 === true;
}

export type Hasil =
  | { ok: true; meta: MetaUmur }
  | { ok: false; alasan: "peran_tidak_dikenal" };

/** Putuskan tulisan baru. Selalu boleh diubah sendiri; waktu dan sumber tulisan pertama dipertahankan. */
export function putuskanTulisan(lama: MetaUmur, p: Permintaan, sekarang: Date): Hasil {
  if (!PERAN.includes(p.peran)) return { ok: false, alasan: "peran_tidak_dikenal" };
  const dewasaBaru = dewasaDari(p);
  const jenjang = p.peran === "siswa" ? (p.jenjang ?? null) : null;
  const mahasiswa_iou = p.peran === "mahasiswa" && p.mahasiswaIou === true;
  if (!lama.umur_terkunci) {
    return { ok: true, meta: { peran: p.peran, jenjang, mahasiswa_iou, dewasa: dewasaBaru, umur_terkunci: true, umur_ditulis_pada: sekarang.toISOString(), umur_sumber: "diri" } };
  }
  return { ok: true, meta: { ...lama, peran: p.peran, jenjang, mahasiswa_iou, dewasa: dewasaBaru } };
}
