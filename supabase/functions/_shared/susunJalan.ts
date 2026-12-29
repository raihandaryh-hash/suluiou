// Alur utuh · bentuk data empat langkah AI (gagasan, jalan, hidup, lembar): membersihkan masukan, menyusun pesan, membaca
// jawaban baris-JSON. Murni (tanpa Deno dan jaringan) supaya bisa diuji. Teks arahan: susunJalanArahan.ts.
import { INTI, PEMBACA_LAIN, PENGANTAR_BAHAN, SESUDAH_MENCOBA, TUGAS } from "./susunJalanArahan.ts";
import { UPAH_RESMI } from "./upahResmi.ts";
import { BANK_BANGUN } from "./bankBangun.ts";
import { PERAN_DITOLAK } from "./penolakPeran.ts";
import { bersihkanKonteks } from "./pesan.ts";

/** Teks tetap yang dikirim ke model; dikecualikan dari samaran supaya contohnya tidak berubah. */
export const ARAHAN_TETAP = [INTI, ...Object.values(TUGAS), SESUDAH_MENCOBA, PEMBACA_LAIN, PENGANTAR_BAHAN, UPAH_RESMI];

export type Langkah = "gagasan" | "jalan" | "hidup" | "lembar" | "kampung" | "tangga";
export const LANGKAH: Langkah[] = ["gagasan", "jalan", "hidup", "lembar", "kampung", "tangga"];
/** Benda yang bisa digambar di kampung; salinan src/kampung/rupa.ts, disamakan oleh uji. */
export const RUPA_KAMPUNG = ["saung", "mural", "bengkel", "lapak", "papan", "kelas", "kebun", "panggung", "sumur", "perahu", "pohon", "lampu", "bacaan", "dapur", "lapangan", "klinik"];

type Rekam = Record<string, unknown>;
const rekam = (v: unknown): Rekam => (v && typeof v === "object" && !Array.isArray(v) ? (v as Rekam) : {});
const larik = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export type Masukan = {
  tempat: string;
  lihat: string;
  bantu: string;
  tantangan: string[];
  punya: string;
  keadaan: string;
  /** Langkah terakhir yang sudah dijalani dan apa yang terjadi. */
  dicoba: string;
  angka: string[];
  subPicks: string[];
  rumusan: string;
  /** Puncak yang dipilih siswa di Tangga, beserta kelas dan anak tangganya sekarang. */
  puncak: string;
  /** Lima anak tangga umum bidangnya, untuk ditulis ulang. */
  tangga: string[];
  jalan: Rekam | null;
};

/** Ambil hanya isian yang dikenal, dengan batas panjang. */
export function bacaMasukan(body: unknown): Masukan {
  const b = rekam(body);
  const daftar = (v: unknown, n: number, panjang: number) =>
    larik(v).slice(0, n).map((x) => bersihkanKonteks(x, panjang, true)).filter(Boolean);
  return {
    tempat: bersihkanKonteks(b.tempat, 160, true),
    lihat: bersihkanKonteks(b.lihat, 1200),
    bantu: bersihkanKonteks(b.bantu, 300, true),
    tantangan: daftar(b.tantangan, 6, 160),
    punya: bersihkanKonteks(b.punya, 1200),
    keadaan: bersihkanKonteks(b.keadaan, 600),
    dicoba: bersihkanKonteks(b.dicoba, 900),
    angka: daftar(b.angka, 5, 260),
    subPicks: larik(b.subPicks).filter((x): x is string => typeof x === "string" && x in BANK_BANGUN).slice(0, 3),
    rumusan: bersihkanKonteks(b.rumusan, 400),
    puncak: bersihkanKonteks(b.puncak, 400, true),
    tangga: daftar(b.tangga, 5, 400),
    jalan: b.jalan && typeof b.jalan === "object" ? rekam(b.jalan) : null,
  };
}

/** Yang ditulis pengguna sendiri; inilah yang diperiksa pagar keselamatan. */
export const tulisanPengguna = (m: Masukan): string[] => [m.lihat, m.bantu, m.punya, m.keadaan, m.dicoba, m.rumusan, m.tempat, m.puncak];

