// Proposal Diri · artefak terminal Sulu untuk orang tua (Tonggak 2, R1).
// Dasar niat (Buku Pengetahuan Sulu v1.4): artefak terminal = Proposal Diri yang dibawa siswa ke orang tua
// (istilah tim psikologi 7 Jul; KEPUTUSAN Raihan 21 Jul «mungkin Proposal Diri ya yg disampaikan Bu Evi»);
// alasan Raihan 27 Jul: orang tua mendapat bukti, bukan sekadar ucapan anak («itulah fungsinya proposal diri»).
// Arah berjamak, bukan vonis (register 10 keputusan sesi; anti-foreclosure 3 Jul). Kalimat identitas sementara
// tulisan siswa (X7, register K049: «Orang-orang yang punya identitas diri adalah yang mengeksplor, dan lalu komit.»).
// Halaman mengajak berdialog, bukan memberi stempel (Buku 11.3 butir 3). Urutan: Tonggak 2 sesudah Tonggak 1
// (Buku 11.7, PUTUSAN ATAS DELEGASI). Dibangun 29 Nov 2026 atas KEPUTUSAN Raihan 29 Nov 11.12 («yang penting itu
// kan fiturnya»). Versi ini tanpa server baru: dibaca dari isian yang sudah ada, dibagikan oleh siswa sendiri.
// Orang tua dan Guru BK menjawab lewat tautan (src/lib/lingkar.ts, 28 Des 2026); jawabannya tampil di halaman ini.

