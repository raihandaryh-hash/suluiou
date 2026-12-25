// Peta Bekal Rancanganku: mesin AI yang menyusun bekal khusus untuk rancangan pengguna (Raihan 29 Nov 2026 12.56).
// v1 memakai fungsi Tanya Sulu (career-chat) yang sudah tayang: lapis distress, samaran, gerbang akun ikut berlaku.
// Keluaran model diminta berupa JSON; klien memvalidasi dan menormalkan (nama skill peta dicocokkan ke simpul).
// Uji perilaku model 29 Nov (7 kasus lewat fungsi tayang): JSON utuh dengan batas panjang; "Kreativitas" muncul
// sebagai nama peta (ditangani SINONIM); skill peta kadang masuk "di luar peta" (dipindah); penulis yang dalam
// bahaya dijawab server dengan pertolongan; kasus "terkenal dan kaya" diarahkan merumuskan siapa yang dibantu.
import { api } from "@/services/api";
import type { TingkatDistress } from "@/lib/distress";
import { hanyaPertolongan, pertolonganCadangan, pertolonganDari } from "@/lib/pertolongan";
import { NODES } from "@/data/skillMapContent";
import { bacaPerangkat, tulisPerangkat } from "@/lib/perangkat";

export interface BekalButir { skill: string; kenapa: string; caraMulai?: string; simpul?: string }
export interface PetaBekalRancangan {
  dariPeta: BekalButir[];
  diLuarPeta: BekalButir[];
  urutan: string[];
  tanyaSiapa: string[];
  kataKunci: string[];
  cekRealita: string;
}
/** `pertolongan` tampil di samping peta atau galat bila penulisnya sedang berat. */
export type HasilAI = (
  | { jenis: "ok"; peta: PetaBekalRancangan }
  | { jenis: "distress"; tingkat: "bahaya_langsung" | "tanda_berat" }
  | { jenis: "galat"; pesan: "jaringan" | "status" | "format" | "kuota" | "laju"; status?: number }
) & { pertolongan?: TingkatDistress | null };

const SIMPUL_UMUM = NODES.filter((n) => n.layer <= 2);
// Sinonim yang lazim keluar dari model.
const SINONIM: Record<string, string> = {
  kreativitas: "berpikir-kreatif",
  "berpikir kritis": "berpikir-analitis",
  "problem solving": "berpikir-analitis",
  "pemecahan masalah": "berpikir-analitis",
  komunikasi: "komunikasi-kompleks",
  kepemimpinan: "kepemimpinan",
  "literasi digital": "literasi-teknologi",
  "literasi ai": "literasi-ai",
  adaptabilitas: "resiliensi",
  empati: "empati",
  "manajemen proyek": "manajemen-proyek",
  mentoring: "mengajar",
};
const normal = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

/** Cocokkan nama skill ke simpul peta lapis 0 sampai 2: persis, sinonim, atau awalan nama simpul. */
export function cocokSimpul(nama: string): string | undefined {
  const n = normal(nama);
  if (!n) return undefined;
  const persis = SIMPUL_UMUM.find((x) => normal(x.name) === n);
  if (persis) return persis.id;
  if (SINONIM[n]) return SINONIM[n];
  // Awalan hanya untuk nama dua kata atau lebih, supaya "Berpikir" saja tidak ditebak.
  if (n.split(" ").length < 2) return undefined;
  const awalan = SIMPUL_UMUM.find((x) => normal(x.name).startsWith(n + " ") || n === normal(x.name));
  return awalan?.id;
}

export function susunPesan(bangun: string, untuk: string): string {
  const daftar = SIMPUL_UMUM.map((n) => n.name).join("; ");
  return `[PETA BEKAL RANCANGAN] Yang ingin kubangun: ${bangun.trim()}. Untuk siapa atau masalahnya: ${untuk.trim() || "belum kutentukan"}.
Daftar skill di Peta Bekal Sulu: ${daftar}.
Susun peta bekal khusus untuk rancangan ini. Balas HANYA satu objek JSON yang ringkas, tanpa teks lain dan tanpa blok kode, bentuknya:
{"dariPeta":[{"skill":"","kenapa":""}],"diLuarPeta":[{"skill":"","kenapa":"","caraMulai":""}],"urutan":["","",""],"tanyaSiapa":[""],"kataKunci":[""],"cekRealita":""}
Aturan: dariPeta 3 sampai 4 butir, nama skill disalin persis dari daftar; diLuarPeta 3 sampai 4 skill yang khas untuk rancangan ini dan tidak ada di daftar; tiap "kenapa" dan "caraMulai" paling banyak 18 kata; urutan tepat 3 langkah; tanyaSiapa 2 sampai 3; kataKunci 3 sampai 4; cekRealita satu pertanyaan riset untuk mencari data dan berita terbaru tentang rancangan ini; tanyaSiapa berisi jenis orang (guru, orang tua, praktisi, komunitas atau lembaga resmi), tanpa nama orang nyata dan tanpa ajakan menghubungi orang asing lewat pesan pribadi; jangan menilai rancangan layak atau tidak layak dan jangan menilai kemampuan penggunanya; tanpa angka statistik; tanpa janji penghasilan; bahasa Indonesia sehari-hari yang sederhana. Bila rancangan hanya mengejar terkenal atau kaya, langkah pertama di urutan mengajak merumuskan siapa yang ingin ia bantu dan masalah apa yang ingin ia selesaikan.`;
}

