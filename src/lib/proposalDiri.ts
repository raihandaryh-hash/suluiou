// Proposal Diri · menyusun isi dari isian fase yang sudah ada (tanpa server baru).
// Pengguna masuk: bacaFase (server bila berizin, perangkat bila tidak). Tamu: kunci localStorage tiap halaman.
import { bacaDraf, bacaFase, bacaPerangkat, bolehSimpan, simpanFase, tandaiTamu } from "@/lib/perangkat";
import { supabase } from "@/integrations/supabase/client";
import { LABELS_2A, LABELS_2B, RA_LABELS, labelJB } from "@/lib/suratPerjalanan";
import { PILIHAN_PENGALAMAN } from "@/data/kenaliSkillContent";
import { kenaliDirimuContent } from "@/data/kenaliDirimuContent";
import { jalanBaktiContent } from "@/data/jalanBaktiContent";
import { proposalDiriContent as T } from "@/data/proposalDiriContent";
import { alurBakti } from "@/data/alurBaktiContent";
import { tanpaMerendah } from "@/lib/tanpaMerendah";
import { bacaJawaban, KUNCI_JAWABAN, type Jawaban } from "@/lib/lingkar";
import { bacaObor, bekalObor, baris, KUNCI_OBOR, selesai, type Kebaikan } from "@/lib/obor";
import { TEKS_OBOR } from "@/data/oborContent";
import { bacaKisah, bekalKisah, KUNCI_KISAH, type Catatan } from "@/lib/kisah";
import { hariIni } from "@/lib/penanggalan";
import { bacaBengkel, KUNCI_BENGKEL } from "@/lib/bengkel";
import { buktiRantai, type Isian } from "@/lib/rencana30";
import { barisTangga, intiTangga } from "@/lib/tangga";
import { TEKS_TANGGA } from "@/data/tanggaContent";
import { lembarBerisi, lembarUsang, type Lembar } from "@/lib/alurBakti";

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
  const tambahan = { [KUNCI_JAWABAN]: await bacaJawaban(userId), [KUNCI_OBOR]: await bacaObor(userId), [KUNCI_KISAH]: await bacaKisah(userId), [KUNCI_BENGKEL]: await bacaBengkel(userId) };
  if (!userId) return { a: bacaLokal(LS.a), b: bacaLokal(LS.b), j: bacaLokal(LS.j), r: { ...bacaLokal(LS.r), ...tambahan } };
  const [a, b, j, r] = await Promise.all([
    bacaFase("phase_2a_inventory", userId),
    bacaFase("phase_2b_skills", userId),
    bacaFase("phase_3_jalan_bakti", userId),
    bacaFase("phase_5_action_plan", userId),
  ]);
  const isi = (x: { data: { data: unknown } | null }) => ((x.data?.data ?? {}) as Rekam);
  return { a: isi(a), b: isi(b), j: isi(j), r: { ...isi(r), ...tambahan } };
}

/** Simpan dua isian Proposal Diri dengan baca-gabung-tulis, supaya isian Rencana Aksi tidak tertimpa. */
export async function simpanIsianProposal(userId: string | null, identitas: string, tanya: string): Promise<boolean> {
  const tambahan = { [KUNCI_IDENTITAS]: identitas, [KUNCI_TANYA]: tanya };
  if (!userId) {
    try {
      localStorage.setItem(LS.r, JSON.stringify({ ...bacaLokal(LS.r), ...tambahan }));
      tandaiTamu("phase_5_action_plan");
      return true;
    } catch {
      return false;
    }
  }
  // Baca langsung dengan cek galat: bila baca gagal, jangan tulis, supaya Rencana Aksi tidak tertimpa objek kosong.
  let kini: Rekam = {};
  const draf = bacaDraf("phase_5_action_plan", userId);
  if (draf) {
    kini = draf as Rekam;
  } else if (await bolehSimpan()) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from("phase_5_action_plan")
      .select("data")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) return false;
    kini = ((data?.data ?? {}) as Rekam) || {};
  } else {
    kini = bacaPerangkat<Rekam>("phase_5_action_plan", userId) ?? {};
  }
  const gabung = { ...kini, ...tambahan };
  const { error } = await simpanFase("phase_5_action_plan", userId, gabung);
  return !error;
}

