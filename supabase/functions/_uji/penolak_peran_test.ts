import { assert, assertFalse } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { PERAN_DITOLAK } from "../_shared/penolakPeran.ts";
const ditolak = ["Sekretaris Desa (Sekdes)", "Pendamping Desa", "Kader Posyandu Lansia", "Pengurus Karang Taruna", "Ketua BPD (Badan Permusyawaratan Desa)", "Relawan bencana", "Ketua PKK", "Pendamping PKH", "Pendamping Lokal Desa", "Staf Kelurahan", "Influencer TikTok", "Selebgram"];
const diterima = ["Petugas Laboratorium", "Pengurus Koperasi", "Petugas Pengawas Mutu Lingkungan", "Kepala Desa", "Guru SD", "Pendamping UMKM", "Koordinator Relawan Kebencanaan", "Kepala Dinas Sosial",
  "Perencana Wilayah dan Kota", "Perawat Komunitas", "Pekerja Sosial Pendamping Keluarga Rentan", "Pendiri BUMDes berbasis teknologi", "Perencana Pembangunan Desa"];
Deno.test("saringan hanya membuang yang disebut Raihan", () => { for (const t of ditolak) assert(PERAN_DITOLAK.test(t), t); });
Deno.test("profesi dan pemimpin desa lolos", () => { for (const t of diterima) assertFalse(PERAN_DITOLAK.test(t), t); });