/** Kurang bahan untuk langkah ini → klien diminta melengkapi, model tidak dipanggil. */
export function kurangIsi(langkah: Langkah, m: Masukan): boolean {
  if (langkah === "kampung") return !m.lihat || !m.punya;
  if (langkah === "tangga") return !m.puncak || m.tangga.length !== 5;
  if (!m.lihat && !m.tantangan.length && !m.rumusan) return true;
  return langkah !== "gagasan" && !m.rumusan;
}

const kosong = "tidak ditulis, jangan menebak";

function blokData(m: Masukan): string {
  const lihat = [m.lihat, m.tantangan.length ? `Tantangan yang ia tandai: ${m.tantangan.join("; ")}.` : ""].filter(Boolean).join(" ");
  return [
    "<DATA>",
    `Tempat: ${m.tempat || kosong}`,
    `Yang ia lihat di sekitarnya: ${lihat || kosong}${m.bantu ? ` Yang ingin ia bantu: ${m.bantu}.` : ""}`,
    `Yang sudah ada padanya: ${m.punya || kosong}`,
    `Keadaannya sekarang: ${m.keadaan || kosong}`,
    ...(m.puncak ? [`Jalan panjang yang ia pilih sendiri: ${m.puncak}`] : []),
    ...(m.dicoba ? [`Yang terjadi waktu ia mencoba: ${m.dicoba}`] : []),
    m.angka.length
      ? `ANGKA RESMI (BPS, tingkat kabupaten atau kota): ${m.angka.join(" ")} Pakai hanya bila menolong ceritanya.`
      : "ANGKA RESMI daerahnya: tidak ada. Jangan mengarang angka tentang daerahnya.",
    "</DATA>",
  ].join("\n");
}

export type PesanGemini = { role: "user" | "model"; parts: Array<{ text: string }> };

/** Jalan dari permintaan sebelumnya, ditulis lagi sebagai baris yang sama dengan jawaban model. Tidak memakai riwayat obrolan. */
function blokJalan(jalan: Rekam | null): string {
  if (!jalan) return "";
  const baris = ["inti", "tahap", "berat", "langkah", "nafkah"].flatMap((t) =>
    (Array.isArray(jalan[t]) ? larik(jalan[t]) : [jalan[t]]).filter((x) => x && typeof x === "object").map((x) => JSON.stringify({ t, ...rekam(x) })));
  return baris.length ? `<JALAN>\n${baris.join("\n").slice(0, 9000)}\n</JALAN>` : "";
}

/** Arahan sistem sama untuk semua langkah; pesan berisi tugas langkahnya lalu data. Data pengguna tidak pernah di arahan. */
export function susunPesan(langkah: Langkah, m: Masukan, untukOrangTua: boolean): { arahan: string; pesan: PesanGemini[] } {
  const bahan = langkah === "gagasan" ? m.subPicks.flatMap((id) => BANK_BANGUN[id] ?? []).slice(0, 8) : [];
  const isi = [
    TUGAS[langkah] + (langkah === "lembar" && !untukOrangTua ? `\n${PEMBACA_LAIN}` : "")
      + (langkah === "jalan" && m.dicoba ? `\n${SESUDAH_MENCOBA}` : ""),
    bahan.length ? `<BAHAN>\n${PENGANTAR_BAHAN}\n${bahan.map((x) => `- ${x}`).join("\n")}\n</BAHAN>` : "",
    langkah === "gagasan" || langkah === "kampung" || langkah === "tangga" ? "" : `<RUMUSAN>\n${m.rumusan}\n</RUMUSAN>`,
    langkah === "tangga" ? `<TANGGA UMUM>\n${m.tangga.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n</TANGGA UMUM>` : "",
    langkah === "hidup" || langkah === "lembar" ? blokJalan(m.jalan) || "JALAN belum disusun; pakai RUMUSAN dan DATA saja." : "",
    langkah === "hidup" || langkah === "lembar" ? UPAH_RESMI : "",
    blokData(m),
  ];
  return { arahan: INTI, pesan: [{ role: "user", parts: [{ text: isi.filter(Boolean).join("\n\n") }] }] };
}

const teks = (v: unknown, n = 500): string =>
  typeof v === "string" ? v.replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim().slice(0, n) : "";
const daftarTeks = (v: unknown, n: number): string[] => larik(v).map((x) => teks(x, 120)).filter(Boolean).slice(0, n);

