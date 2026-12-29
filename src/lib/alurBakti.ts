// Satu alur utuh · data yang diserahkan dari satu langkah ke langkah berikutnya, dan permintaan ke fungsi susun-jalan.
// Tersimpan di baris Jalan Bakti yang sudah ada (kunci `alur`), jadi tidak ada tabel baru.
import { supabase } from "@/integrations/supabase/client";
import type { TingkatDistress } from "@/lib/distress";
import { hanyaPertolongan, pertolonganCadangan, pertolonganDari } from "@/lib/pertolongan";
import { alurBakti as T, type KunciLembar } from "@/data/alurBaktiContent";

export type LangkahAlur = 1 | 2 | 3 | 4 | 5;
export type Gagasan = { bentuk: string; judul: string; gambaran: string; siapa: string; bekal: string; aku: string; baru: boolean };
export type HasilGagasan = { baca: string; gagasan: Gagasan[] };
export type HasilJalan = {
  /** Tanggapan atas cerita langkah yang sudah dicoba; kosong pada jalan pertama. */
  tanggapan?: string;
  inti: { judul: string; untuk: string };
  tahap: Array<{ waktu: string; jadi: string; buat: string; bisa: string[] }>;
  berat: { tantangan: string; akali: string };
  langkah: { lakukan: string; dengan: string; di: string; bilang: string; ringan: string };
};
/** Menyusul sesudah jalan, supaya layar tidak lama kosong. */
export type HasilHidup = {
  nafkah: { pembayar: string; cara: Array<{ apa: string; jujur: string }>; sambil: string };
  belajar: Array<{ apa: string; kenapa: string; cara: string; cari: string[]; tanya: string; di: string }>;
  orang: Array<{ siapa: string; kerja: string; tiru: string }>;
  kuliah: { ya: string; tidak: string };
  niat: string;
};
export type Lembar = Record<KunciLembar, string>;

export type Alur = {
  langkah: LangkahAlur;
  terjauh: LangkahAlur;
  lihat: string;
  bantu: string;
  provinsi: string;
  kabkota: { kode: string; nama: string } | null;
  desa: string;
  angka: string[];
  punya: string[];
  punyaLain: string;
  /** Bekal dari Kenali Dirimu yang dilepas pengguna di sini. */
  kenaliLepas: string[];
  keadaan: string[];
  keadaanLain: string;
  gagasan: HasilGagasan | null;
  gagasanDari: string;
  pilihan: string;
  rumusan: string;
  jalan: HasilJalan | null;
  hidup: HasilHidup | null;
  jalanDari: string;
  nafkahku: string;
  niat: string;
  langkahPada: number;
  /** Langkah yang terakhir ditanyakan "sudah dicoba?". */
  dijawab: string;
  /** Cerita hasil mencoba yang sedang ditulis, supaya tidak hilang bila halaman tertutup. */
  ceritaDraf: string;
  /** Saran yang sedang diminta; bila halaman ditinggal sebelum jawabannya datang, diminta lagi saat dibuka. */
  menunggu: "" | JenisSaran;
  dicoba: string;
  /** Langkah yang sudah dijalani beserta ceritanya; bertambah, tidak ditimpa. */
  riwayat: Array<{ langkah: string; cerita: string; pada: number }>;
  lembar: Lembar | null;
  lembarDari: string;
};

export const ALUR_KOSONG: Alur = {
  langkah: 1, terjauh: 1, lihat: "", bantu: "", provinsi: "", kabkota: null, desa: "", angka: [], punya: [], punyaLain: "",
  kenaliLepas: [], keadaan: [], keadaanLain: "", gagasan: null, gagasanDari: "", pilihan: "", rumusan: "", jalan: null, hidup: null, jalanDari: "",
  nafkahku: "", niat: "", langkahPada: 0, dijawab: "", ceritaDraf: "", menunggu: "", dicoba: "", riwayat: [], lembar: null, lembarDari: "",
};

export const LEMBAR_KOSONG: Lembar = { kulihat: "", kupunya: "", kubangun: "", menghidupi: "", mingguini: "", khawatir: "", minta: "" };

