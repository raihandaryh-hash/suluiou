// src/lib/notes.ts
// Skema penyimpanan catatan-baca "Catatanku" — dipakai bersama oleh:
//   (1) Insight (per-section) & SkillMap (per-node) untuk menangkap catatan saat membaca
//   (2) D "Surat Perjalanan" (/ringkasan) untuk menghimpunnya jadi satu dokumen
// Gelombang 0 (KEPUTUSAN Raihan 30 Nov 2026 16.15, temuan Neon 3.1): catatan kini disimpan per pemilik lewat lapisan
// perangkat (src/lib/perangkat.ts): kunci `sulu.perangkat.v1.catatan.<pemilik>`, kedaluwarsa 30 hari sejak terakhir
// dibuka, ikut terhapus oleh "Hapus dari perangkat ini". Sebelumnya satu kunci global `sulu_notes_v1` tanpa pemilik
// dan tanpa kedaluwarsa, sehingga catatan satu akun terbaca akun lain di perangkat yang sama.
// Catatan lama di kunci global dipindah sekali ke AKUN pertama yang membukanya (bukan ke "tamu"), lalu kunci lama dihapus.
// Catatan yang ditulis sebagai tamu ikut digabung ke akun saat akun pertama kali membuka catatan, seperti perilaku lama
// (catatan sebelum masuk tetap terlihat sesudah masuk). Siswa memakai HP sendiri (Raihan 28 Nov 2026), jadi akun pertama
// hampir selalu pemilik catatan itu (pemeriksa Gelombang 0, temuan 3).
import { bacaPerangkat, intipPerangkat, kunciPerangkat, tulisPerangkat } from "@/lib/perangkat";

const NAMA = "catatan";
export const KUNCI_CATATAN_LAMA = "sulu_notes_v1";

export type NoteSource = "insight" | "skillmap";

export interface SuluNote {
  id: string;          // unik: `${source}:${anchor}` (1 catatan per anchor; upsert)
  source: NoteSource;  // dari halaman mana
  anchor: string;      // sectionId (Insight) atau nodeId (SkillMap)
  label: string;       // judul manusiawi untuk ditampilkan di Surat Perjalanan
  text: string;        // isi catatan user
  ts: number;          // epoch ms terakhir disimpan
}

/** Pemilik catatan: id akun, atau "tamu" bila belum masuk (sama dengan jejak Peta Bekal). */
export function pemilikCatatan(uid: string | null | undefined): string {
  return uid || "tamu";
}

/** Kunci penyimpanan catatan milik `pemilik`, untuk mencocokkan peristiwa storage antar-tab. */
export function kunciCatatan(pemilik: string): string {
  return kunciPerangkat(NAMA, pemilik);
}

function sahCatatan(n: unknown): n is SuluNote {
  if (!n || typeof n !== "object") return false;
  const c = n as Record<string, unknown>;
  return typeof c.id === "string" && (c.source === "insight" || c.source === "skillmap") &&
    typeof c.anchor === "string" && typeof c.label === "string" && typeof c.text === "string" && typeof c.ts === "number";
}

const TAMU = "tamu";

function bacaDaftar(mentah: string | null): SuluNote[] {
  if (!mentah) return [];
  try {
    const p = JSON.parse(mentah);
    return Array.isArray(p) ? p.filter(sahCatatan) : [];
  } catch { return []; }
}

/**
 * Untuk akun sungguhan (bukan "tamu"): gabungkan sekali catatan dari kunci global lama dan dari pemilik "tamu" ke akun ini,
 * lalu hapus keduanya. Bila id sama, yang lebih baru menang. Untuk "tamu" tidak ada pindahan: kunci lama menunggu akun.
 */
