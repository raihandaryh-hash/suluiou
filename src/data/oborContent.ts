// Obor: satu kebaikan kecil untuk satu orang di dekatmu, lalu diteruskan ke orang berikutnya.
// Akar (Raihan 27 Jul 2026): anak yang terluka karena keadaan tidak bergerak walau diberi pengetahuan dan akses.
// «break the "saya gak bisa apa-apa"», «syukur itu bukan sekadar mengucap … tapi menjalankan hal tersebut for good»,
// «bottom line adalah manfaat», «bukan fully computer dan bukan fully human in the loop, tapi something novel».
// Karena itu urutannya: berguna dulu, baru mengenali bekal, baru merancang jalan. Menulisnya sedikit.
// Dasar: Fuligni 2019 (kebutuhan remaja untuk memberi); Eskreis-Winkler dkk. 2019 (memberi nasihat menguatkan pemberinya).

export type IdBerat = "lelah" | "sepi" | "hp" | "belajar" | "sakit" | "rusak" | "usaha" | "sedih" | "tanya";
export const SIAPA = ["Ibu", "Ayah", "Adik", "Kakak", "Nenek", "Kakek", "Teman", "Tetangga", "Guru"];

export const BERAT: Record<IdBerat, { label: string; aksi: string[]; masalah: string }> = {
  lelah: { label: "Kerjaannya kebanyakan", masalah: "kecapekan karena kerjaannya terlalu banyak", aksi: ["Ambil satu kerjaannya tanpa disuruh", "Temani dia sampai kerjaannya beres", "Siapkan yang dia butuhkan buat besok pagi"] },
  sepi: { label: "Sering sendirian", masalah: "sering sendirian dan jarang ada yang menemani", aksi: ["Temani ngobrol setengah jam, HP-nya ditaruh dulu", "Minta dia cerita, lalu dengarkan sampai selesai", "Ajak dia makan bareng"] },
  hp: { label: "Bingung urusan HP dan internet", masalah: "bingung mengurus hal yang sekarang harus lewat HP", aksi: ["Ajari satu hal sampai dia bisa sendiri", "Bantu bereskan satu urusan di HP-nya", "Cek bareng satu pesan yang mencurigakan"] },
  belajar: { label: "Ada pelajaran yang dia belum paham", masalah: "ketinggalan pelajaran dan nggak ada yang menjelaskan", aksi: ["Jelaskan satu bagian yang aku paham", "Latihan bareng dua puluh menit", "Carikan orang yang bisa menjelaskan"] },
  sakit: { label: "Lagi sakit atau sudah lemah", masalah: "sakit atau sudah lemah dan susah mengurus dirinya", aksi: ["Siapkan makan atau minumnya hari ini", "Antarkan yang dia butuhkan", "Kerjakan satu hal yang susah dia lakukan sendiri"] },
  rusak: { label: "Ada yang rusak atau berantakan", masalah: "punya barang atau tempat yang rusak dan nggak kunjung dibetulkan", aksi: ["Betulkan satu barang yang aku bisa", "Rapikan satu tempat yang dia pakai tiap hari", "Carikan orang yang bisa membetulkannya"] },
  usaha: { label: "Jualannya lagi sepi", masalah: "jualannya sepi", aksi: ["Foto dagangannya, lalu kirim ke grup", "Buatkan daftar harga yang rapi", "Bantu jualan satu jam sambil perhatikan pembelinya"] },
  sedih: { label: "Lagi banyak pikiran", masalah: "banyak pikiran dan nggak punya tempat cerita", aksi: ["Dengarkan dia tanpa buru-buru kasih nasihat", "Kirim pesan, tanya kabarnya", "Ajak dia jalan sebentar"] },
  tanya: { label: "Aku belum tahu", masalah: "punya kesulitan yang selama ini nggak dia ceritakan", aksi: ["Tanya dia: “Akhir-akhir ini yang paling bikin repot apa?”"] },
};
export const ALAT = ["Tenaga", "Kesabaran", "Mau mendengarkan", "Bisa menjelaskan", "Terampil pakai tangan", "Paham HP dan internet", "Ide", "Teliti", "Berani mulai duluan", "Banyak kenalan", "Bisa bikin orang ketawa"];