/** Yang diserahkan halaman selain isi Alur: contoh masalah yang ditandai, siapa yang ditandai, bekal dari Kenali Dirimu, langkah. */
export type Sekitar = { tantangan: string[]; subPicks: string[]; siapa: string[]; kenali: string[]; langkah: string;
  /** Puncak dan anak tangganya sekarang, bila ia sudah memilihnya di Tangga. */
  puncak?: string };

const gabung = (...x: Array<string | string[]>) => x.flat().map((s) => s.trim()).filter(Boolean).join("; ");

export function ceritaUntukAI(a: Alur, s: Sekitar) {
  return {
    tempat: [a.desa.trim(), a.kabkota?.nama ?? "", a.provinsi].filter(Boolean).join(", "),
    lihat: a.lihat.trim(),
    bantu: gabung(a.bantu, s.siapa),
    tantangan: s.tantangan,
    subPicks: s.subPicks,
    punya: gabung(a.punya, s.kenali.filter((k) => !a.kenaliLepas.includes(k)), a.punyaLain),
    keadaan: gabung(a.keadaan, a.keadaanLain),
    dicoba: a.dicoba ? [a.dijawab && `Langkahnya: ${a.dijawab}`, `Ceritanya: ${a.dicoba}`].filter(Boolean).join(" ") : "",
    angka: a.angka,
    // Hanya ada bila dipilih, supaya sidik cerita lama tetap sama.
    ...(s.puncak ? { puncak: s.puncak } : {}),
  };
}

export const cukupCerita = (a: Alur, s: Sekitar) => a.lihat.trim().length >= 8 || s.tantangan.length > 0;

/** Sidik masukan: bila berubah, layar menawarkan saran baru dan yang lama tetap terlihat. */
export const sidikCerita = (a: Alur, s: Sekitar) => JSON.stringify(ceritaUntukAI(a, s));
export const sidikJalan = (a: Alur) => a.rumusan.trim() + (a.dicoba ? `|${a.dicoba.trim()}` : "");
export const sidikLembar = (a: Alur, langkah: string) => [a.rumusan, langkah, a.nafkahku].map((x) => x.trim()).join("|");

/** `pertolongan` tampil di samping hasil atau galat; `distress` berarti pertolongan didahulukan dan tidak ada hasil. */
export type JawabanAI<H> = ({ hasil: H } | { distress: TingkatDistress } | { galat: string }) & { pertolongan?: TingkatDistress | null };

export type JenisSaran = "gagasan" | "jalan" | "hidup" | "lembar";

async function minta<H>(langkah: JenisSaran | "kampung" | "tangga", isi: Record<string, unknown>, tulisan: string[]): Promise<JawabanAI<H>> {
  try {
    const { data, error } = await supabase.functions.invoke("susun-jalan", { body: { langkah, ...isi } });
    const berhenti = hanyaPertolongan(data);
    if (berhenti) return { distress: berhenti };
    if (!error && data && !data.error) {
      const { pertolongan: _, ...hasil } = data;
      return { hasil: hasil as H, pertolongan: pertolonganDari(data) };
    }
    const jawaban = (error as { context?: Response } | null)?.context;
    if (!jawaban || typeof jawaban.status !== "number") return { galat: "jaringan", pertolongan: pertolonganCadangan(tulisan) };
    let isiGalat: { error?: string; kode?: string } = {};
    try { isiGalat = await jawaban.json(); } catch { /* badan kosong */ }
    const pertolongan = pertolonganDari(isiGalat) ?? (jawaban.status >= 500 ? pertolonganCadangan(tulisan) : null);
    if (jawaban.status === 401) return { galat: "masuk" };
    if (isiGalat.kode === "kuota_harian") return { galat: "kuota" };
    if (jawaban.status === 429) return { galat: "ramai" };
    if (isiGalat.error === "ai_mati") return { galat: "mati", pertolongan };
    if (isiGalat.error === "kurang_isi") return { galat: "kurang" };
    return { galat: "gagal", pertolongan };
  } catch {
    return { galat: "jaringan", pertolongan: pertolonganCadangan(tulisan) };
  }
}

const tulisan = (a: Alur) => [a.lihat, a.bantu, a.punyaLain, a.keadaanLain, a.rumusan, a.dicoba, a.nafkahku, a.niat, a.desa];