const teks = (v: unknown, maks = 220) => (typeof v === "string" ? v.trim().slice(0, maks) : "");
const daftarTeks = (v: unknown, n: number) => (Array.isArray(v) ? v.map((x) => teks(x)).filter(Boolean).slice(0, n) : []);

/** Validasi dan normalkan JSON model. Nama peta yang dikenali ditautkan ke simpul; "di luar peta" yang ternyata ada di peta dipindah. */
export function rapikanKeluaran(mentah: string): PetaBekalRancangan | null {
  const bersih = mentah.replace(/^\s*```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  const awal = bersih.indexOf("{");
  const akhir = bersih.lastIndexOf("}");
  if (awal < 0 || akhir <= awal) return null;
  let j: Record<string, unknown>;
  try {
    j = JSON.parse(bersih.slice(awal, akhir + 1));
  } catch {
    return null;
  }
  const butir = (v: unknown): BekalButir[] =>
    Array.isArray(v)
      ? v
          .map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {}))
          .map((x) => ({ skill: teks(x.skill, 80), kenapa: teks(x.kenapa), caraMulai: teks(x.caraMulai) || undefined }))
          .filter((x) => x.skill)
      : [];
  const dari: BekalButir[] = [];
  const luar: BekalButir[] = [];
  for (const b of [...butir(j.dariPeta), ...butir(j.diLuarPeta)]) {
    const simpul = cocokSimpul(b.skill);
    if (simpul) {
      if (!dari.some((d) => d.simpul === simpul)) dari.push({ ...b, skill: NODES.find((n) => n.id === simpul)?.name ?? b.skill, simpul });
    } else if (!luar.some((l) => normal(l.skill) === normal(b.skill))) {
      luar.push(b);
    }
  }
  const peta: PetaBekalRancangan = {
    dariPeta: dari.slice(0, 5),
    diLuarPeta: luar.slice(0, 6),
    urutan: daftarTeks(j.urutan, 4),
    tanyaSiapa: daftarTeks(j.tanyaSiapa, 4),
    kataKunci: daftarTeks(j.kataKunci, 5),
    cekRealita: teks(j.cekRealita, 300),
  };
  return peta.dariPeta.length + peta.diLuarPeta.length > 0 ? peta : null;
}

/** Panggil sekali; bila keluaran tidak terbaca (uji 29 Nov: 1 dari 9 kasus), coba sekali lagi. */
export async function mintaPetaBekal(bangun: string, untuk: string): Promise<HasilAI> {
  const h = await mintaSekali(bangun, untuk);
  return h.jenis === "galat" && h.pesan === "format" ? mintaSekali(bangun, untuk) : h;
}

/** Panggil Tanya Sulu dengan pesan terstruktur, kumpulkan aliran SSE, lalu rapikan. */
async function mintaSekali(bangun: string, untuk: string): Promise<HasilAI> {
  let resp: Response;
  try {
    resp = await api.careerChat([{ role: "user", content: susunPesan(bangun, untuk) }], { studentProfile: null });
  } catch {
    return { jenis: "galat", pesan: "jaringan", pertolongan: pertolonganCadangan(bangun, untuk) };
  }
  if (resp.status === 429) {
    // Gelombang 0 (temuan Neon 3.2): jatah harian habis dibedakan dari laju per menit, supaya pengguna tidak
    // mencoba ulang percuma. Kode dari supabase/functions/_shared/gerbang.ts (`kuota_harian`).
    const j = await resp.json().catch(() => null);
    return { jenis: "galat", pesan: j?.kode === "kuota_harian" ? "kuota" : "laju", status: 429 };
  }
  if (!resp.ok) return { jenis: "galat", pesan: "status", status: resp.status, pertolongan: pertolonganCadangan(bangun, untuk) };
  if (resp.headers.get("content-type")?.includes("application/json")) {
    const j = await resp.json().catch(() => null);
    const berhenti = hanyaPertolongan(j);
    if (berhenti) return { jenis: "distress", tingkat: berhenti };
    return { jenis: "galat", pesan: "format" };
  }
  const isi = await resp.text();
  let out = "";
  let pertolongan: TingkatDistress | null = null;
  for (const baris of isi.split("\n")) {
    if (!baris.startsWith("data: ")) continue;
    try {
      const p = JSON.parse(baris.slice(6));
      pertolongan = pertolonganDari(p) ?? pertolongan;
      out += p.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    } catch {
      /* baris tidak lengkap diabaikan */
    }
  }
  const peta = rapikanKeluaran(out);
  return peta ? { jenis: "ok", peta, pertolongan } : { jenis: "galat", pesan: "format", pertolongan };
}

// Simpanan di perangkat per akun (mode perangkat: kedaluwarsa 30 hari, ikut terhapus "Hapus dari perangkat ini"),
// supaya di HP atau lab yang dipakai bergantian hasil seseorang tidak tampil ke orang lain.
const NAMA_SIMPANAN = "peta_bekal_rancangan";
export interface Simpanan { bangun: string; untuk: string; peta: PetaBekalRancangan; pada: number }
export function bacaSimpanan(uid: string | null | undefined): Simpanan | null {
  if (!uid) return null;
  const v = bacaPerangkat<Simpanan>(NAMA_SIMPANAN, uid);
  return v && v.peta ? v : null;
}
export function simpanDiPerangkat(uid: string | null | undefined, s: Simpanan) {
  if (uid) tulisPerangkat(NAMA_SIMPANAN, uid, s);
}