/**
 * Lembar untuk orang tua (siswa) atau orang terdekat (peran lain). Belum memilih peran: ikut tanda dewasa
 * (umur_terkunci menyala untuk semua peran yang sudah diset, jadi bukan tanda di bawah 18).
 */
export function pembacaOrangTua(meta: Record<string, unknown> | undefined): boolean {
  return typeof meta?.peran === "string" && meta.peran ? meta.peran === "siswa" : meta?.dewasa !== true;
}

/** Kompetensi yang sudah sering dipraktikkan. Yang dipilih "ingin dikembangkan" belum dihitung sebagai bekal. */
const seringDipraktikkan = (m: MentahPerjalanan): string[] =>
  Object.entries((m.b.pengalaman ?? {}) as Record<string, string>)
    .filter(([, v]) => v === PILIHAN_PENGALAMAN[2].value)
    .map(([id]) => LABELS_2B[id] ?? id);

/** Bekal yang sudah ditulis di Kenali Dirimu, dalam kalimat pengguna sendiri, untuk dipakai lagi di Jalan Bakti. */
export function bekalKenali(m: MentahPerjalanan): string[] {
  const awalan = Object.fromEntries(kenaliDirimuContent.domains.flatMap((x) => x.prompts).map((x) => [x.id, x.starter]));
  const cerita = ["ach_q1", "d2_q1", "d2_q2"].map((k) => {
    const v = teks(m.a[k]);
    const isi = awalan[k] && v.startsWith(awalan[k]) ? v.slice(awalan[k].length).trim() : v;
    const bekal = tanpaMerendah(isi);
    return bekal.length >= 4 ? potong(bekal, 140) : "";
  });
  // Kelebihan yang disebut orang terdekat ikut menjadi bekal, dengan cerita mereka bila ada.
  const J = (m.r?.[KUNCI_JAWABAN] ?? []) as Jawaban[];
  const kata = J.filter((x) => x.m).map((x) => { const s = (x.a ?? []).join(", ").toLowerCase(), c = x.k ? potong(x.k, 120) : ""; return s || c ? `Menurut ${x.n || "orang terdekat"}: ${[s, c].filter(Boolean).join(". ")}` : ""; });
  // Yang sudah terbukti dipakai untuk orang lain didahulukan.
  return [...new Set([...bekalObor((m.r?.[KUNCI_OBOR] ?? []) as Kebaikan[]), ...bekalKisah((m.r?.[KUNCI_KISAH] ?? []) as Catatan[]), ...cerita.filter(Boolean).slice(0, 4), ...kata.slice(0, 3), ...cerita, ...seringDipraktikkan(m)])].filter(Boolean).slice(0, 8);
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
  /** Jalan panjang yang dihitung mundur dari puncaknya (src/lib/tangga.ts). */
  tangga: string[]; tanggaInti: string[];
  /** Lembar dari alur Jalan Bakti; tampil paling atas dan menjadi isi pesan WhatsApp. */
  lembar: Lembar | null;
  /** Rencana di Jalan Bakti sudah berubah sejak lembar ini ditulis. */
  usang?: boolean;
  adaIsi: boolean;
}

// Tiga pertanyaan Kenali Dirimu yang paling menjawab "siapa aku" untuk orang tua (nilai, yang mengalir, arah).
const DIRI_TERPILIH = ["d1_q2", "d2_q1", "d3_q3", "d4_q1"];
// Isian Rencana Aksi yang menjawab "apa langkahmu" bagi orang tua.
const LANGKAH_TERPILIH = ["tujuan1_2", "tujuan3_5", "aksi30", "pendamping", "niat"];

