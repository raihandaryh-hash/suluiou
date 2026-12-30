// Berkas: satu orang di kampung, dibaca sampai dalam. Untuk pembaca, peneliti, Guru BK yang menyiapkan kelas, dan siswa yang penasaran.
// Akar (Raihan 29 Des 2026 22.44): «people who are like really a reader, like researchers … in the old Sulu it was all about data … We have to enhance what's already there».
// Bentuk ditiru dari profil masalah 80,000 Hours (seberapa besar, apa yang mempan, apa yang bisa dikerjakan), lalu diturunkan ke daerah pembaca dan ke satu orang.
// Tiap temuan membawa kekuatan buktinya dan batasnya. Hasil yang mengecewakan ikut ditulis. Sumber dibaca 29 Des 2026 dari abstrak atau ringkasan resmi.
import type { IdWajah } from "@/data/seratusContent";
export type Kuat = "kuat" | "cukup" | "lemah";
export const KUAT: Record<Kuat, { label: string; isi: string }> = {
  kuat: { label: "Bukti kuat", isi: "Diuji secara acak di beberapa tempat atau dalam skala besar, dan hasilnya searah." },
  cukup: { label: "Bukti cukup", isi: "Ada uji yang baik, tetapi hasilnya terbatas pada tempat, kelompok, atau waktu tertentu." },
  lemah: { label: "Bukti masih lemah", isi: "Hasilnya menjanjikan, tetapi penelitiannya sedikit atau mutunya rendah." },
};
export interface Bukti { k: Kuat; apa: string; temuan: string; batas: string; s: string; u: string }
export interface Berkas { tanya: string; sebab: Array<[string, string]>; bukti: Bukti[]; belum: string; kelas: string[]; istilah: string[]; angka: string[] }
const PKH = { s: "Cahyadi dkk. (2020), American Economic Journal: Economic Policy 12(4)", u: "https://www.nber.org/papers/w24670" };
export const BERKAS: Record<IdWajah, Berkas> = {
  uang: {
    tanya: "Kenapa orang yang kerja keras tetap miskin?",
    sebab: [["Penghasilannya naik turun", "Dagangan sepi atau panen gagal langsung terasa di dapur, karena tidak ada simpanan yang menahan."], ["Satu kejadian bisa menjatuhkan", "Sakit, bencana, atau PHK memaksa orang menjual alat kerjanya sendiri."], ["Masalahnya datang bersamaan", "Modal, kesehatan, sekolah anak, dan kepercayaan diri saling menarik. Menolong satu saja sering tidak cukup."]],
    bukti: [{ k: "kuat", apa: "Aset, pelatihan, uang makan sementara, dan pendamping, diberikan bersamaan", temuan: "Diuji acak di enam negara dengan lebih dari 10.000 peserta. Belanja keluarga termiskin naik, dan setahun sesudah program selesai kenaikannya bertahan.", batas: "Honduras satu-satunya yang tidak menunjukkan kenaikan itu. Uji serupa di India selatan juga tidak menemukan hasil. Indonesia tidak termasuk tempat ujinya.", s: "Banerjee dkk. (2015), Science 348", u: "https://economics.mit.edu/sites/default/files/2022-08/science.1260799.pdf" },
      { k: "cukup", apa: "Bantuan tunai bersyarat (PKH) di Indonesia", temuan: "Enam tahun sesudah dimulai, lebih sedikit anak penerimanya yang pendek, dan lebih banyak yang sekolah.", batas: "Keadaan ekonomi keluarganya tidak ikut berubah besar.", ...PKH }],
    belum: "Pendamping seperti apa yang cocok untuk kampung kota, tempat orang sering pindah kontrakan?", kelas: ["Apa bedanya miskin karena malas dan miskin karena tidak punya cadangan?", "Kalau kamu cuma boleh menolong satu hal lebih dulu, apa? Kenapa itu?"], istilah: ["k-shaped", "salary-inflation-disconnect"], angka: ["uang"],
  },
  judol: {
    tanya: "Kenapa orang terus main padahal selalu rugi?",
    sebab: [["Hampir menang terasa seperti menang", "Permainannya dirancang supaya orang merasa tinggal sedikit lagi."], ["Ada di saku, dua puluh empat jam", "Tidak perlu pergi ke mana-mana, dan tidak ada yang melihat."], ["Malu membuat orang sendirian", "Makin dimarahi, makin disembunyikan. Utangnya baru ketahuan saat sudah besar."]],
    bukti: [{ k: "cukup", apa: "Terapi perilaku kognitif dengan tenaga terlatih", temuan: "Gabungan 29 penelitian menunjukkan gejala dan kebiasaan berjudi berkurang sesudah terapi.", batas: "Pada pengukuran lanjutan pengaruhnya tidak lagi jelas. Karena itu orang yang sudah berhenti tetap perlu ditemani.", s: "Pfund dkk. (2023), Addiction 118(9)", u: "https://pubmed.ncbi.nlm.nih.gov/37381589/" },
      { k: "lemah", apa: "Pelajaran bahaya judi di sekolah", temuan: "Pengetahuan siswa bisa bertambah.", batas: "Pengaruhnya ke kebiasaan berjudi dalam jangka panjang jarang diukur.", s: "Tinjauan cakupan, Journal of Gambling Studies 41 (2025)", u: "https://eprints.bournemouth.ac.uk/41068/1/Mitigating%20Gambling-Related%20Harms%20ion%20CYP.pdf" }],
    belum: "Apa yang mempan untuk keluarga Indonesia, tempat orang lebih dulu datang ke ustaz atau saudara daripada ke psikolog?", kelas: ["Siapa yang untung setiap kali orang bermain?", "Kalau ayah temanmu begini, kalimat pertama apa yang tidak membuatnya makin sembunyi?"], istilah: [], angka: ["judol"],
  },
  pinjol: {
    tanya: "Kenapa utang kecil bisa jadi sebesar itu?",
    sebab: [["Cepatnya mengalahkan pikir panjang", "Uangnya masuk dalam hitungan menit. Bunga dan dendanya baru terasa bulan depan."], ["Tidak ada tempat lain", "Bank minta jaminan, saudara sama-sama susah."], ["Menutup utang dengan utang", "Pinjaman kedua dipakai membayar yang pertama, lalu ketiga."]],
    bukti: [{ k: "kuat", apa: "Pelajaran mengelola uang", temuan: "Gabungan 76 uji acak dengan lebih dari 160.000 orang: pengetahuan dan kebiasaan keuangan membaik.", batas: "Pengetahuan saja tidak menambah penghasilan. Orang yang kekurangan tetap butuh jalan keluar lain.", s: "Kaiser dkk. (2022), Journal of Financial Economics 145(2)", u: "https://www.nber.org/papers/w27057.pdf" }],
    belum: "Berapa orang yang terlilit di tiap kabupaten? Angka itu belum kami temukan.", kelas: ["Baca syarat satu iklan pinjaman bersama-sama. Berapa yang harus dibayar kalau telat sebulan?", "Kalau temanmu butuh sejuta malam ini, pilihan apa saja yang ada selain pinjol?"], istilah: ["maybe-later-generation", "salary-inflation-disconnect"], angka: ["pinjol"],
  },
  gizi: {
    tanya: "Kenapa anak yang makan tiap hari tetap kurang gizi?",
    sebab: [["Kenyang belum tentu cukup", "Nasi mengisi perut. Tubuh kecil butuh telur, ikan, dan sayur untuk tumbuh."], ["Sering sakit", "Air kotor dan diare membuat makanan yang masuk tidak sempat dipakai tubuhnya."], ["Dimulai sebelum lahir", "Gizi ibu saat hamil ikut menentukan tinggi anaknya nanti."]],
    bukti: [{ k: "cukup", apa: "Bantuan tunai bersyarat (PKH), termasuk kunjungan rutin ke Posyandu", temuan: "Diuji acak di 360 kecamatan di Indonesia. Enam tahun kemudian jumlah anak pendek turun banyak.", batas: "Dua tahun pertama pengaruhnya pada tinggi badan belum terlihat. Hasilnya butuh kesabaran.", ...PKH }],
    belum: "Apa yang membuat ibu berhenti datang ke Posyandu di kampung yang sama, sementara tetangganya tetap datang?", kelas: ["Dengan sepuluh ribu rupiah di warung dekat sekolah, lauk apa yang paling bergizi?", "Siapa di rumah yang makan terakhir?"], istilah: [], angka: ["gizi"],
  },
  berhenti: {
    tanya: "Kenapa anak pintar bisa berhenti sekolah?",
    sebab: [["Biayanya lebih dari SPP", "Ongkos, seragam, dan uang jajan. Ada juga penghasilan yang hilang kalau ia tidak bekerja."], ["Pelan-pelan, tidak tiba-tiba", "Mulai dari sering bolos, lalu malu ketinggalan, lalu tidak kembali."], ["Tidak ada yang menanyakan", "Banyak yang berhenti tanpa pernah didatangi siapa pun."]],
    bukti: [{ k: "cukup", apa: "Bantuan tunai bersyarat (PKH)", temuan: "Enam tahun kemudian jumlah anak penerima di bawah 15 tahun yang tidak sekolah berkurang separuh.", batas: "Untuk lulus SMA buktinya baru sebagian.", ...PKH },
      { k: "cukup", apa: "Tanda dini di sekolah, lalu guru yang bergerak", temuan: "Diuji di India, Tajikistan, Kamboja, dan Timor Leste. Kehadiran siswa membaik.", batas: "Naiknya kehadiran belum selalu berarti berkurangnya anak yang berhenti.", s: "Mathematica, evaluasi SDPP di empat negara", u: "https://www.mathematica.org/publications/do-early-warning-systems-and-student-engagement-activities-reduce-dropout-findings" }],
    belum: "Siapa yang paling didengar anak yang sudah setahun berhenti: guru, teman, atau orang tuanya?", kelas: ["Ingat teman yang dulu sekelas dan sekarang tidak ada. Kapan terakhir kali ada yang menghubunginya?", "Tanda apa yang terlihat sebulan sebelum seseorang berhenti sekolah?"], istilah: ["great-gloom-neet", "credentials-decoupling", "ai-junior-squeeze"], angka: ["berhenti"],
  },
  lansia: {
    tanya: "Kenapa rumah yang penuh orang tetap terasa sepi?",
    sebab: [["Anaknya merantau", "Kiriman uang datang tiap bulan, orangnya setahun sekali."], ["Tidak lagi dimintai pendapat", "Yang hilang sering kali rasa dibutuhkan."], ["Badan membatasi langkah", "Lutut sakit dan jalan licin membuat dunia mengecil sampai sebatas teras."]],
    bukti: [{ k: "cukup", apa: "Program yang menyambungkan orang dan melatih cara memandang keadaan", temuan: "Gabungan 280 penelitian: rasa sepi berkurang, terutama lewat pendampingan psikologis.", batas: "Belum jelas siapa yang paling terbantu, dan mutu penelitiannya beragam.", s: "American Psychologist 81(1), 2026", u: "https://pubmed.ncbi.nlm.nih.gov/41129341/" },
      { k: "lemah", apa: "Kunjungan ramah oleh relawan", temuan: "Banyak dilakukan dan terasa baik.", batas: "Tinjauan bukti menyebut pengaruhnya pada rasa sepi masih sangat tidak pasti. Datanglah karena dia orang, dan dengarkan apa yang ia mau.", s: "SBU, tinjauan bukti kesepian", u: "https://www.sbu.se/en/publications/responses-from-the-sbu-enquiry-service/interventions-to-reduce-involuntary-loneliness/" }],
    belum: "Apakah lansia yang diminta mengajar sesuatu merasa lebih baik daripada yang hanya dikunjungi?", kelas: ["Siapa orang tertua yang kamu kenal? Apa yang ia bisa, dan tidak bisa kamu lakukan?", "Apa bedanya menjenguk dan meminta tolong diajari?"], istilah: ["bonus-demografi"], angka: ["lansia"],
  },
  air: {
    tanya: "Kenapa membangun WC tidak sesederhana memberi kloset?",
    sebab: [["Mahal untuk yang paling miskin", "Septik tank bisa lebih mahal dari penghasilan sebulan."], ["Kebiasaan satu kampung", "Kalau semua orang ke sungai, tidak ada yang merasa itu masalah."], ["Airnya jauh", "WC tanpa air akhirnya jadi gudang."]],
    bukti: [{ k: "cukup", apa: "Warga satu desa sepakat berhenti buang air sembarangan", temuan: "Diuji acak di pedesaan Jawa Timur. Pembangunan WC bertambah dan cacingan pada anak berkurang.", batas: "Yang berubah terutama keluarga yang mampu. Keluarga termiskin tidak ikut membangun karena biaya, dan di desa yang warganya kurang akrab hasilnya bisa berbalik.", s: "Cameron, Olivia, dan Shah (2019), Journal of Development Economics", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6472610" }],
    belum: "Cara bayar seperti apa yang membuat keluarga termiskin bisa ikut membangun?", kelas: ["Ke mana perginya air dari kamar mandi sekolahmu?", "Kalau satu keluarga tidak mampu, apa yang bisa dilakukan sembilan keluarga lain?"], istilah: [], angka: ["air", "wc"],
  },
  bencana: {
    tanya: "Kenapa peringatan datang, tapi orang tetap di rumah?",
    sebab: [["Pesannya tidak sampai", "Yang paling rentan sering tidak punya HP atau tidak bisa membaca petanya."], ["Tidak tahu harus ke mana", "Peringatan tanpa jalur dan tempat aman hanya membuat panik."], ["Pernah salah alarm", "Sekali tidak terjadi apa-apa, berikutnya orang ragu."]],
    bukti: [{ k: "cukup", apa: "Peringatan dini yang sampai ke warga", temuan: "Negara yang sistem peringatannya lengkap punya angka kematian bencana hampir enam kali lebih rendah.", batas: "Ini perbandingan antarnegara. Negara yang sistemnya lengkap biasanya juga lebih kaya.", s: "World Meteorological Organization (2025)", u: "https://wmo.int/sites/default/files/2025-10/FINAL%20VERSION%20-%20EW4All%20Brochure.pdf" }],
    belum: "Siapa yang dipercaya warga di kampungmu kalau ia bilang, “Ayo naik sekarang”?", kelas: ["Kalau air naik malam ini, siapa di RT-mu yang harus dijemput?", "Berapa menit dari kelas ini ke tempat aman?"], istilah: ["green-economy"], angka: ["bencana"],
  },
  kerja: {
    tanya: "Kenapa orang tua yang sayang membiarkan anaknya bekerja?",
    sebab: [["Uang hari ini lebih mendesak", "Sekolah menjanjikan sepuluh tahun lagi, beras habis sore ini."], ["Orang tuanya sakit atau tidak ada kerja", "Anak menjadi cadangan terakhir."], ["Dianggap belajar mandiri", "Membantu orang tua itu baik. Batasnya terlewat saat sekolah dan badannya jadi korban."]],
    bukti: [{ k: "cukup", apa: "Bantuan tunai untuk keluarga", temuan: "Tinjauan banyak negara: anak yang bekerja dan jam kerjanya berkurang.", batas: "Penelitian 2026 di Indonesia menemukan rancangan dan gabungan bantuannya lebih menentukan daripada uangnya saja.", s: "de Hoop dan Rosati (2014), World Bank Research Observer 29(2)", u: "http://hdl.handle.net/10986/24189" }],
    belum: "Jam sekolah seperti apa yang cocok untuk anak yang belum bisa berhenti bekerja?", kelas: ["Kapan membantu orang tua berubah jadi masalah?", "Kalau kamu pemilik warung yang mempekerjakan anak itu, apa yang bisa kamu ubah?"], istilah: ["gig-proletariat"], angka: ["kerja"],
  },
  nikah: {
    tanya: "Kenapa menikah muda terasa seperti jalan keluar?",
    sebab: [["Satu beban berkurang", "Di keluarga yang kekurangan, menikahkan anak kadang dilihat sebagai pertolongan."], ["Sekolahnya sudah berhenti", "Sesudah tidak sekolah, tidak ada alasan lain untuk menunggu."], ["Takut omongan orang", "Kedekatan dua remaja sering diselesaikan dengan pernikahan."]],
    bukti: [{ k: "kuat", apa: "Bantuan supaya anak perempuan tetap sekolah", temuan: "Delapan dari sepuluh penelitian bermutu menunjukkan pernikahan anak berkurang.", batas: "Uang tanpa kaitan ke sekolah tidak menunjukkan pengaruh di tiga penelitian.", s: "Malhotra dan Elnakib (2021), Journal of Adolescent Health 68", u: "https://global.comminit.com/node/19576753" }],
    belum: "Apa yang terjadi pada mereka yang sudah telanjur menikah dan ingin kembali sekolah?", kelas: ["Apa saja yang perlu siap sebelum seseorang menikah?", "Kalau temanmu sudah menikah, apa yang tetap bisa kalian lakukan bersama?"], istilah: [], angka: ["nikah"],
  },
  jalanan: {
    tanya: "Kenapa orang tetap di jalan padahal sering dirazia?",
    sebab: [["Razia memindahkan orangnya", "Alasan ia ada di jalan masih sama ketika dilepas: tidak ada tempat tinggal dan tidak ada penghasilan lain."], ["Tidak punya alamat", "Tanpa alamat, KTP, bantuan, sekolah anak, dan pekerjaan jadi sulit diurus."], ["Hidupnya memang dari jalan", "Memulung menghasilkan uang hari itu juga. Meninggalkannya berarti tidak makan hari itu."]],
    bukti: [{ k: "cukup", apa: "Diberi rumah lebih dulu, tanpa syarat, lalu didampingi (Housing First)", temuan: "Gabungan uji acak menunjukkan orangnya lebih lama menetap di rumah, dan lebih jarang masuk IGD atau dirawat.", batas: "Hanya empat penelitian, semuanya di negara kaya dan berisiko bias. Pengaruhnya ke kesehatan jangka panjang belum jelas.", s: "Baxter dkk. (2019), Journal of Epidemiology and Community Health 73", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6581117/" },
      { k: "lemah", apa: "Program khusus untuk anak jalanan", temuan: "Tiga belas penelitian dibandingkan. Anak yang mendapat terapi dan yang mendapat layanan biasa sama-sama membaik.", batas: "Tidak satu pun dari negara berpenghasilan rendah atau menengah, padahal di sana anak turun ke jalan terutama untuk mencari uang.", s: "Coren dkk. (2016), Cochrane", u: "https://www.cochrane.org/evidence/CD009823_interventions-reducing-risks-and-promoting-inclusion-street-children-and-young-people" }],
    belum: "Bentuk rumah lebih dulu seperti apa yang sanggup dibiayai satu RW di Indonesia?", kelas: ["Apa yang berubah, dan apa yang tetap sama, sesudah seseorang dirazia lalu dilepas?", "Siapa yang rugi kalau semua pemulung di kotamu berhenti bekerja seminggu?"], istilah: [], angka: ["uang"],
  },
  korban: {
    tanya: "Kenapa dia tidak pergi saja?",
    sebab: [["Pergi bisa lebih berbahaya", "Pelaku sering makin keras saat merasa kehilangan kendali. Karena itu kepergian perlu direncanakan bersama pendamping."], ["Uang, anak, dan tempat tinggal", "Banyak korban tidak punya penghasilan sendiri dan takut kehilangan anaknya."], ["Lingkungan menyuruh sabar", "Kalimat “itu urusan rumah tangga” membuat korban berhenti bercerita."]],
    bukti: [{ k: "cukup", apa: "Satu kampung bergerak bersama mengubah cara pandang tentang kekerasan (SASA!, Uganda)", temuan: "Sesudah hampir tiga tahun, kekerasan fisik oleh pasangan 52 persen lebih rendah daripada di kampung pembanding.", batas: "Hanya delapan kampung di satu kota, jadi angka pastinya bisa jauh lebih kecil atau lebih besar. Indonesia belum mengujinya.", s: "Abramsky dkk. (2014), BMC Medicine 12:122", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4243194" }],
    belum: "Bagaimana masjid, PKK, dan RT di Indonesia bisa menjalankan hal serupa, dan apakah hasilnya sama?", kelas: ["Ganti pertanyaan “kenapa dia tidak pergi?” dengan pertanyaan untuk pelakunya. Bunyinya jadi apa?", "Kalau kamu mendengar suara itu malam ini, siapa yang kamu hubungi lebih dulu?"], istilah: [], angka: [],
  },
  pulang: {
    tanya: "Kenapa orang yang sudah dihukum bisa masuk lagi?",
    sebab: [["Yang menunggu di luar masih sama", "Teman lama lebih dulu menelepon daripada pemberi kerja."], ["Dicurigai di mana-mana", "Surat, kerja, dan kontrakan semuanya bertanya tentang masa lalunya."], ["Penjaranya terlalu penuh", "Tempat yang sesak menyulitkan pembinaan dan pelatihan."]],
    bukti: [{ k: "lemah", apa: "Terapi psikologis di dalam penjara", temuan: "Gabungan 29 uji acak dengan 9.443 orang menunjukkan sedikit penurunan orang yang mengulang.", batas: "Penurunan itu hilang bila hanya penelitian besar yang dihitung.", s: "Beaudry dkk. (2021), The Lancet Psychiatry 8(9)", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8376657" },
      { k: "lemah", apa: "Hidup dan berlatih bersama dalam satu komunitas pemulihan", temuan: "Orang yang menjalaninya lebih jarang mengulang.", batas: "Baru dua penelitian yang memenuhi syarat.", s: "Beaudry dkk. (2021), The Lancet Psychiatry 8(9)", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8376657" }],
    belum: "Apa yang terjadi kalau satu masjid sungguh menemani satu orang selama setahun sesudah bebas?", kelas: ["Hukumannya sudah selesai. Apa lagi yang masih ia jalani di luar?", "Kalau kamu punya toko, apa yang membuatmu berani menerimanya?"], istilah: [], angka: ["berhenti"],
  },
  difabel: {
    tanya: "Yang tidak mampu itu orangnya, atau tempatnya?",
    sebab: [["Pintunya yang sempit", "Tangga, tulisan kecil, dan rapat tanpa juru bahasa isyarat menutup jalan lebih dulu."], ["Ditentukan orang lain", "Keluarga dan sekolah sering memutuskan apa yang ia tidak bisa sebelum ia mencoba."], ["Pemberi kerja belum kenal", "Banyak yang menolak karena belum pernah bekerja bersamanya."]],
    bukti: [{ k: "lemah", apa: "Pelatihan kerja, akses modal, dan pendampingan", temuan: "Tinjauan di negara berpenghasilan rendah dan menengah menemukan kehidupan ekonominya membaik lewat berbagai cara.", batas: "Penelitinya sendiri menulis bahwa keyakinan pada temuan itu rendah karena mutu penelitiannya.", s: "Hunt dkk. (2022), Campbell Systematic Reviews 18(3)", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9246293" }],
    belum: "Ini wilayah yang kekurangan peneliti. Pertanyaan terbaiknya mungkin datang dari penyandang disabilitas sendiri.", kelas: ["Coba masuk ke tiga ruangan di sekolahmu tanpa memakai tangga. Mana yang gagal?", "Siapa yang seharusnya ditanya lebih dulu sebelum membangun jalur kursi roda?"], istilah: ["human-centric-premium"], angka: [],
  },
};
export const BACA = {
  judul: "Rumah baca", isi: "Semua angka, penelitian, dan istilah yang dikumpulkan Sulu, bersama orang yang diceritakannya. Untuk siapa pun yang mau tahu lebih dalam.",
  cari: "Cari di sini", cariContoh: "Misalnya: stunting, gaji, AI, Garut", hasil: (n: number) => `${n} ketemu`, kosong: "Belum ada yang cocok. Coba kata lain yang lebih pendek.",
  berkas: "Empat belas orang, empat belas berkas", berkasIsi: "Seberapa besar, kenapa terjadi, dan apa yang sudah terbukti mempan.",
  daerah: "Bandingkan daerah", daerahIsi: "514 kabupaten dan kota. Pilih angkanya, cari daerahmu.", daerahCari: "Cari kabupaten atau kota", unduh: "Unduh datanya (CSV)", tengah: "Nilai tengah semua daerah", takAda: "Belum ada angkanya", urut: (n: number, dari: number) => `urutan ${n} dari ${dari}`, lagi: "Tampilkan lebih banyak",
  dunia: "Dunia yang akan kalian masuki", duniaIsi: "Pekerjaan, upah, AI, dan arah zaman. Tiap angka membawa sumbernya.", semua: "Semua",
  lain: "Rak lainnya", rak: [["/tirai", "Di balik tirai", "Judi, pinjaman, geng: bagaimana jebakannya dibuat"], ["/skill-map", "Peta keterampilan", "Skill apa saja, dan bagaimana melatihnya"], ["/glossary", "Kamus", "Delapan belas istilah ekonomi dan kerja"], ["/compass", "Empat orang ahli", "Yang mereka lihat sesudah puluhan tahun"], ["/insight", "Kenali dunia", "Perjalanan berurutan, langkah demi langkah"], ["/mukadimah", "Mukadimah", "Kenapa Sulu ada"], ["/cahaya", "Peta cahaya", "Indonesia menyala dari 82 ribu desa"]] as Array<[string, string, string]>,
  sumber: "Sumber", temui: "Temui dia di kampung", besar: "Seberapa besar", sebab: "Kenapa bisa begini", sebabIsi: "Bacaan Sulu, untuk membuka pembicaraan. Bagian ini belum diuji seperti bukti di bawah. Di tempatmu bisa berbeda; tanyakan ke orangnya.", bukti: "Yang sudah dicoba, dan hasilnya", batas: "Batasnya", belum: "Yang belum diketahui", belumIsi: "Kalau kamu sedang mencari topik skripsi atau penelitian, mulai dari sini.",
  peran: "Delapan jalan untuk menolongnya", peranIsi: "Satu masalah butuh banyak macam orang.", kelas: "Bawa ke kelas", kelasIsi: "Pertanyaan pembuka, untuk guru dan pendamping.", salin: "Salin untuk kelas", kutip: "Salin kutipan sumber", tersalin: "Sudah tersalin.", istilah: "Istilah yang membantu", semuaBerkas: "Semua berkas",
  sebar: (n: string) => `Tiap garis satu kabupaten atau kota. Yang kuning: ${n}.`, sebarNas: "Tiap garis satu kabupaten atau kota. Yang kuning: Indonesia.", sebarProv: (n: string) => `Tiap garis satu provinsi. Yang kuning: ${n}.`,
};
