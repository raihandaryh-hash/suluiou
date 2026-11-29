// Proposal Diri · menyusun isi dari isian fase yang sudah ada (tanpa server baru).
// Pengguna masuk: bacaFase (server bila berizin, perangkat bila tidak). Tamu: kunci localStorage tiap halaman.
import { bacaFase, simpanFase } from "@/lib/perangkat";
import { LABELS_2A, LABELS_2B, RA_LABELS, labelJB } from "@/lib/suratPerjalanan";
import { getNotesBySource } from "@/lib/notes";
import { PILIHAN_PENGALAMAN } from "@/data/kenaliSkillContent";
import { proposalDiriContent as T } from "@/data/proposalDiriContent";

type Rekam = Record<string, unknown>;

export interface MentahPerjalanan {
  a: Rekam; // phase_2a_inventory
  b: Rekam; // phase_2b_skills
  j: Rekam; // phase_3_jalan_bakti
  r: Rekam; // phase_5_action_plan (juga rumah isian Proposal Diri)
}

const LS = {
  a: "sulu_phase2a",
  b: "sulu_phase2b",
  j: "jalan_bakti_v1",
  r: "sulu_phase5_action_plan",
} as const;

// Isian khas Proposal Diri disimpan di data fase 5 (Rencana Aksi), karena berupa catatan datar
// dan RencanaAksi memuat ulang seluruh objek ({ ...kosong, ...tersimpan }), sehingga kunci ini tidak hilang.
export const KUNCI_IDENTITAS = "proposal_identitas";
export const KUNCI_TANYA = "proposal_tanya";

function bacaLokal(k: string): Rekam {
  try {
    const raw = localStorage.getItem(k);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === "object" ? (v as Rekam) : {};
  } catch {
    return {};
  }
}

export async function muatPerjalanan(userId: string | null): Promise<MentahPerjalanan> {
  if (!userId) return { a: bacaLokal(LS.a), b: bacaLokal(LS.b), j: bacaLokal(LS.j), r: bacaLokal(LS.r) };
  const [a, b, j, r] = await Promise.all([
    bacaFase("phase_2a_inventory", userId),
    bacaFase("phase_2b_skills", userId),
    bacaFase("phase_3_jalan_bakti", userId),
    bacaFase("phase_5_action_plan", userId),
  ]);
  const isi = (x: { data: { data: unknown } | null }) => ((x.data?.data ?? {}) as Rekam);
  return { a: isi(a), b: isi(b), j: isi(j), r: isi(r) };
}

/** Simpan dua isian Proposal Diri dengan baca-gabung-tulis, supaya isian Rencana Aksi tidak tertimpa. */
export async function simpanIsianProposal(userId: string | null, identitas: string, tanya: string): Promise<boolean> {
  const tambahan = { [KUNCI_IDENTITAS]: identitas, [KUNCI_TANYA]: tanya };
  if (!userId) {
    try {
      localStorage.setItem(LS.r, JSON.stringify({ ...bacaLokal(LS.r), ...tambahan }));
      return true;
    } catch {
      return false;
    }
  }
  const kini = await bacaFase("phase_5_action_plan", userId);
  const gabung = { ...((kini.data?.data ?? {}) as Rekam), ...tambahan };
  const { error } = await simpanFase("phase_5_action_plan", userId, gabung);
  return !error;
}

const teks = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const daftar = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export interface Butir { label: string; isi: string }
export interface ProposalDiri {
  identitas: string;
  tanya: string;
  diri: Butir[];
  bekal: { kompetensi: string[]; alasan: string; sering: string[] };
  arah: { medan: string[]; peran: string[]; rumusan: Butir[] };
  langkah: Butir[];
  belajar: string[];
  adaIsi: boolean;
}

// Tiga pertanyaan Kenali Dirimu yang paling menjawab "siapa aku" untuk orang tua (nilai, yang mengalir, arah).
const DIRI_TERPILIH = ["d1_q2", "d2_q1", "d3_q3", "d4_q1"];
// Isian Rencana Aksi yang menjawab "apa langkahmu" bagi orang tua.
const LANGKAH_TERPILIH = ["tujuan1_2", "tujuan3_5", "aksi30", "pendamping", "niat"];