// Medan Jalan Bakti disimpan sebagai id klaster ("k1"); namanya di field `nama`, bukan `label`.
const NAMA_KLASTER: Record<string, string> = Object.fromEntries(
  (jalanBaktiContent.klaster ?? []).map((k) => [k.id, k.nama]),
);
const namaMedan = (id: string) => (id === "umum" ? alurBakti.gagasan.peranUmum : undefined) ?? NAMA_KLASTER[id] ?? labelJB([id])[0] ?? id;

export function susunProposal(m: MentahPerjalanan): ProposalDiri {
  const diri = DIRI_TERPILIH.map((k) => ({ label: LABELS_2A[k] ?? k, isi: tanpaMerendah(teks(m.a[k])) })).filter((x) => x.isi);
  // Bukti lebih kuat daripada pengakuan, jadi diletakkan paling atas.
  const kerja = selesai((m.r[KUNCI_OBOR] ?? []) as Kebaikan[]).slice(0, 3).map(baris).join("\n");
  const rantai30 = buktiRantai(m.r as Isian, hariIni()), bukti = [...(kerja ? kerja.split("\n") : []), ...(rantai30 ? [rantai30] : [])];
  if (bukti.length) diri.unshift({ label: TEKS_OBOR.proposal, isi: bukti.join("\n") });

  const kompetensi = daftar(m.b.selected).map((id) => LABELS_2B[id] ?? id);
  const sering = seringDipraktikkan(m);
  const bekal = { kompetensi, alasan: teks(m.b.why), sering };

  const medanId = [teks(m.j.medan), ...daftar(m.j.medanLain)].filter(Boolean);
  const medan = [...new Set(medanId.map(namaMedan))];
  const perByMedan = (m.j.rolesByMedan ?? {}) as Record<string, unknown>;
  const peran = [...new Set([...daftar(m.j.roles), ...Object.values(perByMedan).flatMap(daftar)])];
  const rumusanByMedan = (m.j.rumusanByMedan ?? {}) as Record<string, { siapa?: string; masalah?: string; bangun?: string }>;
  const rumusan = Object.entries(rumusanByMedan)
    .map(([id, r]) => {
      const bagian = [teks(r?.siapa), teks(r?.masalah), teks(r?.bangun)].filter(Boolean);
      return { label: namaMedan(id), isi: bagian.join(" · ") };
    })
    .filter((x) => x.isi);
  const arah = { medan, peran, rumusan };

  const langkahJB = teks(m.j.langkah);
  const langkah = LANGKAH_TERPILIH.map((k) => ({ label: RA_LABELS[k] ?? k, isi: teks(m.r[k]) })).filter((x) => x.isi);
  const lembarMentah = (m.j.alur as Rekam | undefined)?.lembar;
  const lembar = lembarBerisi(lembarMentah) ? lembarMentah : null;
  // Lembar sudah memuat langkah minggu ini; jangan diulang di bawahnya.
  if (!langkah.some((x) => x.label === (RA_LABELS.aksi30 ?? "aksi30")) && langkahJB && !(lembar?.mingguini ?? "").trim()) {
    langkah.unshift({ label: RA_LABELS.aksi30 ?? "Rencana Aksi 30 Hari", isi: langkahJB });
  }

  const tangga = barisTangga(m.r as Isian, hariIni()), tanggaInti = intiTangga(m.r as Isian, hariIni());
  const identitas = teks(m.r[KUNCI_IDENTITAS]);
  const tanya = teks(m.r[KUNCI_TANYA]);
  const adaIsi =
    Boolean(lembar) ||
    diri.length + kompetensi.length + medan.length + peran.length + rumusan.length + langkah.length + tangga.length > 0 ||
    Boolean(identitas || tanya || bekal.alasan);
  return { identitas, tanya, diri, bekal, arah, langkah, lembar, tangga, tanggaInti, usang: lembarUsang(m.j.alur, m.j.langkah), adaIsi };
}