/**
 * Semua objek ber-"t" di jawaban model. Tidak bergantung pada kerapian satu penyedia: pagar kode, larik, teks pengantar,
 * pembungkus {"baris":[…]}, dan objek yang ditulis beberapa baris tetap terbaca; objek yang rusak dilewati.
 */
export function barisJSON(mentah: string): Rekam[] {
  const hasil: Rekam[] = [];
  const kumpul = (v: unknown, d = 0) => {
    if (Array.isArray(v)) return v.forEach((x) => kumpul(x, d + 1));
    const o = rekam(v);
    if (typeof o.t === "string") hasil.push(o);
    else if (d < 3) Object.values(o).forEach((x) => { if (x && typeof x === "object") kumpul(x, d + 1); });
  };
  let i = mentah.indexOf("{");
  while (i >= 0) {
    const akhir = tutupObjek(mentah, i);
    let maju = i + 1;
    if (akhir > 0) {
      try { kumpul(JSON.parse(mentah.slice(i, akhir + 1))); maju = akhir + 1; } catch { /* coba kurung berikutnya */ }
    }
    i = mentah.indexOf("{", maju);
  }
  return hasil;
}

function tutupObjek(s: string, awal: number): number {
  let dalam = 0, string = false, lolos = false;
  for (let i = awal; i < s.length; i++) {
    const c = s[i];
    if (string) { if (lolos) lolos = false; else if (c === "\\") lolos = true; else if (c === '"') string = false; continue; }
    if (c === '"') string = true;
    else if (c === "{") dalam++;
    else if (c === "}" && --dalam === 0) return i;
  }
  return -1;
}

const WAJIB: Record<Langkah, Array<[string, number]>> = {
  gagasan: [["baca", 1], ["gagasan", 4]],
  jalan: [["inti", 1], ["tahap", 4], ["berat", 1], ["langkah", 1]],
  hidup: [["nafkah", 1], ["belajar", 2], ["orang", 2], ["kuliah", 1], ["niat", 1]],
  lembar: [["lembar", 1]],
  kampung: [["kampung", 1]],
  tangga: [["anak", 5]],
};

/** Jenis baris yang belum ada, untuk satu kali permintaan ulang yang menyebut kekurangannya. */
export const yangKurang = (langkah: Langkah, baris: Rekam[]): string[] =>
  WAJIB[langkah].filter(([t, n]) => baris.filter((x) => x.t === t).length < n).map(([t]) => t);

/** Gabung jawaban ulang: jenis yang diminta ulang diganti, sisanya dipertahankan. */
export function gabungBaris(lama: Rekam[], baru: Rekam[], kurang: string[]): Rekam[] {
  const ganti = kurang.filter((t) => baru.filter((x) => x.t === t).length > lama.filter((x) => x.t === t).length);
  return [...lama.filter((x) => !ganti.includes(String(x.t))), ...baru.filter((x) => ganti.includes(String(x.t)))];
}

const ANGKA_DATA = /(?:rp\.?\s*\d[\d.,]*|\d[\d.,]*\s*(?:%|persen|ribu|juta|miliar|triliun))/gi;
const digit = (s: string) => s.replace(/\D/g, "");

/** Buang kalimat yang menyebut persen atau uang yang tidak ada di data resmi maupun di tulisan pengguna. */
export function tanpaAngkaKarangan<T>(nilai: T, sumber: string): T {
  const sah = new Set((sumber.match(/\d[\d.,]*/g) ?? []).map(digit));
  const jalan = (v: unknown): unknown => {
    if (typeof v === "string") {
      return v.split(/(?<=[.?!])\s+/).filter((k) => (k.match(ANGKA_DATA) ?? []).every((a) => sah.has(digit(a)))).join(" ");
    }
    if (Array.isArray(v)) return v.map(jalan);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, jalan(x)]));
    return v;
  };
  return jalan(nilai) as T;
}

export const modelBerhenti = (baris: Rekam[]): boolean => baris.some((x) => x.t === "berhenti");

