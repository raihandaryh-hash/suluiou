// 100 cahaya: daerah siswa sendiri dibayangkan sebagai seratus orang, lalu satu orang dipilih, lalu kesukaannya disambungkan ke orang itu.
// Akar (Raihan): 12 Jun 2026 «Jadi semakin lokal begitu kan? Resolusinya bergerak jadi semakin jelas dan vivid.»; 11 Jun «kelompok rentan … tak perlu di-sugarcoat»;
// 22 Jun, keterampilan datang karena "nyemplung" menjadi problem solver; 29 Des «synthesize, integrate, and converge everything into one seamless experience that truly touches hearts».
// Menyatukan yang tadinya terpisah: angka daerah, PPKS dan delapan golongan, SDGs, tujuh medan, dan Peta Keterampilan.
// Bentuk: "dunia sebagai desa berisi 100 orang" sudah lama terbukti mudah dipahami; yang baru di sini, desanya milik pembaca dan berakhir pada satu ide yang bisa ia kerjakan.
// Dasar: foto satu korban saja lemah pengaruhnya (Lee & Feeley 2016, r = 0,05; replikasi Maier dkk. 2023 tidak menemukannya), kepedulian remaja yang mendahului
// tindakannya (Van der Graaff dkk. 2018). Karena itu tidak ada tokoh karangan; siswa diminta mengingat orang yang ia kenal.
import type { IdBerat } from "@/data/oborContent";