/**
 * Versi pendek untuk tautan WhatsApp: tiap isian dipotong, lalu butir isi dibuang dari yang paling akhir sampai muat.
 * Pembuka, "yang ingin kubicarakan", catatan arah, dan blok untuk pembaca selalu utuh (inti ajakan berdialog).
 * Salin dan cetak tetap utuh.
 */
export const BATAS_ISIAN_WA = 200;
export const BATAS_TOTAL_WA = 1800;
const MAKS_DAFTAR_WA = 8;
// Potong per karakter utuh (code point), supaya emoji tidak terbelah dan encodeURIComponent tidak gagal.
const potong = (s: string, n: number) => {
  const k = Array.from(s);
  return k.length > n ? `${k.slice(0, n - 1).join("").trimEnd()}…` : s;
};
/** Pendekkan di akhir kalimat bila bisa, supaya tidak putus di tengah pikiran. */
const potongKalimat = (s: string, n: number) => {
  if (Array.from(s).length <= n) return s;
  let hasil = "";
  for (const k of s.split(/(?<=[.!?])\s+/)) {
    if (Array.from(`${hasil} ${k}`.trim()).length > n) break;
    hasil = `${hasil} ${k}`.trim();
  }
  return hasil || potong(s, n);
};
export function teksProposalWa(p: ProposalDiri, namaDepan = "", untukOrangTua = true): string {
  if (p.lembar) {
    // Lembar alur: ketujuh bagiannya tetap ada, yang dipendekkan hanya kalimatnya.
    // Uang dan kekhawatiran paling ditunggu pembaca, jadi keduanya dipendekkan paling akhir.
    for (const n of [700, 320, 240, 180, 130, 90]) {
      const lembar = Object.fromEntries(Object.entries(p.lembar).map(([k, v]) =>
        [k, potongKalimat(v, k === "menghidupi" || k === "khawatir" ? Math.min(700, n * 2) : n)])) as Lembar;
      const t = teksProposal({ ...p, lembar, identitas: potong(p.identitas, n), tanya: potong(p.tanya, n) }, namaDepan, untukOrangTua);
      if (t.length <= BATAS_TOTAL_WA || n === 90) return n < 700 ? `${t}\n\n${T.waSelengkapnya}` : t;
    }
  }
  const pendek = (b: Butir) => ({ ...b, isi: potong(b.isi, BATAS_ISIAN_WA) });
  const q: ProposalDiri = {
    ...p,
    identitas: potong(p.identitas, BATAS_ISIAN_WA),
    tanya: potong(p.tanya, BATAS_ISIAN_WA),
    diri: p.diri.map(pendek),
    bekal: { ...p.bekal, alasan: potong(p.bekal.alasan, BATAS_ISIAN_WA), kompetensi: p.bekal.kompetensi.slice(0, MAKS_DAFTAR_WA), sering: p.bekal.sering.slice(0, MAKS_DAFTAR_WA) },
    arah: { ...p.arah, medan: p.arah.medan.slice(0, MAKS_DAFTAR_WA), peran: p.arah.peran.slice(0, MAKS_DAFTAR_WA), rumusan: p.arah.rumusan.map(pendek) },
    langkah: p.langkah.map(pendek),
  };
  let dipotong = JSON.stringify(q) !== JSON.stringify(p);
  // Urutan buang: langkah, rumusan, diri (dari belakang), lalu alasan dan daftar praktik.
  const buang: Array<() => boolean> = [
    () => (q.langkah.length > 1 ? (q.langkah = q.langkah.slice(0, -1), true) : false),
    () => (q.arah.rumusan.length ? (q.arah = { ...q.arah, rumusan: q.arah.rumusan.slice(0, -1) }, true) : false),
    () => (q.diri.length > 1 ? (q.diri = q.diri.slice(0, -1), true) : false),
    () => (q.bekal.sering.length ? (q.bekal = { ...q.bekal, sering: [] }, true) : false),
    () => (q.bekal.alasan ? (q.bekal = { ...q.bekal, alasan: "" }, true) : false),
    () => (q.langkah.length ? (q.langkah = [], true) : false),
    () => (q.diri.length ? (q.diri = [], true) : false),
  ];
  let t = teksProposal(q, namaDepan, untukOrangTua);
  for (const f of buang) {
    while (t.length > BATAS_TOTAL_WA && f()) {
      dipotong = true;
      t = teksProposal(q, namaDepan, untukOrangTua);
    }
  }
  return dipotong ? `${t}\n\n${T.waSelengkapnya}` : t;
}