/** Bentuk jawaban untuk klien, atau null bila bagian pokoknya tidak ada. */
export function rapikanJawaban(langkah: Langkah, baris: Rekam[]): Rekam | null {
  const semua = (t: string) => baris.filter((x) => x.t === t);
  const satu = (t: string) => rekam(semua(t)[0]);
  if (langkah === "kampung") {
    const x = satu("kampung"), hasil = { minggu: teks(x.minggu, 260), tahun: teks(x.tahun, 260), sepuluh: teks(x.sepuluh, 260), rupa: RUPA_KAMPUNG.includes(String(x.rupa)) ? String(x.rupa) : "" };
    return hasil.minggu && hasil.sepuluh ? hasil : null;
  }
  if (langkah === "tangga") {
    const anak = [1, 2, 3, 4, 5].map((n) => rekam(semua("anak").find((x) => Number(x.ke) === n)))
      .map((x) => ({ bangun: teks(x.bangun, 260), belajar: daftarTeks(x.belajar, 3), ulang: teks(x.ulang, 200).replace(/\.$/, "") }));
    return anak.every((x) => x.bangun && x.belajar.length === 3 && x.ulang) ? { anak } : null;
  }
  if (langkah === "gagasan") {
    const gagasan = semua("gagasan")
      .map((x) => ({
        bentuk: teks(x.bentuk, 40), judul: teks(x.judul, 100), gambaran: teks(x.gambaran), siapa: teks(x.siapa, 200),
        bekal: teks(x.bekal, 240), aku: teks(x.aku, 300), baru: x.baru === true,
      }))
      .filter((x) => x.judul && x.gambaran)
      .map((x) => ({ ...x, aku: x.aku || `Aku mau bikin ${x.judul}.` }))
      .slice(0, 6);
    return gagasan.length >= 2 ? { baca: teks(satu("baca").teks), gagasan } : null;
  }
  if (langkah === "jalan") {
    const inti = satu("inti"), berat = satu("berat"), l = satu("langkah");
    const tahap = semua("tahap")
      .map((x) => ({ waktu: teks(x.waktu, 40), jadi: teks(x.jadi, 160), buat: teks(x.buat), bisa: daftarTeks(x.bisa, 3) }))
      .filter((x) => x.waktu && x.jadi).slice(0, 4);
    const hasil = {
      tanggapan: teks(satu("tanggapan").teks, 600),
      inti: { judul: teks(inti.judul, 120), untuk: teks(inti.untuk, 240) },
      tahap,
      berat: { tantangan: teks(berat.tantangan), akali: teks(berat.akali) },
      langkah: { lakukan: teks(l.lakukan), dengan: teks(l.dengan, 200), di: teks(l.di, 200), bilang: teks(l.bilang), ringan: teks(l.ringan) },
    };
    return hasil.langkah.lakukan && tahap.length >= 2 ? hasil : null;
  }
  if (langkah === "hidup") {
    const n = satu("nafkah"), k = satu("kuliah");
    const hasil = {
      nafkah: {
        pembayar: teks(n.pembayar),
        cara: larik(n.cara).map((x) => ({ apa: teks(rekam(x).apa, 300), jujur: teks(rekam(x).jujur, 300) })).filter((x) => x.apa).slice(0, 3),
        sambil: teks(n.sambil),
      },
      belajar: semua("belajar").map((x) => ({
        apa: teks(x.apa, 120), kenapa: teks(x.kenapa), cara: teks(x.cara), cari: daftarTeks(x.cari, 3), tanya: teks(x.tanya, 200), di: teks(x.di, 240),
      })).filter((x) => x.apa).slice(0, 3),
      orang: semua("orang").map((x) => ({ siapa: teks(x.siapa, 120), kerja: teks(x.kerja), tiru: teks(x.tiru) }))
        .filter((x) => x.siapa && !PERAN_DITOLAK.test(x.siapa)).slice(0, 3),
      kuliah: { ya: teks(k.ya, 700), tidak: teks(k.tidak, 700) },
      niat: teks(satu("niat").tanya, 300),
    };
    return hasil.nafkah.pembayar || hasil.nafkah.cara.length ? hasil : null;
  }
  const x = satu("lembar");
  const lembar = Object.fromEntries(
    ["kulihat", "kupunya", "kubangun", "menghidupi", "mingguini", "khawatir", "minta"].map((k) => [k, teks(x[k])]),
  );
  return lembar.kubangun && lembar.menghidupi ? { lembar } : null;
}
