// Tebak dulu: lima potret Indonesia yang ditebak sebelum dibuka. Angka dan ceritanya tetap dari insightContent.
// Akar (Raihan): 29 Des 2026 02.01 pembuka yang «really pierces their heart»; 23.37 «opening the veils for them».
// Bentuk ditiru dari "You Draw It" (New York Times). Dasar: Kim, Reinecke & Hullman (2017), CHI: orang yang menebak dan menjelaskan datanya dulu lebih ingat dan lebih paham.
import type { IdWajah } from "@/data/seratusContent";
import { evanInsights, penamparSection } from "@/data/insightContent";
const P = Object.fromEntries(penamparSection.cards.map((c) => [c.id, c])) as Record<string, (typeof penamparSection.cards)[number]>;
export interface Tebak { id: string; tanya: string; n: number; angka: string; satuan: "orang" | "rupiah"; isi: string; peluang: string; sumber: string; pendek: string; w?: IdWajah; tolong?: true }
export const TEBAK: Tebak[] = [
  { id: "neet", pendek: "Anak muda yang berhenti di tengah", tanya: "Dari 100 anak muda umur 15 sampai 24, berapa yang nggak sekolah, nggak kerja, dan nggak ikut pelatihan apa pun?", n: 19.44, angka: "19,44%", satuan: "orang", isi: "Itu sekitar 8,6 juta anak muda. Pagi mereka mulai tanpa ada yang menunggu di mana pun.", peluang: "Satu ajakan yang tepat bisa jadi awal seseorang mulai lagi.", sumber: evanInsights.kondisi.neetSource, w: "berhenti" },
  { id: "guru", pendek: "Guru madrasah yang belum bersertifikat", tanya: "Dari 100 guru madrasah, berapa yang belum bersertifikat pendidik?", n: 33.8, angka: "33,8%", satuan: "orang", isi: P.pendidikan.hook, peluang: P.pendidikan.peluang, sumber: P.pendidikan.source },
  { id: "desa", pendek: "Desa yang ditinggal anak mudanya", tanya: "Dari 100 kepala desa dan lurah, berapa yang sekolah terakhirnya SMA?", n: 56.4, angka: "56,4%", satuan: "orang", isi: P.kepemimpinan.hook, peluang: P.kepemimpinan.peluang, sumber: P.kepemimpinan.source },
  { id: "jiwa", pendek: "Remaja yang menanggungnya sendirian", tanya: "Dari 100 remaja yang punya masalah kesehatan mental, berapa yang pernah dapat layanan?", n: 2.6, angka: "2,6%", satuan: "orang", isi: "Satu dari tiga remaja umur 10 sampai 17 mengalaminya. Hampir semuanya menanggungnya sendirian.", peluang: P.kesehatan.peluang, sumber: P.kesehatan.source, tolong: true },
  { id: "bank", pendek: "Bank syariah yang masih kecil", tanya: "Dari tiap Rp100 aset bank di Indonesia, berapa yang dipegang bank syariah?", n: 7.72, angka: "7,72%", satuan: "rupiah", isi: P.ekonomi.hook, peluang: P.ekonomi.peluang, sumber: P.ekonomi.source },
];
export const TEKS_TEBAK = {
  judul: "Tebak dulu.", isi: { siswa: "Lima pertanyaan tentang negerimu. Geser, tebak, lalu lihat yang sebenarnya. Meleset jauh juga nggak apa-apa.", dewasa: "Lima pertanyaan tentang negeri ini. Geser, tebak, lalu lihat yang sebenarnya." },
  tebakan: (s: boolean, n: number, x: Tebak["satuan"]) => `Tebakan ${s ? "kamu" : "Anda"}: ${x === "rupiah" ? `Rp${n}` : `${n} orang`}`, geser: "Geser tebakannya", buka: "Lihat yang sebenarnya", lanjut: "Pertanyaan berikutnya", hasil: "Lihat hasilnya", ulang: "Tebak lagi dari awal",
  beda: (s: boolean, g: number, n: number) => { const d = Math.round(Math.abs(g - n)), k = s ? "Kamu" : "Anda"; return d <= 3 ? `${k} menebak ${g}. Hampir tepat.` : `${k} menebak ${g}. ${g < n ? "Kenyataannya lebih banyak." : "Kenyataannya lebih sedikit."}`; },
  sumber: "Sumber", orang: "Temui satu dari mereka", tolong: "Kalau itu kamu, ada yang bisa dihubungi",
  rata: (s: boolean, n: number) => `Rata-rata ${s ? "kamu" : "Anda"} meleset ${n} angka.`, rataIsi: "Itu wajar. Yang jarang dibicarakan memang jarang ditebak dengan benar.",
  usik: "Mana yang paling mengusikmu?", usikDewasa: "Mana yang paling mengusik Anda?", usikIsi: "Pilih satu. Pilihannya disimpan di catatanmu dan ikut sampai ke suratmu nanti.", usikIsiDewasa: "Pilih satu. Pilihannya disimpan di catatan Anda.", tersimpan: "Sudah disimpan.", rancang: "Rancang jalan dari sini", sisa: (b: number) => `Bonus demografi Indonesia berakhir sekitar 2041. Itu tinggal ${b} bulan.`,
  catatan: "Yang paling mengusikku", batangTanya: "Tebak dulu, lalu ketuk.", tepat: "Tepat.", ternyata: (x: string) => `Ternyata ${x}.`,
};