/** Teks polos untuk WhatsApp dan salin. Hanya berisi isian siswa sendiri. */
export function teksProposal(p: ProposalDiri, namaDepan = "", untukOrangTua = true): string {
  const B = T.bagian;
  const L = T.label;
  const judul = untukOrangTua ? T.judul : T.judulUmum;
  const baris: string[] = [untukOrangTua ? T.pembukaWa : T.pembukaWaUmum, "", `*${judul}*${namaDepan ? ` · ${T.dari} ${namaDepan}` : ""}`];
  const tambah = (judul: string, isi: string[]) => {
    const x = isi.filter(Boolean);
    if (x.length) baris.push("", `*${judul}*`, ...x);
  };
  const U = untukOrangTua ? T.untukOrangTua : T.untukPembaca;
  const penutup = ["", `*${U.judul}*`, U.isi, ...U.pertanyaan.map((q, i) => `${i + 1}. ${q}`)];
  if (p.lembar) {
    // Lembar sudah merangkum bekal, arah, dan langkah; rincian lamanya tetap ada di halaman dan versi cetak.
    const l = p.lembar;
    if (p.identitas) baris.push("", p.identitas);
    tambah(TEKS_OBOR.proposal, buktiKerja(p).slice(0, 4).map((x) => `- ${x}`));
    alurBakti.lembar.bagian.forEach(([k, judul]) => tambah(judul, [(l[k] ?? "").trim()]));
    tambah(TEKS_TANGGA.proposalJudul, p.tanggaInti ?? []);
    tambah(B.bicara, [p.tanya]);
    return [...baris, ...penutup].join("\n");
  }
  tambah(B.diri, [p.identitas, ...p.diri.map((d) => `${d.label}: ${d.isi}`)]);
  tambah(B.bekal, [
    p.bekal.kompetensi.length ? `${L.kompetensi}: ${p.bekal.kompetensi.join(", ")}` : "",
    p.bekal.alasan ? `${L.alasan}: ${p.bekal.alasan}` : "",
    p.bekal.sering.length ? `${L.sering}: ${p.bekal.sering.join(", ")}` : "",
  ]);
  tambah(B.arah, [
    p.arah.medan.length ? `${L.medan}: ${p.arah.medan.join(", ")}` : "",
    p.arah.peran.length ? `${L.peran}: ${p.arah.peran.join(", ")}` : "",
    ...p.arah.rumusan.map((r) => `${r.label}: ${r.isi}`),
    p.arah.medan.length || p.arah.peran.length ? B.arahCatatan : "",
  ]);
  tambah(B.langkah, p.langkah.map((l) => `${l.label}: ${l.isi}`));
  tambah(TEKS_TANGGA.proposalJudul, p.tanggaInti ?? []);
  tambah(B.bicara, [p.tanya]);
  return [...baris, ...penutup].join("\n");
}

/** Yang sudah dikerjakan, dipisah dari cerita tentang diri: bukti dibaca lebih dulu. */
export const buktiKerja = (p: ProposalDiri): string[] => (p.diri.find((x) => x.label === TEKS_OBOR.proposal)?.isi ?? "").split("\n").filter(Boolean);
