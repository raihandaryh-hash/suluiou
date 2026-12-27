// Peran dan umur akun. Murni, tanpa jaringan, supaya bisa diuji.
// KEPUTUSAN Raihan 25 Des 2026 23.36: peran dan umur boleh diubah sendiri kapan saja. Yang tetap dijaga hanya asesmen:
// akun yang tadinya tercatat di bawah 18 tidak membuka asesmen dengan mengubah umurnya sendiri.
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
  /** Pernah tercatat di bawah 18 lalu berubah menjadi dewasa: asesmen menunggu pemeriksaan admin. */
  asesmen_perlu_cek?: boolean;
}

export const MASA_RALAT_MS = 15 * 60 * 1000;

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

/**
 * Putuskan tulisan baru.
 * - Selalu boleh diubah sendiri.
 * - Salah klik yang diperbaiki dalam 15 menit pertama tidak meninggalkan tanda. Sesudah itu (atau akun hasil
 *   backfill/aktivasi kode), perubahan dari di bawah 18 ke dewasa menandai akun supaya asesmen tetap tertutup.
 */
export function putuskanTulisan(lama: MetaUmur, p: Permintaan, sekarang: Date): Hasil {
  if (!PERAN.includes(p.peran)) return { ok: false, alasan: "peran_tidak_dikenal" };
  const dewasaBaru = dewasaDari(p);
  const jenjang = p.peran === "siswa" ? (p.jenjang ?? null) : null;
  const mahasiswa_iou = p.peran === "mahasiswa" && p.mahasiswaIou === true;
  if (!lama.umur_terkunci) {
    return { ok: true, meta: { peran: p.peran, jenjang, mahasiswa_iou, dewasa: dewasaBaru, umur_terkunci: true, umur_ditulis_pada: sekarang.toISOString(), umur_sumber: "diri" } };
  }
  const ditulis = lama.umur_ditulis_pada ? Date.parse(lama.umur_ditulis_pada) : NaN;
  const dalamRalat = lama.umur_sumber === "diri" && Number.isFinite(ditulis) && sekarang.getTime() - ditulis <= MASA_RALAT_MS;
  if (dalamRalat) {
    return { ok: true, meta: { ...lama, peran: p.peran, jenjang, mahasiswa_iou, dewasa: dewasaBaru } };
  }
  const asesmen_perlu_cek = lama.asesmen_perlu_cek === true || (dewasaBaru && lama.dewasa !== true);
  return { ok: true, meta: { ...lama, peran: p.peran, jenjang, mahasiswa_iou, dewasa: dewasaBaru, asesmen_perlu_cek } };
}