export const proposalDiriContent = {
  kicker: "Proposal Diri",
  kepala: "Tunjukkan jalanmu", kepalaIsi: "Satu lembar untuk Ayah dan Ibu, disusun dari yang sudah kamu tulis dan kerjakan. Lengkapi dua kalimat ini, lalu kirim.", kepalaIsiUmum: "Satu lembar untuk orang yang ingin kamu ajak bicara, disusun dari yang sudah kamu tulis dan kerjakan. Lengkapi dua kalimat ini, lalu kirim.",
  tanpaKalimat: "Ini jalan yang sedang kurintis", lihat: "Lihat seperti orang tuamu melihatnya", lihatUmum: "Lihat seperti pembacanya melihat",
  kuat: { judul: "Supaya lebih meyakinkan", butir: {
    bukti: ["Kerjakan satu kebaikan dulu", "Orang tua lebih percaya yang sudah kamu kerjakan. Satu saja cukup.", "/obor"],
    kata: ["Tanya satu orang tentang kelebihanmu", "Jawabannya muncul di lembar ini, dengan namanya.", "/kenali-dirimu#cermin"],
    lembar: ["Tulis rencananya di Jalan Bakti", "Termasuk bagian yang paling sering ditanya: dari mana hidupnya.", "/jalan-bakti"],
    rantai: ["Mulai tiga puluh hari", "Tiap hari yang kamu kerjakan ikut tercatat di sini.", "/rencana-aksi"],
    tangga: ["Tunjukkan sejauh apa jalanmu bisa sampai", "Puncaknya, dan apa yang kamu bangun semester ini untuk ke sana.", "/tangga"],
  } as Record<"bukti" | "kata" | "lembar" | "rantai" | "tangga", [string, string, string]> },
  judul: "Proposal untuk Ayah dan Ibu",
  // Peran selain siswa (INTENT_KANON butir 8): pembaca = siapa pun yang ingin diajak bicara.
  judulUmum: "Proposal Diri untuk orang yang ingin kuajak bicara",
  pengantar:
    "Ini rangkuman perjalananmu di Sulu, disusun supaya orang tuamu bisa melihat sendiri apa yang sudah kamu pikirkan. Lengkapi dua bagian di bawah dengan kata-katamu sendiri, lalu kirim atau cetak.",
  pengantarUmum:
    "Ini rangkuman perjalananmu di Sulu, disusun supaya orang yang ingin kamu ajak bicara bisa melihat sendiri apa yang sudah kamu pikirkan. Lengkapi dua bagian di bawah dengan kata-katamu sendiri, lalu kirim atau cetak.",
  pengantarLembar:
    "Begini isi lembarmu. Baca sekali lagi, lalu kirim atau cetak. Di bawahnya ada dua hal lain yang boleh kamu tambahkan. Pesan WhatsApp memuat lembar ini dan dua hal itu; sisanya ada di versi cetak.",
  isian: {
    identitas: {
      label: "Kalimat tentang diriku saat ini",
      prompt: "Saat ini, aku melihat diriku sebagai seseorang yang ...",
      hint: "Boleh berubah nanti. Ini potret hari ini, belum keputusan akhir.",
    },
    tanya: {
      label: "Yang ingin kubicarakan dengan Ayah dan Ibu",
      labelUmum: "Yang ingin kubicarakan",
      prompt: "Apa yang ingin kamu tanyakan, mintai pendapat, atau mintai dukungan dari orang tuamu?",
      promptUmum: "Apa yang ingin kamu tanyakan, mintai pendapat, atau mintai dukungan dari orang yang akan membaca ini?",
      hint: "Satu atau dua hal saja sudah cukup untuk membuka obrolan.",
    },
  },
  bagian: {
    diri: "Tentang diriku",
    bekal: "Bekal yang sedang kubangun",
    arah: "Arah yang ingin kujelajahi",
    arahCatatan: "Ini beberapa arah yang ingin kujelajahi, belum pilihan akhir.",
    langkah: "Langkah pertamaku",
    bicara: "Yang ingin kubicarakan",
  },
  label: {
    kompetensi: "Kompetensi yang ingin kulatih",
    alasan: "Alasanku",
    sering: "Yang sudah sering kupraktikkan",
    medan: "Medan",
    peran: "Peran yang kutelusuri",
  },
  usang: "Rencanamu sudah berubah sejak lembar ini ditulis, jadi isinya masih yang lama.",
  usangTombol: "Perbarui dulu di Jalan Bakti",
  memuat: "Menyusun proposalmu...",
  waSelengkapnya: "(Sebagian kupersingkat supaya muat di sini. Versi lengkapnya bisa kutunjukkan.)",
  untukOrangTua: {
    judul: "Untuk Ayah dan Ibu",
    isi: "Proposal ini bukan keputusan final, juga bukan permintaan tanda tangan. Ini ajakan untuk ngobrol. Beberapa pertanyaan yang bisa membuka percakapan:",
    pertanyaan: [
      "Bagian mana yang paling membuat Ayah atau Ibu bangga, atau penasaran?",
      "Kekuatan apa yang Ayah atau Ibu lihat dari anak ini, yang mungkin belum ia tulis?",
      "Kalau ia mencoba langkah pertamanya, bantuan apa yang bisa Ayah atau Ibu berikan?",
    ],
  },
  untukPembaca: {
    judul: "Untuk yang membaca",
    isi: "Proposal ini bukan keputusan final. Ini ajakan untuk ngobrol. Beberapa pertanyaan yang bisa membuka percakapan:",
    pertanyaan: [
      "Bagian mana yang paling menarik atau membuat penasaran?",
      "Kekuatan apa yang kamu lihat dari penulisnya, yang mungkin belum ia tulis?",
      "Kalau ia mencoba langkah pertamanya, bantuan apa yang bisa kamu berikan?",
    ],
  },
  kosong: "Belum ada isian dari perjalananmu. Mulai dari Jalan Bakti, lalu kembali ke sini.",
  kosongTombol: "Mulai dari Jalan Bakti",
  ubahLembar: "Ubah isi lembar di Jalan Bakti",
  tombol: {
    simpan: "Simpan",
    wa: "Kirim lewat WhatsApp",
    salin: "Salin teks",
    cetak: "Cetak / Simpan PDF",
  },
  toast: { tersimpan: "Tersimpan.", gagal: "Belum tersimpan. Coba lagi.", tersalin: "Teks proposal tersalin." },
  pembukaWa: "Ayah, Ibu, ini Proposal Diri yang kususun di Sulu. Aku ingin kita bicarakan bersama, kapan ada waktu?",
  pembukaWaUmum: "Ini Proposal Diri yang kususun di Sulu. Aku ingin minta pendapatmu, kapan ada waktu?",
  dari: "Dari",
  // Pintu asesmen, hanya tampil bagi yang asesmennya sudah dibuka (INTENT_KANON butir 4: sesudah menjelajah).
  pintuAsesmen: {
    judul: "Kenali dirimu lebih jauh",
    isi: "Jawab beberapa pertanyaan tentang minat dan kebiasaanmu, lalu bandingkan hasilnya dengan proposal yang sudah kamu susun.",
    tombol: "Mulai menjawab",
  },
  ctaRingkasan: {
    judul: "Susun Proposal Diri",
    isi: "Rangkum perjalananmu menjadi satu lembar untuk orang tua atau orang yang ingin kamu ajak bicara, lalu kirim atau cetak.",
    tombol: "Buka Proposal Diri",
  },
};
