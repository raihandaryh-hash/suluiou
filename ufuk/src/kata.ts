// Semua kalimat. Kejadian dan kutipan ketiga kisah diambil dari sumber di src/data/jendelaContent.ts (cabang chief-sulu/kampung); tidak ada ucapan yang dikarang untuk orang sungguhan.
// Penjaga adalah tokoh rekaan Sulu.
export interface Kata { n?: string; t: string }
export const PENJAGA: Kata[][] = [
  [ { n: "Penjaga", t: "Pagi. Kamu datang sebelum mataharinya." }, { n: "Penjaga", t: "Semua yang pernah lewat sini berdiri di tempatmu dulu: melihat ufuk, belum tahu jalannya." }, { n: "Penjaga", t: "Tiga cahaya di padang itu milik orang yang benar-benar pernah hidup. Masuklah ke salah satunya." }, { n: "Penjaga", t: "Pulangnya, bawa baramu sendiri. Suar di ujung tebing hanya menyala dengan itu." } ],
  [ { n: "Penjaga", t: "Cari cahayanya. Yang paling dekat milik seorang ibu dari Tasikmalaya." } ],
  [ { n: "Penjaga", t: "Itu baramu. Suarnya di ujung tebing, lurus ke ufuk." } ],
  [ { n: "Penjaga", t: "Ufuk itu dari tadi di sana. Pagi ini kamu yang menyalakannya." } ],
];
export interface Kisah { id: string; judul: string; kata: Kata[]; tanya: string; contoh: string }
export const KISAH: Kisah[] = [
  { id: "eroh", judul: "Air di balik cadas", kata: [], tanya: "Di dekatmu, apa yang semua orang keluhkan, tapi belum ada yang mulai?", contoh: "Selokan depan sekolah selalu mampet" },
  { id: "angin", judul: "Kincir dari barang bekas", tanya: "Kalau kamu bisa membuat satu hal supaya hidup di dekatmu lebih ringan, mau bikin apa?", contoh: "Alat penyiram kebun yang jalan sendiri", kata: [
    { n: "William, Malawi, 2001", t: "Umurnya 14 tahun. Uang sekolahnya tidak ada, jadi ia berhenti." },
    { n: "William, Malawi, 2001", t: "Di perpustakaan desa ia menemukan gambar kincir. Bahannya ia cari di tumpukan barang bekas." },
    { n: "William, Malawi, 2001", t: "Kincir itu berputar dan menyalakan empat lampu. Tetangganya antre mengisi baterai HP." } ] },
  { id: "rimba", judul: "Papan tulis di hutan", tanya: "Ilmu apa yang mau kamu kuasai, sampai orang di sekitarmu ikut aman karenanya?", contoh: "Membaca kontrak kerja, buat ibu dan tetangga", kata: [
    { n: "Orang Rimba, Jambi", t: "Mereka pernah diberi surat perjanjian untuk dicap jempol. Isinya tidak bisa mereka baca." },
    { n: "Orang Rimba, Jambi", t: "Anak-anaknya belajar huruf. Sesudah besar, mereka memetakan hutannya sendiri." },
    { n: "Orang Rimba, Jambi", t: "Kira-kira dua belas tahun kemudian, aturan adat mereka masuk ke zonasi taman nasional." } ] },
];
export const EROH = {
  judul: "Air untuk Pasirkadu", pembuka: "Kisah nyata dari lereng Galunggung, Tasikmalaya. Kamu yang menjalaninya.", tempat: "Pasirkadu, 1985", tempatIsi: "Tiga tahun sesudah Galunggung meletus.",
  sawah: [{ t: "Tanah warisan Eroh. Material letusan menutup saluran airnya. Yang bisa tumbuh tinggal singkong dan ubi." }],
  tetangga: [{ t: "Eroh meminta sedikit air hujan yang menggenang di sawah tetangganya. Mereka tidak memberi." }],
  suami: [{ n: "Encu, suaminya, sudah bertahun-tahun terbaring sakit", t: "“Saya malu.”" }], hutan: [{ t: "Untuk makan, ia mencari jamur di hutan." }, { t: "Lalu terdengar suara air." }],
  curug: [{ t: "Sebuah curug. Airnya tidak pernah sampai ke Pasirkadu: 4,5 kilometer jauhnya, terhalang tebing cadas." }], ajar: "Satu ketukan, satu hari",
  hari: { 5: "Bekalnya sebungkus nasi dan secerek air putih.", 10: "Jalan kakinya tiga jam, pergi dan pulang.", 15: "Pahat dan cangkulnya habis satu per satu.", 19: "Alat-alat itu dibeli dengan utang. Gelang anaknya dijual. Antingnya sendiri juga.", 24: "Orang-orang menyebutnya perempuan gila.", 28: "“Sakumaha maranéhna wé nu ngomong.” Terserah mereka mau bicara apa, jawabnya, kenang anaknya.", 39: "Belum ada yang datang membantu.", 45: "Empat puluh lima hari." } as Record<number, string>,
  ragu: { t: "Kamu boleh berhenti di sini. Batunya masih panjang, dan nggak ada yang percaya.", ya: "Berhenti saja", tidak: "Pahat lagi", besok: "Malam itu ia pulang. Besoknya ia berangkat lagi.", lanjut: "Berangkat lagi" },
  rt: [{ t: "Ia melapor ke Pak RT. Pak RT tidak percaya perempuan seusianya mengerjakan ini sendirian." }, { t: "Jadi ia naik ke tebing lagi, di depan semua orang." }, { t: "Sembilan belas orang ikut." }],
  bukit: (n: number) => `Bukit ke‑${n} dari delapan`, bersama: { 1: "Sekarang tidak sendirian.", 3: "Sesudah delapan kali ikut, sembilan orang berhenti.", 4: "Yang lain meneruskan.", 7: "Tinggal satu bukit lagi." } as Record<number, string>, tahun: "Dua setengah tahun.",
  pulang: "Jalan pulang. Airnya ikut.", tiba: { judul: "Enam puluh hektare sawah", isi: "Airnya sampai ke tiga desa." },
  dalil: { sambung: "Ibunya Sa'ad wafat. Ia ingin bersedekah atas nama ibunya, lalu bertanya sedekah apa yang paling utama.", arab: "قَالَ: «الْمَاءُ»، قَالَ: فَحَفَرَ بِئْرًا، وَقَالَ: هَذِهِ لِأُمِّ سَعْدٍ", arti: "Beliau bersabda, “Air.” Maka ia pun menggali sebuah sumur dan berkata, “Sumur ini untuk Ummu Sa'ad.”", rujuk: "HR. Abu Daud 1681, an-Nasai, dan Ibnu Majah; hasan dengan semua jalurnya", u: "https://hadeethenc.com/id/browse/hadith/65613" },
  kini: { judul: "Hari ini", isi: "Ma Eroh wafat pada 2004. Longsor menimbun salurannya, dan perawatannya terbengkalai. Paritnya kering lagi." }, cangkul: "Ambil cangkulnya",
  akhir: { judul: "Yang belum ada cuma orang yang mulai", isi: "Sebelum Eroh, orang sekampung tahu sawahnya kering." },
  aksi: { sawah: "Lihat sawahnya", tetangga: "Minta air", suami: "Duduk di sampingnya", hutan: "Masuk ke hutan", curug: "Dekati airnya" },
  nyata: ["Semua kejadian di kisah ini ada di sumbernya. Kata-kata orangnya hanya yang dikutip wartawan.", "Wajah, baju, rumah, bentuk tebing, dan urutan kecilnya gambaran kami. Kapan persisnya gelang itu dijual tidak tercatat.", "Sumbernya tidak selalu sama: ada yang menulis 45 hari dan ada yang 47, dan salurannya 4,5 sampai 6 kilometer.", "Eroh menerima Kalpataru pada 1988, satu dari enam orang yang dipilih dari 156 calon."],
  sumber: [["Tirto, merangkum Tempo dan Kompas 1988", "https://tirto.id/kisah-mak-eroh-perempuan-yang-membelah-galunggung-hlpq"], ["Tempo, 11 Juni 1988", "https://www.tempo.co/lingkungan/eroh-penakluk-8-bukit-1056946"], ["Pikiran Rakyat, menyusuri salurannya pada 2018", "https://www.pikiran-rakyat.com/jawa-barat/pr-01305040/jejak-ma-eroh-peraih-kalpataru-dan-peninggalannya-yang-tersia-siakan?page=all"]] as Array<[string, string]>,
};
export const P = {
  gerak: matchMedia("(pointer:coarse)").matches ? "Geser jarimu di layar untuk berjalan" : "Berjalan dengan tombol panah atau WASD",
  bicara: "Sapa", nyala: "Nyalakan suar", kurang: "Suar ini hanya menyala dengan baramu sendiri. Masuklah ke salah satu cahaya di padang.",
  tujuan: ["Temui penjaga di jalan setapak", "Datangi satu cahaya di padang", "Bawa baramu ke suar di ujung tebing", ""], tujuanL: ["Lihat apa yang terjadi di sawah ini", "Susuri jalan ke bawah", "Cari jamur di hutan, di ujung jalan"], tujuanAir: "Berjalanlah, airnya mengikutimu",
};
