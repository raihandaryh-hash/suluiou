// src/data/skillMapGel3Content.ts
// Skill map gelombang 3 (29 Nov 2026), atas Raihan 29 Nov 12.32: «yang masih tertunda … silakan selesaikan»,
// «soal gambar peta OECD … nggak masalah», «gerbang dalil, saya buka … nanti saya review di akhir», «surprise me».
// Register niat: berkas fitur skill map §4 (folder Foresight Raihan).
import { NODES, CONNECTION_MAP } from "@/data/skillMapContent";
import { KOMPETENSI_KE_PETA } from "@/data/skillMapGel2Content";

// ── #77, #107, #36 · Petaku (Peta Hidup) ──
// Fable 8 Jul mengusulkan "Peta Hidup": simpul menyala dari isian Kenali Kompetensimu, mulai dari medan, coba
// minggu ini; Raihan: «Soal ide, ya saya cukup resonate dengan ide-ide tsb. Bisa eksplor dan perdalam lagi?» (8 Jul).
// Medan Jalan Bakti → simpul peta (SINTESIS Chief Sulu): sektor lapis 3 yang paling dekat; medan tanpa sektor
// (Kepemimpinan & Tata Kelola) menunjuk kapasitas yang paling dibutuhkannya.
export const MEDAN_KE_PETA: Record<string, string[]> = {
  k1: ["kesehatan"],
  k2: ["pendidikan"],
  k3: ["kesehatan", "mengajar"],
  k4: ["energi-terbarukan", "kepedulian-lingkungan"],
  k5: ["keuangan-syariah"],
  k6: ["pertanian-modern"],
  k7: ["kepemimpinan", "berpikir-sistemik"],
};

export interface Petaku {
  sering: string[]; // simpul dari kompetensi yang "Sering saya lakukan"
  latih: string[]; // simpul dari kompetensi yang dipilih untuk dilatih
  medan: string[]; // simpul dari medan Jalan Bakti
  pintu: string[]; // pintu terdekat berikutnya: tetangga simpul latih/medan yang belum menyala
  adaIsi: boolean;
}

const daftar = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const unik = (xs: string[]) => [...new Set(xs)].filter((id) => NODES.some((n) => n.id === id));

/** Menyusun Petaku dari data fase 2B (kompetensi) dan Jalan Bakti. Murni, tanpa efek samping. */
export function susunPetaku(b: Record<string, unknown>, j: Record<string, unknown>): Petaku {
  const pengalaman = (b.pengalaman ?? {}) as Record<string, string>;
  const sering = unik(Object.entries(pengalaman).filter(([, v]) => v === "sering").flatMap(([k]) => KOMPETENSI_KE_PETA[k] ?? []));
  const latih = unik(daftar(b.selected).flatMap((k) => KOMPETENSI_KE_PETA[k] ?? []));
  const medanId = [typeof j.medan === "string" ? j.medan : "", ...daftar(j.medanLain)].filter(Boolean);
  const medan = unik(medanId.flatMap((m) => MEDAN_KE_PETA[m] ?? []));
  const menyala = new Set([...sering, ...latih, ...medan]);
  // Pintu: tetangga simpul yang ingin dilatih dan simpul medan, diurut dari yang paling sering disebut.
  const hitung = new Map<string, number>();
  for (const id of [...latih, ...medan]) {
    for (const t of CONNECTION_MAP[id] ?? []) {
      if (!menyala.has(t)) hitung.set(t, (hitung.get(t) ?? 0) + 1);
    }
  }
  const pintu = [...hitung.entries()]
    .sort((a, b) => b[1] - a[1] || (NODES.find((n) => n.id === a[0])?.layer ?? 9) - (NODES.find((n) => n.id === b[0])?.layer ?? 9))
    .slice(0, 3)
    .map(([id]) => id);
  return { sering, latih, medan, pintu, adaIsi: menyala.size > 0 };
}

