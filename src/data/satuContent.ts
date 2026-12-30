// Halaman Sintesis. Arah (Raihan 15 Nov 2026): satu jalan yang memadukan diri dan keadaan nyata. Teks renungan lama tetap di sintesisContent.ts dan dibuka dari lipatan.
export type IdSisi = "suka" | "bisa" | "pegang" | "masalah" | "puncak";
export type IdTanya = "kosong" | "diriSaja" | "masalahSaja" | "tanpaSiapa" | "tanpaPuncak" | "lengkap";
export const SISI: Record<IdSisi, { judul: string; ajak: string; ke: string }> = {
  suka: { judul: "Yang bikin aku lupa waktu", ajak: "Jawab tiga pertanyaan", ke: "/kenali-dirimu" },
  bisa: { judul: "Yang sudah bisa diandalkan dariku", ajak: "Cek tujuh bekalmu", ke: "/kenali-dirimu/skill" },
  pegang: { judul: "Yang aku pegang", ajak: "Tulis buat siapa semua ini", ke: "/kisah" },
  masalah: { judul: "Yang mengusikku", ajak: "Temui satu orang di kampungmu", ke: "/seratus" },
  puncak: { judul: "Yang kukejar", ajak: "Pilih sejauh apa kamu mau sampai", ke: "/tangga" },
};
export const TANYA: Record<IdTanya, string> = {
  kosong: "Kalau besok bangun dan satu hal di sekitarmu sudah beres, apa yang kamu harap itu?",
  diriSaja: "Siapa yang hidupnya jadi lebih ringan kalau kamu makin jago di hal yang kamu suka?",
  masalahSaja: "Dari masalah yang mengusikmu, bagian mana yang bisa kamu kerjakan besok tanpa minta izin siapa pun?",
  tanpaSiapa: "Waktu kamu sampai di puncak itu, siapa yang ikut naik?",
  tanpaPuncak: "Kalau caramu berhasil di satu tempat, sejauh apa ia bisa dipakai orang lain?",
  lengkap: "Kalau kamu sampai di sana, apa yang berubah buat orang-orang yang mengusikmu tadi?",
};
export const TEKS_SATU = {
  judul: "Kalau disatukan, ini kamu", isi: "Semua dari tulisanmu sendiri. Baca pelan-pelan, lalu lihat apa yang saling nyambung.", kosong: "Belum ada yang bisa disatukan. Mulai dari yang paling gampang dulu.", untuk: (x: string) => `Semua ini buat ${/^(Ayah|Ibu|Mama|Bapak)/.test(x) ? x : x[0].toLowerCase() + x.slice(1)}`,
  tanya: "Satu pertanyaan buat kamu", tanyaContoh: "Tulis sependek apa pun", lama: "Sebelumnya kamu menulis:", sekarang: "Yang kukerjakan sekarang", rumusan: "Yang mau kubangun", peran: "Peran yang kujelajahi", langkah: "Langkah pertamaku",
  tenun: "Minta Sulu menenunnya jadi satu cerita", lipat: "Kenapa keempatnya perlu bertemu", hari: "Kerjakan tiga puluh hari", cerita: "Baca ceritaku", tunjuk: "Tunjukkan ke orang tua atau Guru BK",
};