export const TEKS_OBOR = {
  // pembuka
  judul: "Bantu satu orang dulu",
  pengantar: "Belum tahu mau jadi apa? Nggak masalah. Pilih satu orang di dekatmu, lalu bantu dia satu hal saja.",
  diterima: (n: number) => (n > 1 ? `Sudah ${n} orang yang meneruskan ini` : "Ada yang meneruskan ini ke kamu"),
  giliran: "Sekarang giliran kamu.",
  pesanDari: (n: string) => (n ? `Pesan dari ${n}` : "Pesan buat kamu"),
  mulai: "Oke, aku ikut",
  aku: "Kamu",
  tanpaNama: "Seseorang",
  // tiga pilihan
  siapa: "Siapa yang pertama terlintas?",
  siapaLain: "Tulis sendiri",
  berat: (s: string) => `${s} lagi repot atau susah soal apa?`,
  aksi: "Kamu bisa bantu apa?",
  aksiSendiri: "Tulis caramu sendiri",
  berangkat: "Oke, aku kerjakan",
  // sedang berjalan
  sedang: "Yang mau kamu kerjakan",
  untuk: (s: string) => `Buat ${s}`,
  sudah: "Sudah aku kerjakan",
  ganti: "Ganti",
  tinggalkan: "Taruh HP-nya, lalu kerjakan. Kalau sudah, balik lagi ke sini.",
  // kembali
  bagaimana: "Gimana hasilnya?",
  hasil: { ringan: "Dia jadi terbantu", sebagian: "Baru setengah jalan", belum: "Belum berhasil" },
  cerita: { ringan: "Ceritain dong, dia bilang apa?", sebagian: "Sudah sampai mana?", belum: "Nggak apa-apa. Tadi kendalanya apa?" },
  ceritaContoh: { ringan: "Misal: Nenek sekarang bisa video call sendiri sama cucunya.", sebagian: "Misal: pompanya sudah nyala, tapi masih bocor.", belum: "Misal: ternyata dia malu dibantu di depan orang." },
  pakai: "Tadi kamu pakai apa?",
  simpan: "Simpan",
  // nyala
  nyala: { ringan: "Hari ini ada orang yang terbantu karena kamu.", sebagian: "Lumayan, sudah jalan karena kamu mulai.", belum: "Nggak apa-apa. Kamu sudah datang, dan itu berarti buat dia." },
  punya: (a: string) => `Barusan kamu pakai ini: ${a}. Itu kelebihanmu, lho.`,
  // teruskan
  teruskan: "Ajak satu teman",
  teruskanAjak: "Ada pesan buat dia? Kamu kan sudah mencoba duluan.",
  teruskanContoh: "Misal: tanya dulu, jangan langsung bantu.",
  nama: "Namamu",
  sebut: "Ceritakan juga apa yang aku kerjakan",
  sebutCatatan: "Siapa yang kamu bantu nggak ikut dikirim. Mau disimpan sendiri juga boleh.",
  kirim: "Kirim ke satu teman",
  pesanWa: (p: string) => `${p ? `“${p}”\n\n` : ""}Aku habis coba bantu satu orang. Sekarang giliran kamu, nggak usah daftar:`,
  terkirim: "WhatsApp sudah terbuka. Pilih satu teman yang menurutmu cocok.",
  // benang
  benang: "Kelihatan polanya",
  orangLain: "Ada orang lain di sekitarmu yang masalahnya sama?",
  banyak: { satu: "Cuma dia", beberapa: "Ada beberapa", banyak: "Banyak di sini" },
  jalan: "Rancang jalan keluarnya",
  jalanAjak: "Berarti ini masalah banyak orang. Siapa tahu, kamu yang bisa mulai membereskannya.",
  jalanSatu: "Oke. Coba bantu satu orang lagi, nanti kelihatan kamu paling peduli soal apa.",
  lagi: "Bantu satu orang lagi",
  riwayat: "Yang sudah kamu kerjakan",
  hapus: "Hapus catatan ini",
  masuk: "Masuk biar nggak hilang",
  masukIsi: "Catatan ini baru tersimpan di HP-mu.",
  sedih: "Kalau dia bilang ingin menyakiti diri atau lagi dalam bahaya, jangan tangani sendirian. Ajak orang dewasa yang kamu percaya.",
  sedihTombol: "Lihat siapa yang bisa membantu",
  // di halaman lain
  proposal: "Yang sudah aku kerjakan",
  guru: "Untuk siswa yang belum tahu mau apa",
  guruAjak: "Minta dia membantu satu orang di dekatnya, satu hal saja. Sesudah itu Anda punya bahan obrolan dari yang benar-benar dia kerjakan.",
  guruMulai: "Saya coba duluan",
  guruGrup: "Bagikan ke grup kelas",
  guruPesan: "Belum tahu mau jadi apa? Nggak masalah. Coba bantu satu orang di dekatmu dulu, satu hal saja, lalu ajak satu teman:",
};