export type IdWajah = "uang" | "gizi" | "berhenti" | "lansia" | "air" | "difabel" | "nikah" | "kerja" | "bencana" | "judol" | "pinjol" | "jalanan" | "korban" | "pulang";
export type IdSuka = "ngobrol" | "gambar" | "ngoprek" | "jualan" | "hitung" | "ajar" | "alam" | "kumpul";
/** `peta` = simpul Peta Keterampilan yang terlatih dengan sendirinya. */
export const SUKA: Record<IdSuka, { label: string; peta: string[] }> = {
  ngobrol: { label: "Ngobrol", peta: ["empati", "komunikasi-kompleks"] },
  gambar: { label: "Gambar, desain, video", peta: ["berpikir-kreatif", "komunikasi-kompleks"] },
  ngoprek: { label: "Ngoprek HP, motor, listrik", peta: ["literasi-teknologi", "berpikir-analitis"] },
  jualan: { label: "Jualan", peta: ["komunikasi-kompleks", "manajemen-proyek"] },
  hitung: { label: "Hitungan dan teka-teki", peta: ["berpikir-analitis", "literasi-ai"] },
  ajar: { label: "Ngajarin orang, ngaji", peta: ["mengajar", "empati"] },
  alam: { label: "Masak, berkebun, alam", peta: ["kepedulian-lingkungan", "rasa-ingin-tahu"] },
  kumpul: { label: "Ngumpulin orang, bikin acara", peta: ["kepemimpinan", "manajemen-proyek"] },
};
/** [yang bisa dimulai minggu ini, jalan yang bisa ditekuni] */
type Ide = [string, string];
export interface Wajah {
  label: string; pendek: string;
  /** Tiga kalimat untuk merasakan dari sisinya. */
  rasa: [string, string, string];
  kenal: string;
  sdg: { no: number; nama: string };
  /** Penanda untuk Jalan Bakti: id sub-tantangan, kepedulian, dan SDG yang sudah ada di sana. */
  sub: string[]; peduli: string[]; tag: string[]; berat: IdBerat;
  ide: Record<IdSuka, Ide>;
}
export const WAJAH: Record<IdWajah, Wajah> = {
  uang: {
    label: "Keluarga yang uangnya nggak cukup", pendek: "keluarga yang uangnya nggak cukup",
    rasa: ["Tanggal dua puluh. Uangnya tinggal cukup buat tiga hari.", "Anakmu minta uang fotokopi. Kamu bilang besok.", "Kamu sudah kerja dari subuh. Jadi bukan karena kamu malas."],
    kenal: "Ada tetangga atau saudaramu yang lagi begini?",
    sdg: { no: 1, nama: "Tanpa kemiskinan" }, sub: ["k5a"], peduli: ["miskin"], tag: ["sdg8"], berat: "usaha",
    ide: {
      ngobrol: ["Tanya satu tetangga yang jualan: yang paling bikin repot apa? Dengarkan dulu, jangan langsung kasih saran.", "Jadi pendamping usaha kecil: orang yang menemani warung dan pengrajin sampai bisa jalan sendiri."],
      gambar: ["Bikinkan satu foto dan daftar harga yang rapi buat warung dekat rumah.", "Bikin studio desain yang khusus menggarap merek usaha kampung."],
      ngoprek: ["Daftarkan satu warung ke Google Maps, atau bantu pasang pembayaran QRIS-nya.", "Bikin aplikasi pencatat utang dan stok yang bisa dipakai ibu-ibu warung."],
      jualan: ["Jualkan satu produk tetanggamu ke sepuluh temanmu.", "Bangun usaha yang mengumpulkan produk kampung dan menjualnya ke kota."],
      hitung: ["Bantu satu warung hitung untungnya selama seminggu. Banyak yang belum pernah menghitungnya.", "Jadi ahli keuangan mikro syariah yang merancang pinjaman tanpa riba buat orang kecil."],
      ajar: ["Ajari satu orang mencatat uang masuk dan uang keluar.", "Jadi pelatih yang membuka kelas keterampilan kerja di desa."],
      alam: ["Tanam cabai atau kangkung bareng satu tetangga. Lumayan mengurangi belanja.", "Olah hasil kebun kampungmu jadi produk yang harganya naik."],
      kumpul: ["Kumpulkan lima teman, borong dagangan satu tetangga yang lagi sepi.", "Bangun koperasi yang benar-benar dipakai anggotanya."],
    },
  },
  gizi: {
    label: "Anak kecil yang kurang gizi", pendek: "anak kecil yang kurang gizi",
    rasa: ["Umurmu dua tahun. Badanmu lebih pendek dari anak lain.", "Kamu makan tiap hari, tapi seringnya nasi sama kuah.", "Kamu belum bisa bilang apa yang kurang."],
    kenal: "Ada anak kecil di dekat rumahmu yang badannya kelihatan jauh lebih kecil?",
    sdg: { no: 2, nama: "Tanpa kelaparan" }, sub: ["k1c"], peduli: ["ppks_anak"], tag: ["sdg2", "sdg3"], berat: "lelah",
    ide: {
      ngobrol: ["Temani satu ibu ke Posyandu, sambil tanya apa yang bikin ibu lain malas datang.", "Jadi ahli gizi masyarakat yang disukai ibu-ibu karena mau mendengarkan."],
      gambar: ["Gambar satu poster menu murah bergizi, tempel di Posyandu.", "Bikin buku cerita dan video yang bikin anak kecil mau makan sayur dan ikan."],
      ngoprek: ["Bantu kader Posyandu merapikan catatan timbangan di HP.", "Bikin alat timbang yang langsung memberi tahu kalau berat anak berhenti naik."],
      jualan: ["Coba jual camilan dari telur atau ikan ke teman, lihat mana yang laku.", "Bangun usaha makanan anak yang bergizi dengan harga jajanan."],
      hitung: ["Hitung: dengan sepuluh ribu rupiah, lauk apa yang proteinnya paling banyak di warungmu?", "Jadi peneliti kesehatan yang menemukan daerah mana yang harus didahulukan."],
      ajar: ["Bacakan cerita sambil makan bareng adik atau anak tetangga.", "Jadi guru PAUD yang paham gizi dan tumbuh kembang anak."],
      alam: ["Masak satu lauk dari telur atau ikan buat keluarga yang punya balita.", "Bangun kebun dan kolam kampung yang hasilnya buat balita di sana."],
      kumpul: ["Ajak teman patungan telur seminggu buat satu anak.", "Jalankan dapur sehat desa yang tetap hidup walau program bantuannya selesai."],
    },
  },
  berhenti: {
    label: "Anak muda yang berhenti sekolah atau belum dapat kerja", pendek: "anak muda yang berhenti sekolah atau belum dapat kerja",
    rasa: ["Teman-temanmu upload foto pakai seragam. Kamu lihat dari kamar.", "Orang tanya, “Sekarang sibuk apa?” Kamu jawab, “Bantu-bantu di rumah.”", "Sebenarnya kamu mau mulai. Tapi nggak tahu dari mana."],
    kenal: "Ada temanmu yang dulu sekelas, sekarang nggak kelihatan lagi?",
    sdg: { no: 8, nama: "Pekerjaan yang layak" }, sub: ["k5d"], peduli: ["ppks_anak"], tag: ["sdg4", "sdg8"], berat: "belajar",
    ide: {
      ngobrol: ["Chat dia hari ini. Nggak usah ceramah, tanya kabarnya saja.", "Jadi konselor karier buat anak muda yang nggak sempat ketemu Guru BK."],
      gambar: ["Bantu dia bikin CV atau portofolio yang enak dilihat.", "Bikin video tentang anak muda yang mulai lagi dari nol, dari kampung sendiri."],
      ngoprek: ["Ajak dia ngoprek bareng: servis satu HP, atau satu motor.", "Buka bengkel yang sekaligus jadi tempat belajar anak putus sekolah."],
      jualan: ["Ajak dia jualan satu barang bareng kamu selama seminggu.", "Bangun usaha yang sengaja merekrut anak muda yang belum punya pengalaman."],
      hitung: ["Carikan syarat dan jadwal kejar paket atau KIP Kuliah, tulis jadi satu halaman yang gampang dibaca.", "Bikin sistem yang mencocokkan anak muda dengan lowongan di dekat rumahnya."],
      ajar: ["Temani dia belajar satu materi, dua puluh menit.", "Jadi guru kejar paket atau instruktur di balai latihan kerja."],
      alam: ["Ajak dia menggarap satu petak kebun, hasilnya bagi dua.", "Bangun usaha tani anak muda yang sawahnya dipantau pakai alat."],
      kumpul: ["Ajak dia ikut kegiatanmu berikutnya. Jemput ke rumahnya.", "Jalankan komunitas yang mencari anak muda satu-satu sampai dapat jalan."],
    },
  },
  lansia: {
    label: "Kakek-nenek yang sering sendirian", pendek: "kakek-nenek yang sering sendirian",
    rasa: ["Anak-anakmu merantau. Rumahmu sekarang sepi.", "HP-mu bunyi. Kamu nggak tahu cara mengangkat video call.", "Hari ini belum ada yang memanggil namamu."],
    kenal: "Siapa kakek atau nenek yang rumahnya paling dekat sama kamu?",
    sdg: { no: 3, nama: "Hidup sehat dan sejahtera" }, sub: ["k3b"], peduli: ["ppks_lansia"], tag: ["sdg3"], berat: "sepi",
    ide: {
      ngobrol: ["Mampir setengah jam. Minta dia cerita waktu masih seumuran kamu.", "Jadi pekerja sosial atau perawat lansia. Orang yang bisa sabar menemani makin dicari."],
      gambar: ["Bikin label obat bergambar yang bisa dibaca tanpa kacamata.", "Jadi desainer yang bikin barang dan aplikasi yang gampang dipakai orang tua."],
      ngoprek: ["Atur HP-nya: huruf dibesarkan, foto anaknya dijadikan tombol telepon.", "Bikin alat yang memberi kabar ke keluarga kalau ada lansia yang jatuh."],
      jualan: ["Jualkan hasil anyaman, kue, atau kebunnya.", "Bangun layanan belanja dan antar obat buat lansia di kampungmu."],
      hitung: ["Buatkan jadwal minum obat satu minggu yang gampang dicek.", "Jadi peneliti yang menghitung kebutuhan lansia, sebelum jumlahnya makin banyak."],
      ajar: ["Ajari dia satu hal di HP. Kalau dia mau, simak ngajinya juga.", "Buka kelas ngaji dan kelas HP khusus buat orang tua."],
      alam: ["Masakkan makanan yang empuk, makan bareng dia.", "Bangun kebun kecil tempat lansia bisa gerak dan ketemu orang."],
      kumpul: ["Ajak empat teman, bagi hari. Tiap hari ada yang mampir.", "Jalankan rumah kumpul lansia yang diurus anak-anak muda kampung."],
    },
  },
  air: {
    label: "Keluarga yang air atau WC-nya belum layak", pendek: "keluarga yang air atau WC-nya belum layak",
    rasa: ["Sebelum sekolah kamu ambil air dulu. Dua kali jalan.", "Malam-malam kebelet, dan WC-nya jauh.", "Adikmu diare lagi. Kamu nggak yakin airnya bersih."],
    kenal: "Ada rumah di sekitarmu yang masih begini?",
    sdg: { no: 6, nama: "Air bersih dan sanitasi" }, sub: ["k6d"], peduli: ["miskin"], tag: ["sdg6"], berat: "rusak",
    ide: {
      ngobrol: ["Tanya tiga rumah: airnya dari mana, dan kapan paling susah?", "Jadi fasilitator desa yang bikin warga sepakat merawat airnya bareng-bareng."],
      gambar: ["Gambar peta sumber air di RT-mu. Tandai mana yang kotor.", "Bikin kampanye yang bikin orang malu buang sampah ke sungai."],
      ngoprek: ["Bikin saringan air sederhana dari botol, pasir, dan arang, lalu bandingkan airnya. Jangan diminum dulu.", "Jadi insinyur air yang merancang pompa dan saringan murah buat desa."],
      jualan: ["Tanya harga: berapa uang yang habis tiap rumah buat beli air?", "Bangun usaha WC dan air bersih yang bisa dicicil warga."],
      hitung: ["Hitung berapa jam seminggu satu keluarga habis buat ambil air.", "Jadi ahli pemetaan yang menemukan titik air dari data dan citra satelit."],
      ajar: ["Ajari anak-anak cuci tangan yang benar pakai lagu.", "Jadi penyuluh kesehatan lingkungan yang didengar warga."],
      alam: ["Tanam satu pohon di dekat mata air, lalu rawat.", "Jadi penjaga hutan dan mata air yang hidup dari hasilnya tanpa merusaknya."],
      kumpul: ["Ajak teman bersihkan satu selokan atau satu sumur umum.", "Jalankan pengelola air desa yang airnya nyala terus dan uangnya jelas."],
    },
  },
  difabel: {
    label: "Orang yang hidup dengan disabilitas", pendek: "orang yang hidup dengan disabilitas",
    rasa: ["Kamu bisa kerja. Tapi pintu masuk kantornya cuma ada tangga.", "Orang bicara ke orang yang mengantarmu, padahal kamu ada di situ.", "Kamu nggak butuh dikasihani. Kamu butuh jalannya dibuka."],
    kenal: "Kamu kenal seseorang? Siapa namanya, dan dia sukanya apa?",
    sdg: { no: 10, nama: "Berkurangnya kesenjangan" }, sub: ["k3c"], peduli: ["ppks_disabilitas"], tag: ["sdg3"], berat: "sepi",
    ide: {
      ngobrol: ["Ajak dia ngobrol soal kesukaannya. Bicara langsung ke dia.", "Jadi terapis wicara atau juru bahasa isyarat."],
      gambar: ["Kasih teks di satu videomu, biar yang nggak dengar bisa ikut.", "Jadi desainer yang bikin tempat dan aplikasi yang bisa dipakai semua orang."],
      ngoprek: ["Nyalakan pembaca layar di HP-mu, lalu pakai sambil merem. Catat apa yang bikin bingung.", "Bikin alat bantu gerak yang murah dan bisa dibetulkan di desa."],
      jualan: ["Bantu jualkan karya satu orang difabel di kotamu.", "Bangun usaha yang separuh timnya difabel, dan maju karena kerjanya bagus."],
      hitung: ["Ukur: masjid, sekolah, dan puskesmasmu bisa dimasuki kursi roda nggak?", "Jadi ahli AI yang melatih mesin supaya paham bahasa isyarat Indonesia."],
      ajar: ["Belajar sepuluh kata bahasa isyarat, lalu ajarkan ke satu teman.", "Jadi guru pendamping di sekolah inklusi. Banyak sekolah yang belum punya."],
      alam: ["Ajak dia berkebun atau masak bareng, sesuai cara yang nyaman buat dia.", "Bangun kebun yang jalur dan mejanya bisa dijangkau dari kursi roda."],
      kumpul: ["Bikin satu acara, dan pastikan dia bisa ikut dari awal.", "Jalankan olahraga atau komunitas yang terbuka buat semua."],
    },
  },
  nikah: {
    label: "Teman yang menikah sebelum siap", pendek: "teman yang menikah sebelum siap",
    rasa: ["Bulan lalu kamu masih mikirin ulangan.", "Sekarang kamu mikirin susu, kontrakan, dan mertua.", "Kamu sayang keluargamu. Kamu cuma belum sempat siap."],
    kenal: "Ada temanmu yang berhenti sekolah karena menikah?",
    sdg: { no: 5, nama: "Perempuan dan laki-laki sama-sama berkembang" }, sub: ["k3a"], peduli: ["ppks_anak"], tag: ["sdg4"], berat: "sedih",
    ide: {
      ngobrol: ["Tetap ajak dia ngobrol seperti dulu. Jangan hakimi.", "Jadi konselor keluarga yang menemani pasangan muda."],
      gambar: ["Bikin satu konten tentang apa saja yang perlu siap sebelum menikah.", "Bikin film atau komik yang bikin satu kampung ikut mikir."],
      ngoprek: ["Carikan kelas gratis yang bisa dia ikuti dari HP.", "Bikin tempat belajar daring buat ibu muda yang mau lanjut sekolah."],
      jualan: ["Bantu dia mulai jualan kecil dari rumah.", "Bangun usaha rumahan yang jam kerjanya cocok buat ibu muda."],
      hitung: ["Bantu dia bikin anggaran sebulan pertama.", "Jadi peneliti yang mencari tahu kenapa ini terjadi di daerahmu, dan apa yang mempan."],
      ajar: ["Bantu dia belajar buat ujian kejar paket.", "Jadi ustaz, ustazah, atau penyuluh yang mengajarkan bekal pernikahan dengan benar."],
      alam: ["Masakkan sesuatu buat dia dan bayinya.", "Bangun kebun gizi yang diurus ibu-ibu muda."],
      kumpul: ["Undang dia ke acara kelas kalian. Sediakan yang bisa bantu jaga bayinya.", "Jalankan kelompok ibu muda yang saling jaga anak supaya bisa lanjut belajar."],
    },
  },
  kerja: {
    label: "Anak yang sudah harus kerja", pendek: "anak yang sudah harus kerja",
    rasa: ["Umurmu dua belas. Tanganmu sudah kapalan.", "Di kelas kamu ngantuk. Guru kira kamu begadang main HP.", "Uangnya buat rumah. Kamu bangga, tapi capek."],
    kenal: "Ada anak yang sering kamu lihat jualan atau kerja di jam sekolah?",
    sdg: { no: 8, nama: "Pekerjaan yang layak" }, sub: ["k3a"], peduli: ["ppks_anak"], tag: ["sdg4", "sdg8"], berat: "lelah",
    ide: {
      ngobrol: ["Tanya namanya, dan dia paling suka pelajaran apa.", "Jadi pekerja sosial anak yang mengenal keluarganya satu per satu."],
      gambar: ["Ajak dia menggambar bareng setengah jam.", "Bikin buku atau animasi yang bikin anak kerja merasa dilihat."],
      ngoprek: ["Pinjamkan HP-mu buat dia belajar satu materi.", "Bikin pelajaran yang bisa dibuka tanpa kuota."],
      jualan: ["Beli dagangannya, dan ajari dia cara menghitung kembalian.", "Bangun usaha buat orang tuanya, supaya anaknya bisa balik ke kelas."],
      hitung: ["Hitung: berapa uang per hari yang bikin dia nggak perlu bolos?", "Rancang beasiswa yang jumlahnya pas dengan uang yang dia hasilkan."],
      ajar: ["Ajari dia satu hal yang ketinggalan di kelas.", "Buka sekolah sore yang jamnya ikut jam kerja mereka."],
      alam: ["Bawakan bekal, makan bareng di jam istirahatnya.", "Bangun kebun sekolah yang hasilnya jadi uang saku muridnya."],
      kumpul: ["Ajak teman-teman gantian bantu kerjaannya satu sore.", "Jalankan gerakan kampung: tiap anak balik ke sekolah."],
    },
  },
  judol: {
    label: "Orang yang nggak bisa lepas dari judi online", pendek: "orang yang terjebak judi online",
    rasa: ["Awalnya menang lima puluh ribu.", "Sekarang kamu hafal jam berapa anak-anakmu tidur, supaya nggak ada yang lihat.", "Kamu sudah janji berhenti. Tiga kali."],
    kenal: "Ada orang rumah atau temanmu yang uangnya habis terus, dan marah kalau ditanya?",
    sdg: { no: 3, nama: "Hidup sehat dan sejahtera" }, sub: ["k5b"], peduli: [], tag: ["sdg3"], berat: "sedih",
    ide: {
      ngobrol: ["Ajak dia ngobrol soal hal lain dulu: bola, kerjaan, anaknya. Bikin dia merasa nggak sendirian.", "Jadi konselor yang menemani orang lepas dari kecanduan, satu per satu."],
      gambar: ["Bikin satu video pendek: kenapa bandar selalu menang.", "Bikin film dan kampanye yang membuat satu kota berhenti percaya bisa menang."],
      ngoprek: ["Pasang pemblokir situs judi di HP orang rumah yang mau dibantu.", "Bikin sistem yang mengenali dan menutup iklan judi sebelum sampai ke anak-anak."],
      jualan: ["Ajak satu teman yang suka taruhan jualan kecil bareng kamu. Untungnya nyata.", "Bangun usaha yang menerima orang yang sedang berusaha pulih."],
      hitung: ["Hitung: kalau main 100 kali dan tiap kali bandar ambil 5 persen, sisa uangnya berapa? Tunjukkan ke satu teman.", "Jadi ahli data yang melacak aliran uang judi dan membantu menghentikannya."],
      ajar: ["Ajarkan satu hal ke adikmu: gim yang minta uang untuk tebak-tebakan itu judi.", "Jadi pendidik atau dai yang membimbing keluarga keluar dari judi tanpa mempermalukannya."],
      alam: ["Ajak dia mancing atau berkebun di jam dia biasanya main.", "Bangun tempat pemulihan di desa yang harinya penuh kerja nyata."],
      kumpul: ["Isi satu malam yang biasanya kosong: futsal, masak, atau ngaji bareng.", "Jalankan kelompok warga yang saling jaga supaya nggak kembali main."],
    },
  },
  pinjol: {
    label: "Anak muda yang terlilit pinjaman online", pendek: "anak muda yang terlilit pinjaman online",
    rasa: ["Butuhnya cuma sejuta, buat bayar kontrakan.", "Sekarang HP-mu bunyi terus. Teman-temanmu ikut ditelepon.", "Gajian tanggal satu. Tanggal dua sudah habis."],
    kenal: "Ada kakak atau temanmu yang tiba-tiba nggak mau angkat telepon?",
    sdg: { no: 1, nama: "Tanpa kemiskinan" }, sub: ["k5b"], peduli: ["gharimin"], tag: ["sdg8"], berat: "usaha",
    ide: {
      ngobrol: ["Tanya kabarnya tanpa menyinggung utang. Kalau dia cerita, dengarkan dulu sampai habis.", "Jadi pendamping yang membantu keluarga keluar dari utang."],
      gambar: ["Bikin satu gambar: pinjam sejuta, yang dibayar jadi berapa.", "Bikin media yang membuat anak muda paham uang tanpa merasa dihakimi."],
      ngoprek: ["Bantu dia cek pinjamannya terdaftar atau nggak. Tanya ke OJK, telepon 157.", "Bikin aplikasi yang memperingatkan sebelum orang menekan tombol pinjam."],
      jualan: ["Bantu dia jual barang yang nggak dipakai minggu ini.", "Bangun usaha pinjaman tanpa riba yang cepat dan tetap manusiawi."],
      hitung: ["Bantu dia tulis semua utangnya di satu kertas: ke siapa, berapa, kapan.", "Jadi perencana keuangan syariah yang harganya terjangkau orang kecil."],
      ajar: ["Ajari satu teman membaca bunga dan denda sebelum menekan setuju.", "Jadi guru yang memasukkan pelajaran uang ke sekolah-sekolah."],
      alam: ["Masak bareng dia seminggu ini, biar uang makannya bisa disimpan.", "Bangun lumbung kampung supaya orang nggak perlu pinjam buat makan."],
      kumpul: ["Mulai kas kecil bareng empat teman, buat yang tiba-tiba butuh.", "Jalankan dana darurat warga yang bisa dipakai tanpa bunga."],
    },
  },
  jalanan: {
    label: "Orang yang hidup di jalan", pendek: "orang yang hidup di jalan",
    rasa: ["Jam tiga pagi. Kamu tidur di gerobak, anakmu di sebelahmu.", "Orang lewat sambil menutup hidung. Kamu pura-pura tidur.", "Tadi siang kamu menyelamatkan dua karung plastik dari selokan. Nggak ada yang melihat itu."],
    kenal: "Siapa yang tiap hari kamu lewati di trotoar, tapi namanya nggak pernah kamu tahu?",
    sdg: { no: 11, nama: "Kota yang layak untuk semua" }, sub: ["k3a"], peduli: ["miskin"], tag: ["sdg8"], berat: "lelah",
    ide: {
      ngobrol: ["Bareng orang dewasa, sapa dia di tempat ramai. Tanya namanya, lalu besok sapa pakai nama itu.", "Jadi pekerja sosial yang menemani orang dari jalan sampai punya kunci rumah sendiri."],
      gambar: ["Tulis ceritanya kalau dia mengizinkan. Tanpa foto wajah, tanpa nama asli.", "Bikin film yang membuat satu kota berhenti memalingkan muka."],
      ngoprek: ["Betulkan roda atau rem satu gerobak yang rusak.", "Rancang gerobak yang ringan, terang waktu malam, dan aman buat tidur."],
      jualan: ["Kumpulkan botol dan kardus bersih dari rumahmu, kasih langsung ke satu pemulung.", "Bangun usaha daur ulang yang menggaji pemulung dan mengurus BPJS-nya."],
      hitung: ["Hitung berapa kilo sampah yang diangkut satu pemulung sehari. Tunjukkan angkanya ke Pak RT.", "Jadi ahli kebijakan kota yang membuktikan rumah lebih murah daripada razia berulang."],
      ajar: ["Bantu seorang relawan mengajar anak-anak jalanan membaca, sekali saja dulu.", "Bangun sekolah yang jamnya mengikuti anak yang bekerja di jalan."],
      alam: ["Masak lebih satu porsi hari Jumat. Antar bareng orang tuamu.", "Buka kebun kota yang hasil dan kerjanya untuk orang yang belum punya rumah."],
      kumpul: ["Ajak empat teman patungan satu paket mandi: sabun, handuk, sandal. Titipkan lewat relawan.", "Jalankan rumah singgah yang membantu orang sampai punya tempat tinggal tetap."],
    },
  },
  korban: {
    label: "Orang yang dipukul di rumahnya sendiri", pendek: "orang yang dipukul di rumahnya sendiri",
    rasa: ["Kamu hafal bunyi motornya. Dari situ kamu tahu malam ini bakal seperti apa.", "Tetangga pasti dengar. Paginya mereka tanya, “Kepeleset, Bu?”", "Kamu jawab iya. Kamu capek menjelaskan kenapa belum pergi."],
    kenal: "Pernah dengar suara dari rumah sebelah, lalu semua orang pura-pura nggak dengar?",
    sdg: { no: 16, nama: "Damai dan adil" }, sub: ["k1b"], peduli: ["ppks_korban"], tag: ["sdg3"], berat: "sedih",
    ide: {
      ngobrol: ["Kalau dia cerita, jawab dengan tiga kata ini: “Aku percaya kamu.” Jangan suruh dia pulang atau pergi.", "Jadi psikolog yang memulihkan korban kekerasan."],
      gambar: ["Bikin poster kecil nomor 129, tempel di toilet perempuan sekolah atau masjid.", "Bikin film yang membuat tetangga berani mengetuk pintu."],
      ngoprek: ["Simpan nomor 129 di HP ibumu, kakakmu, dan temanmu dengan nama yang nggak mencolok.", "Bikin alat minta tolong yang bisa dipakai diam-diam."],
      jualan: ["Titipkan pesanan kue atau jahitan ke satu ibu yang sedang belajar mandiri.", "Bangun usaha yang pegawainya perempuan yang sedang memulai lagi."],
      hitung: ["Cari tahu: kalau kejadiannya di desamu malam ini, kantor UPTD PPA terdekat berapa kilometer?", "Jadi ahli hukum yang mendampingi korban sampai putusan."],
      ajar: ["Ajari adikmu satu hal: badanmu punyamu, dan rahasia yang bikin takut harus diceritakan.", "Jadi dai yang bicara soal memuliakan istri dan anak dari mimbar."],
      alam: ["Antar makanan ke rumahnya. Dia jadi tahu ada yang memperhatikan.", "Bangun rumah aman yang punya kebun, tempat anak-anaknya bisa main lagi."],
      kumpul: ["Bareng ibumu, tanya ke PKK: kalau ada yang dipukul, di sini siapa yang dihubungi?", "Jalankan kelompok bapak-bapak yang saling menjaga tangannya."],
    },
  },
  pulang: {
    label: "Orang yang baru keluar dari penjara", pendek: "orang yang baru keluar dari penjara",
    rasa: ["Empat tahun kamu menghitung hari ini. Kamu bebas.", "Di warung, obrolan berhenti waktu kamu masuk.", "Teman lamamu yang pertama menelepon. Katanya, ada kerjaan. Kamu tahu kerjaan apa."],
    kenal: "Ada orang di lingkunganmu yang masa lalunya selalu disebut lebih dulu daripada namanya?",
    sdg: { no: 10, nama: "Berkurangnya kesenjangan" }, sub: ["k5d"], peduli: [], tag: ["sdg8", "sdg4"], berat: "usaha",
    ide: {
      ngobrol: ["Bareng ayahmu, ajak dia ikut kerja bakti. Panggil namanya di depan orang.", "Jadi pembimbing kemasyarakatan yang menemani orang sejak hari pertama bebas."],
      gambar: ["Bantu bikinkan daftar riwayat hidup yang jujur dan rapi.", "Bikin seri cerita tentang orang yang berhasil memulai lagi."],
      ngoprek: ["Ajak dia ikut satu pekerjaan servis bareng orang dewasa yang kamu percaya.", "Bangun bengkel yang sengaja menerima mantan narapidana."],
      jualan: ["Beli buatannya sekali, dan bilang jujur apa yang bagus.", "Bikin merek untuk barang buatan warga binaan, dengan upah yang layak."],
      hitung: ["Cari tahu surat apa saja yang harus dia urus lagi: KTP, KK, BPJS. Tulis urutannya.", "Jadi peneliti yang mencari tahu apa yang membuat orang nggak kembali ke penjara."],
      ajar: ["Tanya apa yang ingin dia sampaikan ke anak seumurmu. Dengarkan sampai habis.", "Mengajar di lapas, supaya orang keluar membawa ijazah."],
      alam: ["Ajak dia menggarap satu petak bareng warga. Kerja bareng lebih gampang daripada ngobrol.", "Bangun kebun atau tambak yang memberi kerja di bulan pertama bebas."],
      kumpul: ["Usulkan ke pengurus masjid: ada yang menjemput waktu dia bebas.", "Jalankan jaringan orang yang siap menjemput, memberi kerja, dan menemani setahun pertama."],
    },
  },
  bencana: {
    label: "Kampung yang belum siap kalau ada bencana", pendek: "kampung yang belum siap kalau ada bencana",
    rasa: ["Hujannya sudah tiga hari. Air mulai masuk teras.", "Kamu nggak tahu harus lari ke mana. Nenek nggak bisa jalan jauh.", "Semua orang teriak, dan nggak ada yang memimpin."],
    kenal: "Kalau malam ini banjir atau gempa, siapa di rumahmu yang paling susah lari?",
    sdg: { no: 13, nama: "Menghadapi perubahan iklim" }, sub: ["k4c", "k4a"], peduli: ["miskin"], tag: ["sdg6"], berat: "rusak",
    ide: {
      ngobrol: ["Tanya orang paling tua di kampungmu: dulu pernah ada bencana apa?", "Jadi petugas yang menyiapkan warga sebelum bencana datang."],
      gambar: ["Gambar jalur lari dari rumahmu ke tempat aman, tempel di pintu.", "Bikin tanda dan peta evakuasi yang dipahami anak kecil."],
      ngoprek: ["Pasang satu aplikasi peringatan gempa dan cuaca di HP orang rumah.", "Bikin alat peringatan banjir dari sensor murah."],
      jualan: ["Kumpulkan dan jual barang bekas dari sungai. Uangnya buat kotak P3K.", "Bangun usaha daur ulang yang bikin sampah nggak sampai ke sungai."],
      hitung: ["Catat tinggi air sungai atau selokan tiap hujan selama seminggu.", "Jadi ahli iklim yang bisa bilang kampung mana yang kena duluan."],
      ajar: ["Ajari adikmu apa yang harus dilakukan kalau gempa.", "Jadi pelatih siaga bencana di sekolah-sekolah."],
      alam: ["Tanam satu pohon di tepi sungai atau lereng, lalu rawat.", "Jadi ahli hutan dan pesisir yang menahan banjir pakai tanaman."],
      kumpul: ["Ajak satu RT latihan lari ke tempat aman, sekali saja.", "Jalankan kampung siaga yang alat, jalur, dan orangnya jelas."],
    },
  },
};
export const URUTAN: IdWajah[] = ["uang", "judol", "lansia", "berhenti", "jalanan", "pinjol", "gizi", "korban", "air", "bencana", "kerja", "pulang", "nikah", "difabel"];
/** 26 kelompok yang dicatat negara (PPKS, Kemensos), dikumpulkan menurut orang yang mewakilinya di kampung. Yang belum ada orangnya diceritakan siswa sendiri. */
export const PPKS: Array<{ id: string; nama: string; w: IdWajah[]; isi: string[] }> = [
  { id: "anak", nama: "Anak yang belum terjaga", w: ["gizi", "kerja", "berhenti", "nikah"], isi: ["Anak Balita Terlantar", "Anak Terlantar", "Anak yang Memerlukan Perlindungan Khusus", "Anak yang Berhadapan dengan Hukum"] },
  { id: "jalan", nama: "Yang hidup di jalan", w: ["jalanan", "kerja"], isi: ["Gelandangan", "Pemulung", "Pengemis", "Anak Jalanan"] },
  { id: "lansia", nama: "Lansia tanpa keluarga", w: ["lansia"], isi: ["Lanjut Usia Terlantar"] },
  { id: "difabel", nama: "Penyandang disabilitas", w: ["difabel"], isi: ["Penyandang Disabilitas", "Anak dengan Kedisabilitasan"] },
  { id: "korban", nama: "Korban kekerasan", w: ["korban"], isi: ["Korban Tindak Kekerasan", "Anak yang Menjadi Korban Tindak Kekerasan atau Diperlakukan Salah", "Korban Trafficking", "Pekerja Migran Bermasalah Sosial"] },
  { id: "miskin", nama: "Miskin dan tanpa pegangan", w: ["uang", "judol", "nikah"], isi: ["Fakir Miskin", "Perempuan Rawan Sosial Ekonomi", "Keluarga Bermasalah Sosial Psikologis"] },
  { id: "pulang", nama: "Yang sedang memulai lagi", w: ["pulang"], isi: ["Bekas Warga Binaan Lembaga Pemasyarakatan", "Korban Penyalahgunaan NAPZA"] },
  { id: "bencana", nama: "Korban bencana", w: ["bencana"], isi: ["Korban Bencana Alam", "Korban Bencana Sosial"] },
  { id: "sepi", nama: "Yang paling jarang disebut", w: [], isi: ["Kelompok Minoritas", "Komunitas Adat Terpencil", "Orang dengan HIV/AIDS (ODHA)", "Tuna Susila"] },
];