export const mintaGagasan = (a: Alur, s: Sekitar) => minta<HasilGagasan>("gagasan", ceritaUntukAI(a, s), tulisan(a));
export const mintaJalan = (a: Alur, s: Sekitar) =>
  minta<HasilJalan>("jalan", { ...ceritaUntukAI(a, s), rumusan: a.rumusan.trim() }, tulisan(a));

export const mintaHidup = (a: Alur, s: Sekitar) =>
  minta<HasilHidup>("hidup", { ...ceritaUntukAI(a, s), rumusan: a.rumusan.trim(), jalan: a.jalan }, tulisan(a));

/** Lembar disusun dari jalan yang sedang dipakai: langkah dan catatan nafkah milik pengguna menggantikan saran. */
export function mintaLembar(a: Alur, s: Sekitar) {
  const j = a.jalan;
  // Langkah sudah diganti pengguna: gambaran "Minggu ini" yang lama tidak ikut, supaya lembar tidak menyebut langkah lama.
  const diganti = s.langkah.trim() !== j?.langkah.lakukan;
  const jalan = {
    inti: j?.inti, tahap: diganti ? j?.tahap.filter((t) => !/minggu ini/i.test(t.waktu)) : j?.tahap, berat: j?.berat, langkah: { lakukan: s.langkah.trim() },
    nafkah: { ...(a.hidup?.nafkah ?? {}), ...(a.nafkahku.trim() ? { menurut_penulis: a.nafkahku.trim() } : {}) },
  };
  return minta<{ lembar: Lembar }>("lembar", { ...ceritaUntukAI(a, s), rumusan: a.rumusan.trim(), jalan }, [...tulisan(a), s.langkah]);
}

/** Lembar yang tersimpan sudah tidak sesuai dengan rencana sekarang. */
export function lembarUsang(alur: unknown, langkah: unknown): boolean {
  const a = { ...ALUR_KOSONG, ...((alur && typeof alur === "object" ? alur : {}) as Partial<Alur>) };
  return lembarBerisi(a.lembar) && Boolean(a.lembarDari) && a.lembarDari !== sidikLembar(a, typeof langkah === "string" ? langkah : "");
}

/** Tanpa AI pun lembar tetap jadi: isian pengguna dipindahkan apa adanya ke kolomnya. */
export function lembarDariIsian(a: Alur, s: Sekitar): Lembar {
  const c = ceritaUntukAI(a, s);
  return {
    kulihat: c.lihat || s.tantangan.join(", "),
    kupunya: c.punya,
    kubangun: a.rumusan.trim(),
    menghidupi: a.nafkahku.trim() || [a.hidup?.nafkah.pembayar, a.hidup?.nafkah.sambil].filter(Boolean).join(" "),
    mingguini: s.langkah.trim(),
    khawatir: a.jalan ? [a.jalan.berat.tantangan, a.jalan.berat.akali].filter(Boolean).join(" ") : "",
    minta: "",
  };
}

export const lembarBerisi = (l: unknown): l is Lembar =>
  Boolean(l && typeof l === "object" && T.lembar.bagian.some(([k]) => typeof (l as Lembar)[k] === "string" && (l as Lembar)[k].trim()));

/** Rumusan pengguna ikut ke Sintesis bersama peran yang ia telusuri. */
export const denganRumusan = (roles: string[] | undefined, rumusan: string | undefined): string[] =>
  [...(roles ?? []), ...(rumusan?.trim() ? [`${T.gagasan.rumusanLabel}: ${rumusan.trim()}`] : [])];

export interface JalanKampung { minggu: string; tahun: string; sepuluh: string; rupa: string }
/** Satu orang di kampung dan satu kalimat siswa, disambungkan menjadi jalan miliknya. */
export interface AnakTanggaku { bangun: string; belajar: string[]; ulang: string }
export const mintaTangga = (x: { puncak: string; tangga: string[]; lihat: string; punya: string; keadaan: string; tempat: string }) => minta<{ anak: AnakTanggaku[] }>("tangga", x, [x.lihat, x.punya, x.puncak]);
export const mintaKampung = (x: { tempat: string; lihat: string; punya: string; angka: string[] }) => minta<JalanKampung>("kampung", x, [x.lihat, x.punya]);