export const petakuContent = {
  judul: "Petaku",
  pengantar: "Peta ini menyala dari isianmu sendiri di Kenali Kompetensimu dan Jalan Bakti.",
  sering: "Sudah sering kamu praktikkan",
  latih: "Sedang ingin kamu latih",
  medan: "Dekat dengan medan yang kamu pilih",
  pintu: "Pintu terdekat berikutnya",
  pintuHint: "Skill yang biasa tumbuh berdampingan dengan yang sedang kamu latih, beserta cara mulai minggu ini. Ketuk namanya untuk melihat letaknya di peta.",
  sorot: "Sorot Petaku di peta",
  gagal: "Petaku belum bisa dimuat. Coba muat ulang halaman ini.",
  kosong: "Petamu belum menyala. Isi Kenali Kompetensimu dan pilih medan di Jalan Bakti, lalu kembali ke sini.",
  kosongTombol1: "Kenali Kompetensimu",
  kosongTombol2: "Jalan Bakti",
  catatan: "Petaku hanya membaca isianmu di perangkat atau akunmu. Tidak ada penilaian dan tidak ada skor.",
};

// ── #112, #100 · Kompas pelajar OECD, digambar ulang ──
// «Bahkan bagus jika peta OECD-nya ditampilkan secara visual.» (7 Jun); «Namun, OECD tidak membahas dimensi
// spiritual atau ruhani» (#100, 25 Jul). Konsep dari OECD Learning Compass 2030 (© OECD 2019), digambar ulang oleh
// Sulu dengan desain sendiri (bukan gambar asli OECD); dikutip dengan menyebut sumber.
export const kompasOecd = {
  kicker: "Kompas pelajar OECD, digambar ulang",
  judul: "Bagaimana semuanya tersusun, dan di mana Sulu menambahkan arah",
  pengantar: "OECD menggambarkan pelajar sebagai pemegang kompas: ia menavigasi sendiri, bersama orang-orang di sekitarnya, menuju kesejahteraan bersama. Ketuk bagian kompas untuk melihat padanannya di Sulu.",
  bagian: [
    { id: "fondasi", nama: "Fondasi inti", isi: "Literasi dan numerasi sebagai dasar literasi digital dan data, kesehatan, serta dasar sosial-emosional termasuk moral dan etika.", sulu: "Prasyarat. Peta Bekal dimulai di atasnya." },
    { id: "pengetahuan", nama: "Pengetahuan", isi: "Pengetahuan bidang, lintas bidang, cara sebuah ilmu bekerja, dan cara melakukan sesuatu.", sulu: "Lapis 3 Peta Bekal: domain dan sektor." },
    { id: "keterampilan", nama: "Keterampilan", isi: "Kognitif dan metakognitif, sosial-emosional, serta praktis dan fisik.", sulu: "Lapis 1 dan 2 Peta Bekal." },
    { id: "sikap", nama: "Sikap dan nilai", isi: "Sikap, serta nilai pribadi, sosial, kemasyarakatan, dan kemanusiaan.", sulu: "Lapis 0 Peta Bekal: sikap dan disposisi." },
    { id: "transformatif", nama: "Tiga kompetensi transformatif", isi: "Menciptakan nilai baru, mendamaikan ketegangan dan dilema, mengambil tanggung jawab.", sulu: "Jalan Bakti dan jalan yang belum bernama." },
    { id: "siklus", nama: "Siklus antisipasi, aksi, refleksi", isi: "Membayangkan akibat, bertindak, lalu merenungkan hasilnya, berulang.", sulu: "Perjalanan Sulu: Kenali Dirimu, Jalan Bakti, Rencana Aksi, lalu kembali merenung." },
    { id: "agensi", nama: "Agensi dan ko-agensi", isi: "Pelajar menentukan arah sendiri, didukung teman, guru, orang tua, dan komunitas.", sulu: "Proposal Diri untuk orang tua dan minta masukan dari orang tepercaya." },
    { id: "arah", nama: "Arah: kesejahteraan bersama 2030", isi: "Kesejahteraan pribadi dan masyarakat sebagai tujuan.", sulu: "Sulu menambahkan niat dan amanah: kuat dan dapat dipercaya, diniatkan sebagai bakti. Kompas OECD tidak menjadikan dimensi ruhani bagian tersendiri." },
  ],
  atribusi: "Konsep: OECD (2019), OECD Learning Compass 2030: A Series of Concept Notes. Gambar dirancang ulang oleh Sulu dengan desainnya sendiri.",
};