export const TEKS_SERATUS = {
  judul: "Seratus cahaya", ajak: "Kalau daerahmu cuma berisi 100 orang",
  kembali: "Kembali", lanjut: "Lanjut", lewati: "Langsung pilih orangnya",
  // memilih tempat
  tempat: "Kamu tinggal di mana?", tempatIsi: "Kita lihat orang-orang di sekitarmu, malam ini.",
  kab: "Kabupaten atau kota", kabContoh: "Ketik, misalnya: Karawang", desa: "Desa atau kelurahan", desaContoh: "Ketik nama desamu", desaLewat: "Pakai satu kabupaten saja", kabLewat: "Pakai se-Indonesia saja",
  takAda: "Belum ketemu. Coba ketik nama yang lebih pendek.", gagal: "Datanya belum bisa dibuka. Cek sinyalmu, atau pakai angka se-Indonesia dulu.",
  // layar
  buka: (n: string, p: string) => ({ besar: n, isi: `Ada ${p} orang di sini. Bayangkan mereka jadi 100 cahaya saja.` }),
  balita: (a: string) => ({ besar: `${a} masih balita.`, isi: "Mereka belum bisa minta tolong sendiri." }),
  lansia: (a: string) => ({ besar: `${a} sudah 60 tahun ke atas.`, isi: "Dulu mereka yang menjaga orang tuamu." }),
  kuliah: (a: string) => ({ besar: `${a} pernah lulus kuliah.`, isi: "Kalau kamu kuliah nanti, kamu salah satu dari sedikit yang bisa membawa ilmunya pulang." }),
  miskin: (a: string, d: string) => ({ besar: `${a} uangnya nggak cukup buat kebutuhan dasar.`, isi: `Ini hitungan resmi untuk ${d}. Yang hidupnya pas-pasan belum ikut dihitung.` }),
  wc: (a: string, d: string) => ({ besar: `Kalau tiap cahaya itu rumah, ${a} belum punya WC yang layak.`, isi: `Angka untuk ${d}.` }),
  muda: (a: string, d: string) => ({ besar: `Kalau semuanya anak muda, ${a} nggak sekolah, nggak kerja, dan nggak ikut pelatihan.`, isi: `Umur 15 sampai 24 tahun di ${d}. Banyak yang belum dapat kesempatan.` }),
  kamu: { besar: "Yang ini kamu.", isi: "Kamu juga bagian dari mereka. Bedanya, malam ini kamu yang sedang melihat." },
  labelKamu: "kamu",
  sedikit: "Belum sampai 1",
  // memilih orang
  pilih: "Siapa yang paling mengusik hatimu?", pilihIsi: "Pilih satu dulu. Nanti boleh ganti.",
  lain: "Ada orang lain yang aku lihat sendiri", lainTulis: "Siapa? Ceritakan pakai kata-katamu", lainIsi: "Banyak yang nggak masuk angka. Kalau kamu melihatnya, itu cukup.",
  lebih: "Lihat 26 kelompok yang dicatat negara",
  // merasakan
  rasa: "Coba jadi dia sebentar.", rasaLanjut: "Aku siap lanjut",
  kenalIsi: "Ingat satu orang. Nggak perlu ditulis.",
  // menyambungkan
  suka: "Sekarang tentang kamu. Kamu suka apa?", sukaIsi: "Hal yang kamu suka bisa sampai ke dia. Coba ketuk satu-satu.",
  kecil: "Minggu ini", besar: "Kalau kamu tekuni",
  latih: "Yang ikut terlatih", peta: "Lihat di peta keterampilan",
  dunia: (no: number, nama: string) => `Kamu nggak sendirian. Ini tujuan nomor ${no} dari 17 yang disepakati semua negara: ${nama[0].toLowerCase()}${nama.slice(1)}.`,
  ambil: "Ini ideku",
  lainIde: { kecil: "Temui dia minggu ini. Tanya satu hal: “Yang paling bikin susah apa?” Dengarkan sampai selesai.", besar: "Dari jawabannya, kita rancang bareng apa yang bisa kamu bangun." },
  // hasil
  hasil: "Sekarang tinggal kamu mulai.",
  tulisan: (w: string, d: string, s: string) => `Aku mau bantu ${w}${d ? ` di ${d}` : ""}${s ? `, lewat hal yang aku suka: ${s[0].toLowerCase()}${s.slice(1)}` : ""}.`,
  mulai: "Mulai dari satu orang", rancang: "Rancang jalannya sampai jadi", kisah: "Lihat kisahku", ulang: "Pilih orang lain",
  tersimpan: "Sudah masuk ke kisahmu.",
  bibit: (w: string, d: string, angka: string, k: string, b: string) => `Yang mengusik aku: ${w}${d ? ` di ${d}` : ""}.${angka ? ` ${angka}` : ""} Ideku: ${k}${b ? ` Kalau ditekuni: ${b}` : ""}`,
  sumberJudul: "Angkanya dari mana?",
  sumber: [
    { t: "Jumlah penduduk, umur, dan pendidikan desa: Ditjen Dukcapil Kemendagri, semester 2 tahun 2024.", u: "https://gis.dukcapil.kemendagri.go.id/peta/" },
    { t: "Umur penduduk kabupaten dan kota: BPS, SUPAS 2025.", u: "https://www.bps.go.id/id/statistics-table/2/Mjc5MCMy/jumlah-penduduk-menurut-kabupaten-kota-dan-kelompok-umur.html" },
    { t: "Kemiskinan: BPS, Susenas Maret 2026, sebagian daerah masih 2025.", u: "https://www.bps.go.id/id/pressrelease/2026/08/05/167857/persentase-penduduk-miskin-maret-2026-turun-menjadi-8-07-persen-.html" },
    { t: "Air minum dan sanitasi layak, anak muda di luar sekolah dan kerja, anak yang bekerja, menikah sebelum 18 tahun: BPS, 2025.", u: "https://www.bps.go.id/id" },
    { t: "Balita pendek (stunting): Kementerian Kesehatan, Survei Status Gizi Indonesia 2024.", u: "https://www.badankebijakan.kemkes.go.id" },
    { t: "Desa dengan peringatan dini bencana: BPS, Pendataan Potensi Desa 2025.", u: "https://www.bps.go.id/id" },
    { t: "Orang yang menggelandang: Dinas Sosial Kota Bandung, 2024 dan 2025.", u: "https://www.radarbandung.id/2026/01/18/pemkot-bandung-intensifkan-penertiban-tunawisma/" },
    { t: "Kekerasan terhadap perempuan: KemenPPPA, Survei Pengalaman Hidup Perempuan Nasional 2024.", u: "https://indonesia.unfpa.org/sites/default/files/pub-pdf/2024-10/SPHPN%202024_KemenPPPA_UNFPA%20Indonesia.pdf" },
    { t: "Penghuni lapas dan rutan: Ditjen Pemasyarakatan, Juni 2026.", u: "https://kumparan.com/kumparannews/dirjen-pas-ungkap-lapas-rutan-overcrowding-kapasitas-146-ribu-diisi-272-ribu-27YYHopx2Zd" },
    { t: "Disabilitas: BPS, SUPAS 2025, umur 5 tahun ke atas, kesulitan yang berat.", u: "https://www.bps.go.id/id" },
  ],
  catatan: "Tiap angka dihitung sendiri-sendiri, jadi satu orang bisa masuk lebih dari satu kelompok. Angka survei dibulatkan dan bisa meleset sedikit.",
  // di halaman lain
  bab: "Yang mengusik hatiku", dariPeta: "Skill ini sampai ke siapa?", dariPetaIsi: "Tiga contoh. Ketuk untuk melihat orangnya.",
};