export function pindahkanCatatanLama(pemilik: string): void {
  if (pemilik === TAMU) return;
  let lama: SuluNote[] = [];
  let adaLama = false;
  try {
    const m = localStorage.getItem(KUNCI_CATATAN_LAMA);
    adaLama = m !== null;
    lama = bacaDaftar(m);
  } catch { return; }
  const tamu = intipPerangkat<unknown>(NAMA, TAMU);
  const dariTamu: SuluNote[] = Array.isArray(tamu) ? tamu.filter(sahCatatan) : [];
  if (!adaLama && dariTamu.length === 0) return;
  const kini = bacaPerangkat<unknown>(NAMA, pemilik);
  const ada: SuluNote[] = Array.isArray(kini) ? kini.filter(sahCatatan) : [];
  const gabung = new Map<string, SuluNote>();
  for (const n of [...lama, ...dariTamu, ...ada]) {
    const sebelum = gabung.get(n.id);
    if (!sebelum || n.ts >= sebelum.ts) gabung.set(n.id, n);
  }
  if (gabung.size > 0) tulisPerangkat(NAMA, pemilik, [...gabung.values()]);
  try {
    localStorage.removeItem(KUNCI_CATATAN_LAMA);
    localStorage.removeItem(kunciPerangkat(NAMA, TAMU));
  } catch { /* abaikan */ }
}

function safeRead(pemilik: string): SuluNote[] {
  pindahkanCatatanLama(pemilik);
  const d = bacaPerangkat<unknown>(NAMA, pemilik);
  return Array.isArray(d) ? d.filter(sahCatatan) : [];
}

function safeWrite(pemilik: string, notes: SuluNote[]): void {
  tulisPerangkat(NAMA, pemilik, notes);
}

/** Semua catatan pemilik, terbaru dulu. */
export function getAllNotes(pemilik: string): SuluNote[] {
  return safeRead(pemilik).sort((a, b) => b.ts - a.ts);
}

/** Baca tanpa memperpanjang masa simpan (untuk pendengar peristiwa storage antar-tab). */
export function intipNotes(pemilik: string): SuluNote[] {
  const d = intipPerangkat<unknown>(NAMA, pemilik);
  return (Array.isArray(d) ? d.filter(sahCatatan) : []).sort((a, b) => b.ts - a.ts);
}

/** Catatan untuk satu anchor (section/node) tertentu, atau null. */
export function getNote(pemilik: string, source: NoteSource, anchor: string): SuluNote | null {
  const id = `${source}:${anchor}`;
  return safeRead(pemilik).find((n) => n.id === id) ?? null;
}

/** Catatan untuk satu source (mis. semua catatan SkillMap). */
export function getNotesBySource(pemilik: string, source: NoteSource): SuluNote[] {
  return safeRead(pemilik)
    .filter((n) => n.source === source)
    .sort((a, b) => b.ts - a.ts);
}

/**
 * Simpan/timpa catatan untuk satu anchor. Teks kosong → hapus catatan.
 * Mengembalikan daftar catatan terbaru (untuk update state pemanggil).
 */
export function upsertNote(
  pemilik: string,
  source: NoteSource,
  anchor: string,
  label: string,
  text: string
): SuluNote[] {
  const id = `${source}:${anchor}`;
  const notes = safeRead(pemilik).filter((n) => n.id !== id);
  const trimmed = text.trim();
  if (trimmed.length > 0) {
    notes.push({ id, source, anchor, label, text: trimmed, ts: Date.now() });
  }
  safeWrite(pemilik, notes);
  return notes.sort((a, b) => b.ts - a.ts);
}

/** Hapus catatan satu anchor. */
export function removeNote(pemilik: string, source: NoteSource, anchor: string): SuluNote[] {
  const id = `${source}:${anchor}`;
  const notes = safeRead(pemilik).filter((n) => n.id !== id);
  safeWrite(pemilik, notes);
  return notes.sort((a, b) => b.ts - a.ts);
}

/** Jumlah total catatan pemilik (untuk indikator UI). */
export function countNotes(pemilik: string, source?: NoteSource): number {
  const all = safeRead(pemilik);
  return source ? all.filter((n) => n.source === source).length : all.length;
}