// ── #29 · Sabar dan tenang: ada yang bawaan, tetap bisa dilatih ──
// «walau ada orang-orang yang lahir dengan sifat positif bawaan (resilien/sabar, dst.), itu juga bisa dipelajari»
// (7 Jun). Hadis: Ṣaḥīḥ Muslim no. 17 (wafd ʿAbd al-Qays). Hadis «innamā al-ḥilmu bit-taḥallum» sengaja tidak dipakai:
// sanad marfūʿ-nya diperselisihkan (dinilai hasan oleh sebagian, tidak sahih oleh yang lain). Tinjau akhir Raihan.
export const hadisHilm = {
  // Matn dan nomor dicek 29 Nov ke https://hadeethenc.com/ar/browse/hadith/5800 (Ṣaḥīḥ Muslim 1/48 no. 17).
  // Faedah yang dicatat di sana: «الحث على التخلق بالحلم والأناة» (dorongan untuk berupaya memiliki keduanya).
  arab: "إِنَّ فِيكَ خَصْلَتَيْنِ يُحِبُّهُمَا اللهُ: الْحِلْمُ، وَالْأَنَاةُ",
  terjemah: "\"Sungguh, dalam dirimu ada dua sifat yang dicintai Allah: santun dan tidak tergesa-gesa.\"",
  rujukan: "HR. Muslim no. 17",
  pengantar: "Nabi ﷺ memuji Asyajj ʿAbd al-Qais karena dua sifat itu.",
  penutup: "Ada orang yang dianugerahi sifat seperti ini sejak awal. Sebagian ulama membaca hadis ini juga sebagai dorongan bagi siapa pun untuk berupaya memilikinya, sedikit demi sedikit.",
};

// ── Mesin AI: Peta Bekal Rancanganku ──
// Raihan 29 Nov 12.56: «selain dari skill map yang sudah ada juga ada pasti ada skill-skill lain yang dibutuhkan …
// yang itu nggak ada di skill map, dan itu mungkin bisa dibantu lewat AI». Contoh Raihan: membangun LLM khusus pesantren.
export const rancangBekalContent = {
  judul: "Peta bekal untuk yang ingin kamu bangun",
  pengantar: "Peta Bekal memuat bekal umum. Rancanganmu mungkin butuh skill yang lebih khusus. Tulis apa yang ingin kamu bangun, lalu Sulu menyusun bekalnya, termasuk skill yang tidak ada di peta.",
  labelBangun: "Yang ingin kubangun",
  phBangun: "Misalnya: AI yang membantu santri belajar kitab",
  labelUntuk: "Untuk siapa, atau masalah apa",
  phUntuk: "Misalnya: pesantren di daerahku yang kekurangan pengajar",
  tombol: "Susun peta bekalku",
  memuat: "Sulu sedang menyusun peta bekalmu...",
  masuk: "Fitur ini memakai AI, jadi perlu masuk dulu.",
  masukTombol: "Masuk",
  galat: "Peta bekal belum bisa disusun. Coba lagi sebentar lagi.",
  galatKuota: "Jatah AI-mu untuk hari ini sudah habis. Peta bekal bisa kamu susun lagi besok.",
  galatLaju: "Sulu sedang menerima banyak permintaan. Tunggu satu menit, lalu coba lagi.",
  galatIzin: "Rancangan bebas ke AI terbuka sesudah orang tua atau walimu memberi izin. Peta Bekal di atas tetap bisa kamu jelajahi.",
  judulDariPeta: "Dari Peta Bekal",
  judulLuar: "Bekal khusus untuk rancanganmu",
  caraMulai: "Coba minggu ini",
  judulUrutan: "Urutan memulai",
  judulTanya: "Siapa yang bisa kamu tanya",
  judulCari: "Cari tahu lebih jauh",
  judulRealita: "Cek keadaan terbaru",
  realitaHint: "Dunia berubah cepat. Jalankan pertanyaan ini di mesin pencari atau AI untuk melihat data dan berita terbaru.",
  sorot: "Sorot di peta",
  catatan: "Disusun AI sebagai ruang jelajah, bisa keliru. Cek ke orang yang menjalaninya. Tersimpan di perangkat ini saja.",
  ulang: "Susun ulang",
};