export function susunProposal(m: MentahPerjalanan): ProposalDiri {
  const diri = DIRI_TERPILIH.map((k) => ({ label: LABELS_2A[k] ?? k, isi: teks(m.a[k]) })).filter((x) => x.isi);

  const kompetensi = daftar(m.b.selected).map((id) => LABELS_2B[id] ?? id);
  const pengalaman = (m.b.pengalaman ?? {}) as Record<string, string>;
  const sering = Object.entries(pengalaman)
    .filter(([, v]) => v === PILIHAN_PENGALAMAN[2].value)
    .map(([id]) => LABELS_2B[id] ?? id);
  const bekal = { kompetensi, alasan: teks(m.b.why), sering };

  const medanId = [teks(m.j.medan), ...daftar(m.j.medanLain)].filter(Boolean);
  const medan = [...new Set(labelJB(medanId))];
  const perByMedan = (m.j.rolesByMedan ?? {}) as Record<string, unknown>;
  const peran = [...new Set([...daftar(m.j.roles), ...Object.values(perByMedan).flatMap(daftar)])];
  const rumusanByMedan = (m.j.rumusanByMedan ?? {}) as Record<string, { siapa?: string; masalah?: string; bangun?: string }>;
  const rumusan = Object.entries(rumusanByMedan)
    .map(([id, r]) => {
      const bagian = [teks(r?.siapa), teks(r?.masalah), teks(r?.bangun)].filter(Boolean);
      return { label: labelJB([id])[0] ?? id, isi: bagian.join(" · ") };
    })
    .filter((x) => x.isi);
  const arah = { medan, peran, rumusan };

  const langkahJB = teks(m.j.langkah);
  const langkah = LANGKAH_TERPILIH.map((k) => ({ label: RA_LABELS[k] ?? k, isi: teks(m.r[k]) })).filter((x) => x.isi);
  if (!langkah.some((x) => x.label === (RA_LABELS.aksi30 ?? "aksi30")) && langkahJB) {
    langkah.unshift({ label: RA_LABELS.aksi30 ?? "Rencana Aksi 30 Hari", isi: langkahJB });
  }

  let belajar: string[] = [];
  try {
    belajar = [...getNotesBySource("insight"), ...getNotesBySource("skillmap")]
      .sort((x, y) => y.ts - x.ts)
      .slice(0, 3)
      .map((n) => (n.label ? `${n.label}: ${teks(n.text)}` : teks(n.text)))
      .filter(Boolean);
  } catch {
    belajar = [];
  }

  const identitas = teks(m.r[KUNCI_IDENTITAS]);
  const tanya = teks(m.r[KUNCI_TANYA]);
  const adaIsi =
    diri.length + kompetensi.length + medan.length + peran.length + langkah.length > 0 || Boolean(identitas || tanya);
  return { identitas, tanya, diri, bekal, arah, langkah, belajar, adaIsi };
}

/** Teks polos untuk WhatsApp dan salin. Hanya berisi isian siswa sendiri. */
export function teksProposal(p: ProposalDiri, namaDepan = "", untukOrangTua = true): string {
  const B = T.bagian;
  const judul = untukOrangTua ? T.judul : T.judulUmum;
  const baris: string[] = [untukOrangTua ? T.pembukaWa : T.pembukaWaUmum, "", `*${judul}*${namaDepan ? ` · ${T.dari} ${namaDepan}` : ""}`];
  const tambah = (judul: string, isi: string[]) => {
    const x = isi.filter(Boolean);
    if (x.length) baris.push("", `*${judul}*`, ...x);
  };
  tambah(B.diri, [p.identitas, ...p.diri.map((d) => `${d.label}: ${d.isi}`)]);
  tambah(B.bekal, [
    p.bekal.kompetensi.length ? `Kompetensi yang ingin kuasah: ${p.bekal.kompetensi.join(", ")}` : "",
    p.bekal.alasan ? `Alasanku: ${p.bekal.alasan}` : "",
    p.bekal.sering.length ? `Yang sudah sering kupraktikkan: ${p.bekal.sering.join(", ")}` : "",
  ]);
  tambah(B.arah, [
    p.arah.medan.length ? `Medan: ${p.arah.medan.join(", ")}` : "",
    p.arah.peran.length ? `Peran yang kutelusuri: ${p.arah.peran.join(", ")}` : "",
    ...p.arah.rumusan.map((r) => `${r.label}: ${r.isi}`),
    p.arah.medan.length || p.arah.peran.length ? B.arahCatatan : "",
  ]);
  tambah(B.langkah, p.langkah.map((l) => `${l.label}: ${l.isi}`));
  tambah(B.bicara, [p.tanya]);
  const U = untukOrangTua ? T.untukOrangTua : T.untukPembaca;
  baris.push("", `*${U.judul}*`, U.isi, ...U.pertanyaan.map((q, i) => `${i + 1}. ${q}`));
  return baris.join("\n");
}
