// Sintesis: menyatukan yang sudah ditulis siswa di semua halaman, menunjukkan satu bagian yang kosong, lalu bertanya sesuai keadaannya. Tanpa AI.
import { BEKAL, type IdBekal } from "@/data/bekalContent";
import { kenaliDirimuContent } from "@/data/kenaliDirimuContent";
import { TEKS_SATU as T, type IdSisi, type IdTanya } from "@/data/satuContent";
import { BIDANG } from "@/data/tanggaContent";
import { kekuatan, untuk, type Catatan } from "@/lib/kisah";
import type { Isian } from "@/lib/rencana30";
import { susunTangga } from "@/lib/tangga";
import { tanpaMerendah } from "@/lib/tanpaMerendah";
type Rekam = Record<string, unknown>;
export interface Sisi { id: IdSisi; isi: string[] }
const teks = (x: unknown) => (typeof x === "string" ? x.trim() : ""), daftar = (x: unknown) => (Array.isArray(x) ? x.map(String) : []), besar = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const SOAL = kenaliDirimuContent.domains.flatMap((d) => d.prompts);
const jawab = (a: Rekam, id: string) => { const s = SOAL.find((x) => x.id === id)?.starter.replace(/\.\.\..*$/, "").trim() ?? "", t = teks(a[id]); const y = tanpaMerendah(s && t.startsWith(s) ? t.slice(s.length).trim() : t); return y.length >= 3 ? besar(y) : ""; };
/** `masalah` datang dari halaman, karena label pilihan Jalan Bakti dicari di sana. */
export function susunSisi(m: { a: Rekam; b: Rekam; j: Rekam; r: Rekam }, masalah: string[], kini: string): Sisi[] {
  const K = (m.r.kisah ?? []) as Catatan[], t = susunTangga(m.r as Isian, kini), alur = (m.j.alur ?? {}) as Rekam;
  const sering = Object.entries((m.b.pengalaman ?? {}) as Rekam).filter(([k, v]) => v === "sering" && k in BEKAL).map(([k]) => BEKAL[k as IdBekal].nama);
  const unik = (x: string[]) => [...new Set(x.map((y) => y.trim()).filter(Boolean))];
  return [
    { id: "suka", isi: unik([jawab(m.a, "d2_q1"), jawab(m.a, "d2_q3"), t ? BIDANG[t.bidang].label : ""]).slice(0, 2) },
    { id: "bisa", isi: unik([...sering, ...kekuatan(K).map(besar), ...daftar(alur.punya)]).slice(0, 5) },
    { id: "pegang", isi: unik([jawab(m.a, "d1_q2"), jawab(m.a, "d1_q1"), untuk(K) ? T.untuk(untuk(K)) : ""]).slice(0, 2) },
    { id: "masalah", isi: unik(masalah).slice(0, 4) },
    { id: "puncak", isi: unik([t?.puncak ?? "", t ? "" : jawab(m.a, "d4_q1")]) },
  ];
}
/** Satu pertanyaan, dipilih dari yang sudah dan belum ada. */
export function pilihTanya(S: Sisi[]): IdTanya {
  const ada = (id: IdSisi) => (S.find((x) => x.id === id)?.isi.length ?? 0) > 0, diri = ada("suka") || ada("bisa");
  if (!diri && !ada("masalah") && !ada("puncak")) return "kosong";
  if (!ada("masalah")) return ada("puncak") ? "tanpaSiapa" : "diriSaja";
  if (!diri) return "masalahSaja";
  return ada("puncak") ? "lengkap" : "tanpaPuncak";
}
