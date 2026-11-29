// G2-26, dikoreksi 29 Nov 2026 (berkas insight §bonus demografi): sumber primer BPS (2023), Proyeksi Penduduk Indonesia
// 2020-2050 Hasil SP2020, Tabel 1.2 hlm. 61 (dibaca 29 Nov 2026 dari salinan UNFPA). Rasio ketergantungan terendah 2020 (44,33),
// 2030 = 46,46, pertama di atas 50 pada 2041 (50,30). Penduduk 2030 = 297,43 juta, usia 15-64 = 68,28 persen -> sekitar 203 juta.
// Angka lama "puncak 2030" berasal dari proyeksi SP2010 (terendah 2028-2031) dan "294 juta" dari kutipan sekunder; keduanya diganti.
// All textual content for the /insight page. No strings hardcoded in JSX.
// Persona-aware: 'siswa' | 'orangtua' | 'gurubk' | 'mahasiswa'.

// Persona keempat 'mahasiswa' (Fork Dua-Pintu, ACC Raihan 6 Jul) — BELUM punya
// varian konten sendiri (copy dewasa = antrean #5, gate Fable/Raihan, belum ditulis).
// ContentPersona = kunci yang benar-benar punya entri di Record konten (artinya,
// subtext, dll). 'mahasiswa' fallback ke 'siswa' di titik pemakaian
// (lihat resolveContentPersona di Insight.tsx) — TIDAK di-duplikasi di sini,
// supaya begitu copy dewasa lands, tinggal ganti fallback jadi entri asli.
export type Persona = 'siswa' | 'orangtua' | 'gurubk' | 'mahasiswa';
export type ContentPersona = Exclude<Persona, 'mahasiswa'>;
export type Tone = 'negative' | 'positive' | 'neutral';

// Shared optional-concrete-steps shape used by stat cards / data items.
// Field is optional — not yet populated in any card data.
export type LangkahKongkret = {
  siswa: string;
  orangtua?: string;
  gurubk?: string;
};

export type InsightCard = {
  value: string;
  label: string;
  detail: string;
  source: string;
  tone: Tone;
  artinya?: Record<ContentPersona, string>;
  glossaryTerm?: string;
  dampak?: string[];
  langkahKongkret?: LangkahKongkret;
};

// ─── PERSONA TEASER (soft, non-blocking) ──────────────────────────
export const personaTeaserSection = {
  headline: 'Pilih sudut pandangmu',
  subtext: 'Konten yang sama, framing yang relevan untuk kamu.',
  options: [
    { id: 'siswa' as Persona, label: 'Siswa atau gap year', description: 'Masih cari arah, bingung jurusan, atau baru gagal seleksi', icon: 'GraduationCap' },
    { id: 'orangtua' as Persona, label: 'Orang tua', description: 'Mendampingi anak memilih jalur pendidikan dan karier', icon: 'Heart' },
    { id: 'gurubk' as Persona, label: 'Guru BK atau konselor', description: 'Mendampingi siswa setiap hari dengan data yang sering tidak cukup', icon: 'BookOpen' },
  ],
  defaultPersona: 'siswa' as Persona,
  localStorageKey: 'sulu_insight_persona',
  neutralOption: { id: 'neutral' as const, label: 'Lihat semua perspektif' },
};

export const personaShortLabel: Record<ContentPersona, string> = {
  siswa: 'Siswa',
  orangtua: 'Orang tua',
  gurubk: 'Guru BK',
};

// ─── HERO ──────────────────────────────────────────────────────────
export const hero = {
  headline: 'Sekarang, kita kenali\nmedannya dulu.',
  subtext: {
    siswa: 'Di Mukadimah tadi kita sepakat: langkah pertama adalah mengenali realita. Inilah lapangan yang sebentar lagi kamu masuki, supaya kamu melangkah dengan mata terbuka.',
    orangtua: 'Langkah pertama mengenali realita. Inilah kondisi dunia kerja yang akan dimasuki anak Anda, disajikan apa adanya supaya keputusan bisa diambil dengan jernih.',
    gurubk: 'Data yang selama ini sulit kamu temukan dalam satu tempat, dikurasi untuk keperluan konseling.',
  } as Record<ContentPersona, string>,
  countdown: {
    targetIso: '2041-01-01',
    years: { suffix: 'tahun sebelum jendela bonus demografi diperkirakan menutup' },
    months: { suffix: 'bulan untuk bergerak' },
    fixed: { value: '203 juta', suffix: 'penduduk usia produktif (15–64 tahun) pada 2030' },
  },
};

// ─── SECTION 1: INDONESIA ─────────────────────────────────────────
export const indonesiaSection = {
  tag: 'INI YANG SEDANG TERJADI SEKARANG',
  headline: 'Satu dari lima anak muda Indonesia sekarang tidak sedang sekolah, bekerja, atau berlatih.',
  intro: {
    siswa: 'Ini lapangan yang sebentar lagi kamu masuki. Cuma supaya kamu kenal medannya sebelum melangkah.',
    orangtua: 'Generasi anak Anda menghadapi kondisi yang berbeda dari yang Anda hadapi dulu. Datanya spesifik.',
    gurubk: 'Data ini bisa jadi titik masuk percakapan karier yang lebih jujur bersama siswa Anda.',
  } as Record<ContentPersona, string>,
  cards: [
    {
      value: '19,44%', label: 'pemuda Indonesia berstatus NEET',
      detail: 'Sekitar 9 juta anak muda berada dalam kondisi ini tepat di masa bonus demografi. Kesenjangan gender cukup tajam: perempuan 35,77%, laki-laki 16,38%.',
      source: 'BPS Sakernas 2025, data 38 provinsi', tone: 'negative' as Tone,
      artinya: {
        siswa: 'Satu dari lima pemuda seusiamu saat ini belum terlibat dalam pendidikan, pekerjaan, atau pelatihan apa pun.',
        orangtua: 'Ini termasuk anak-anak dari keluarga yang juga berencana dengan baik.',
        gurubk: 'Satu dari lima siswa usia 16-30 sudah terputus dari jalur apa pun. Data ini pembuka percakapan yang lebih jujur dari sekadar "kamu mau jadi apa?"',
      } as Record<ContentPersona, string>,
      dampak: [
        'Hilangnya bonus demografi: Potensi tenaga kerja besar terbuang, sehingga pertumbuhan ekonomi melambat.',
        'Beban negara & keluarga: Meningkatkan pengeluaran sosial dan mengurangi pendapatan nasional.',
        'Penurunan daya saing: Indonesia kalah bersaing dengan negara ASEAN lain karena kekurangan tenaga kerja terampil.',
        'Efek jangka panjang: Pemuda NEET sulit bangkit, gaji lebih rendah, dan risiko kemiskinan meningkat.',
      ],
    },
    {
      // Dibetulkan 29 Nov 2026 (riset URL Insight): TPT pemuda 17,54% → 17,32%; SMK 8,63% → 9,01%, https://www.bps.go.id/id/pressrelease/2024/11/05/2373/
      value: '17,32%', label: 'tingkat pengangguran pemuda usia 15–24 tahun',
      // 29 Nov 2026: kalimat "Hanya 35% bekerja sesuai keahliannya" dibuang; sumber menyebut kebalikannya (sekitar 35% pemuda bekerja tidak sesuai tingkat pendidikan), dan itu sudah ada di kartu berikut.
      detail: 'Lebih dari tiga kali lipat rata-rata nasional (4,91%). Lulusan SMK yang dirancang siap kerja justru punya angka tertinggi antar jenjang: 9,01%.',
      source: 'BPS Sakernas Agustus 2024', tone: 'negative' as Tone,
      artinya: {
        siswa: 'Ijazah tanpa kecocokan arah tidak melindungi dari pengangguran.',
        orangtua: 'Nama kampus lebih sedikit pengaruhnya dari kecocokan antara jurusan dan kemampuan nyata anak.',
        gurubk: 'Mismatch ini terjadi jauh sebelum siswa lulus, dimulai dari pilihan di kelas 12.',
      } as Record<ContentPersona, string>,
    },
    {
      // 29 Nov 2026: klaim Mandiri Institute 70% dibuang (riset URL Insight: TIDAK DITEMUKAN); sisa kartu bersandar BPS.
      value: '35,36%', label: 'mismatch pendidikan dan pekerjaan',
      detail: '35,36% pemuda mengalami vertical mismatch, bekerja di bawah kualifikasi pendidikan yang sudah ditempuh.',
      source: 'BPS Sakernas 2025 (vertical mismatch)', tone: 'negative' as Tone,
      artinya: {
        siswa: 'Kamu masih punya waktu untuk mengenal diri lebih baik sebelum memilih.',
        orangtua: 'Pilihan yang terburu-buru jauh lebih mahal dari waktu yang diambil untuk mengenal anak.',
        gurubk: 'Bukan masalah motivasi. Masalah minimnya refleksi diri saat keputusan diambil.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '20%', label: 'penurunan pekerjaan entry-level di sektor digital dan tech',
      detail: 'Di sektor teknologi, developer usia 22–25 tahun kehilangan 20% peluang kerja sejak 2024. Pola serupa mulai terlihat di administrasi digital dan customer service. Catatan: angka ini spesifik untuk sektor terpapar AI generatif, bukan semua sektor.',
      source: 'Stanford AI Index 2026 (sektor tech/knowledge work)', tone: 'negative' as Tone,
      artinya: {
        siswa: 'AI tidak hanya mengambil pekerjaan orang dewasa; ia mengambil titik masuk pertama ke karier.',
        orangtua: 'Skill yang membuat seseorang naik level berbeda dari skill yang cukup untuk masuk kerja dulu.',
        gurubk: 'Siswa perlu dipersiapkan untuk tidak bergantung pada entry-level job sebagai satu-satunya opsi.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '1,7 juta', label: 'peluang kerja dari industri hijau Indonesia hingga 2045',
      detail: 'Industri hijau berpeluang membuka lapangan kerja bagi sekitar 1,7 juta orang hingga 2045, menurut proyeksi IESR. Ini bukan hanya tantangan, ini peluang yang nyata.',
      source: 'IESR, dikutip Republika, 2025', tone: 'positive' as Tone,
      artinya: {
        siswa: 'Ada sektor besar yang tumbuh cepat dan belum ada cukup orang yang datang.',
        orangtua: 'Jalur karier dengan prospek jangka panjang yang kuat dan shortage nyata.',
        gurubk: 'Alternatif konkret bagi siswa yang menyukai sains, lingkungan, atau teknologi.',
      } as Record<ContentPersona, string>,
    },
  ],
};

// ─── LINK AND MATCH ───────────────────────────────────────────────
export const linkMatchSection = {
  tag: 'JEMBATAN YANG BELUM NYAMBUNG',
  headline: 'Pendidikan dan dunia kerja masih sering tidak nyambung.',
  // Dibetulkan 29 Nov 2026 (riset URL Insight): SMK 8,63% → 9,01%, https://www.bps.go.id/id/pressrelease/2024/11/05/2373/
  body: 'Pemerintah Indonesia melalui program Link and Match 8+i mendorong kerjasama SMK dengan industri. Namun realisasinya menghadapi tantangan nyata: tingkat pengangguran lulusan SMK masih 9,01%, banyak kerjasama bersifat formalitas, dan kurikulum sulit mengikuti perubahan teknologi. Yang paling sering terabaikan: pemahaman diri siswa terhadap kekuatan dan minat mereka sendiri.',
  source: 'BPS Sakernas 2024; Kemendikbudristek Evaluasi Program Link and Match 2023',
  artinya: {
    siswa: 'Link and Match akan lebih berhasil jika kamu memilih bidang yang sesuai dengan kekuatanmu, bukan hanya yang "sedang dibutuhkan industri" secara umum.',
    orangtua: 'Kerjasama sekolah-industri penting, tapi pemahaman mendalam tentang anak lebih menentukan pilihan yang tepat.',
    gurubk: 'Data pasar kerja terkini dapat memperkuat peran Anda membimbing siswa memilih kompetensi untuk industri masa depan.',
  } as Record<ContentPersona, string>,
};

// ─── REALITA DUNIA KERJA ──────────────────────────────────────────
export const laborRealitySection = {
  tag: 'YANG PALING TERASA, BUKAN CUMA AI',
  headline: 'Bukan hanya AI. Ini yang paling langsung terasa sekarang.',
  intro: {
    siswa: 'Sebelum memilih jalur, kenali dulu medan yang akan kamu masuki.',
    orangtua: 'Dunia kerja yang akan dimasuki anak Anda berbeda secara struktural dari yang Anda masuki dulu.',
    gurubk: 'Data ini berguna untuk membangun percakapan karier yang jujur, bukan yang hanya menenangkan.',
  } as Record<ContentPersona, string>,
  cards: [
    {
      value: '57,95%', label: 'tenaga kerja Indonesia bekerja di sektor informal',
      detail: 'Tidak punya kontrak formal, tidak dapat BPJS dari majikan, tidak ada kepastian bulan depan masih ada pekerjaan. Ini bukan kelompok pinggiran, ini mayoritas. Dalam tiga tahun terakhir angkanya naik-turun di sekitar 58 sampai 59 persen dan belum turun berarti.',
      source: 'BPS Sakernas 2024-2025',
      glossaryTerm: 'Gig-Proletariat: kondisi di mana semakin banyak pekerja, termasuk yang berpendidikan, bekerja tanpa ikatan formal dengan satu pemberi kerja. Bukan hanya ojek online, tapi juga desainer, konsultan, dan pendidik.',
      tone: 'negative' as Tone,
      artinya: {
        siswa: 'Sistem tidak sedang mempersiapkan tempat untukmu secara otomatis. Kamu yang harus mempersiapkan diri.',
        orangtua: 'Stabilitas kerja yang Anda rasakan dulu bukan standar yang bisa dijanjikan untuk anak Anda.',
        gurubk: 'Mayoritas siswa Anda akan masuk ke ekosistem kerja tanpa jaring pengaman formal.',
      } as Record<ContentPersona, string>,
    },
    {
      value: 'K-Shaped', label: 'pemulihan ekonomi yang tidak merata',
      detail: 'Gini index Indonesia mencapai 0,381 (September 2024). Kelas menengah menyusut 10 juta orang dalam 5 tahun. Pertumbuhan ekonomi terjadi, tapi terkonsentrasi di atas. Gelombang protes pemuda yang terjadi sejak awal 2025 adalah ekspresi langsung dari ketidakmerataan ini.',
      source: 'BPS; World Bank Indonesia 2024; ISEAS Agustus 2025',
      glossaryTerm: 'K-Shaped Recovery: pemulihan ekonomi berbentuk huruf K: bagian atas tumbuh cepat, bagian bawah pekerja informal tertinggal.',
      tone: 'negative' as Tone,
      artinya: {
        siswa: '',
        orangtua: 'Pertumbuhan ekonomi yang terlihat di berita tidak selalu dirasakan oleh semua lapisan masyarakat.',
        gurubk: 'Data ini membantu menjelaskan mengapa banyak siswa merasa frustrasi meski ekonomi "tumbuh".',
      } as Record<ContentPersona, string>,
    },
    {
      value: '15,45%', label: 'tenaga kerja Indonesia yang punya pekerjaan tambahan',
      detail: 'Tertinggi dalam 5 tahun terakhir (BPS 2023). 57% Gen Z dan 48% Milenial Indonesia sudah menjalankan setidaknya satu pekerjaan sampingan. Catatan: sebagian besar karena gaji satu pekerjaan tidak cukup, bukan karena pilihan strategis. Keduanya perlu diantisipasi.',
      source: 'BPS Sakernas 2023; IDN Media Indonesian Millennials & Gen Z Report 2024',
      glossaryTerm: 'Portfolio Career / Poly-jobbing: memiliki beberapa sumber penghasilan dari beberapa klien atau pekerjaan sekaligus: bisa karena terpaksa (gaji tidak cukup) atau karena direncanakan sebagai strategi ketahanan.',
      tone: 'neutral' as Tone,
      artinya: {
        siswa: 'Membangun lebih dari satu keahlian yang bisa menghasilkan adalah strategi, bukan kemewahan.',
        orangtua: 'Generasi anak Anda kemungkinan besar tidak akan hanya bekerja di satu tempat seumur hidup.',
        gurubk: 'Siswa perlu disiapkan untuk mengelola karier yang lebih dinamis dari generasi sebelumnya.',
      } as Record<ContentPersona, string>,
    },
  ],
};

// ─── SECTION 2: NEET ASEAN ────────────────────────────────────────
export const neetSection = {
  tag: 'POSISI INDONESIA DI KAWASAN',
  headline: 'Diukur dengan ukuran yang sama, posisi Indonesia ada di urutan paling tinggi di kawasan.',
  intro: 'Bukan untuk berkecil hati. Justru di sinilah ruang paling lebar yang menunggu kamu isi.',
  maxPercent: 25,
  data: [
    // Dibetulkan 29 Nov 2026 (riset URL Insight): Indonesia 21,36 → 21,57 (2023), https://data.worldbank.org/indicator/SL.UEM.NEET.ZS
    { country: 'Indonesia', value: 21.57, year: '2023', colorClass: 'bg-destructive' },
    { country: 'Thailand', value: 12.82, year: '2024', colorClass: 'bg-amber-500' },
    // Dibetulkan 29 Nov 2026 (riset URL Insight): Filipina 12,36 (2023) → 16,46 (2024), https://data.worldbank.org/indicator/SL.UEM.NEET.ZS
    { country: 'Filipina', value: 16.46, year: '2024', colorClass: 'bg-amber-500' },
    { country: 'Vietnam', value: 10.25, year: '2024', colorClass: 'bg-amber-500' },
    { country: 'Malaysia', value: 10.22, year: '2022', colorClass: 'bg-amber-500' },
    { country: 'Singapura', value: 6.45, year: '2024', colorClass: 'bg-primary' },
  ],
  source: 'World Bank WDI, indikator SL.UEM.NEET.ZS (ILO modeled estimate); observasi terbaru per negara 2022–2024.',
  note: 'Satu sumber, satu definisi (apple-to-apple). Tahun terbaru tiap negara sedikit berbeda karena ketersediaan data. Angka kawasan ini (ILO modeled) berbeda dari 19,44% nasional Indonesia (BPS Sakernas 2025) karena metodologinya berbeda. Keduanya benar untuk tujuannya masing-masing.',
};

// ─── SECTION 3a: SKILL LANDSCAPE (siswa) ──────────────────────────
export const skillSection = {
  tag: 'YANG TUMBUH DAN YANG MENYUSUT',
  headline: 'Yang menentukan bukan skill yang tren sekarang, tapi yang masih dibutuhkan saat kamu lulus.',
  intro: 'Skill bukan tentang apa yang tren sekarang. Skill adalah tentang apa yang masih dibutuhkan ketika kamu lulus.',
  growing: {
    label: 'Yang Tumbuh', subtitle: 'Dibutuhkan, belum cukup tersedia',
    items: [
      { skill: 'Analytical thinking', note: '7 dari 10 perusahaan menyebutnya skill paling dicari pada 2025', href: '/skill-map#berpikir-analitis' },
      { skill: 'AI dan data literacy', note: 'Bukan coding. Kemampuan bekerja dengan sistem AI dan membaca data untuk mengambil keputusan', href: '/skill-map#literasi-ai' },
      { skill: 'Resiliensi dan adaptabilitas', note: 'Tumbuh paling cepat di sektor pertanian, telekomunikasi, dan teknologi', href: '/skill-map#resiliensi' },
      { skill: 'Kreativitas', note: 'Naik karena AI mengambil tugas rutin. Yang tersisa adalah yang butuh penilaian manusia', href: '/skill-map#berpikir-kreatif' },
      { skill: 'Kepemimpinan', note: 'Kemampuan mengelola tim manusia sambil mengawasi sistem AI', href: '/skill-map#kepemimpinan' },
    ] as Array<{ skill: string; note: string; href?: string }>,
  },
  declining: {
    label: 'Yang Menyusut', subtitle: 'Bukan hilang seketika, tapi peluang kerjanya menyempit',
    items: [
      { skill: 'Entri data dan administrasi rutin', note: '1,7 juta posisi admin di Indonesia berisiko tinggi (ILO)' },
      { skill: 'Desain grafis dasar', note: 'Masuk daftar declining untuk pertama kali di WEF 2025 akibat generative AI' },
      { skill: 'Tugas fisik terstruktur dan prediktif', note: 'Perakitan linier, pembukuan dasar, pemrosesan data standar' },
    ],
  },
  note: '39% skill inti hari ini diperkirakan akan berubah sebelum 2030. Turun dari 44% di 2023 karena reskilling mulai berjalan.',
  source: 'WEF Future of Jobs Report 2025; McKinsey Global Institute',
};

// ─── SECTION 3b: ROI PENDIDIKAN (orangtua) ────────────────────────
export const roiSection = {
  tag: 'SEPADAN ATAU TIDAK',
  headline: 'Sepadan atau tidak, itu pertanyaan yang pantas kamu tanyakan.',
  intro: 'Pertanyaan yang wajar: apakah biaya yang dikeluarkan sepadan dengan jalur yang dipilih?',
  cards: [
    {
      value: 'Rp 12–19 jt', label: 'total biaya kuliah S1 di IOU Indonesia (4 tahun)',
      detail: 'Rp 1,5 juta/semester (paruh waktu) × 8 semester = Rp 12 juta. Atau Rp 2,4 juta/semester (normal) × 8 semester = Rp 19,2 juta. Kuliah dari rumah, tidak ada biaya hidup terpisah.',
      source: 'IOU Indonesia, data biaya semester 2025', tone: 'positive' as Tone,
    },
    {
      value: 'Rp 150–250 jt', label: 'estimasi total biaya kuliah S1 di PTN (termasuk biaya hidup di kota)',
      detail: 'UKT kelompok menengah PTN: Rp 4-7 juta/semester × 8 semester = Rp 32-56 juta (SPP saja). Ditambah biaya hidup di kota Rp 2,5-4 juta/bulan × 48 bulan = Rp 120-192 juta. Total: bisa mencapai Rp 150-250 juta untuk 4 tahun.',
      source: 'Data UKT Kemendikbud 2025; BPS Survei Biaya Hidup 2024', tone: 'neutral' as Tone,
    },
    {
      value: 'Rp 4,63 jt', label: 'rata-rata gaji bulanan lulusan perguruan tinggi Indonesia',
      detail: 'Lebih tinggi dari rata-rata nasional (Rp 3,33 juta). Tapi fresh graduate usia 20-25 tahun sering hanya mendapat Rp 2-2,5 juta di awal karier. Yang menentukan outcome bukan nama kampus, tapi kecocokan antara kemampuan nyata dan kebutuhan industri.',
      source: 'BPS Sakernas November 2025', tone: 'neutral' as Tone,
    },
  ],
};

// ─── SECTION 3c: KONDISI BK (gurubk) ──────────────────────────────
export const bkSection = {
  tag: 'YANG TERJADI DI RUANG BK',
  headline: 'Beginilah kondisi ruang bimbingan konseling di Indonesia, apa adanya.',
  intro: 'Data tentang kondisi BK di Indonesia, untuk referensi dan advokasi.',
  cards: [
    {
      value: '1:570', label: 'rasio guru BK terhadap siswa di Indonesia',
      detail: 'Standar Permendikbud No. 111/2014: 1:150. Realita: 33 ribu guru BK untuk 18,8 juta siswa berdasar rasio nasional, setara 1:570. Kekurangan mencapai 242 ribu guru BK secara nasional.',
      source: 'PB ABKIN, Muh Farozin — RDPU Komisi X DPR RI, 8 November 2023; Permendikbud No. 111/2014', tone: 'negative' as Tone,
    },
    {
      value: '39%', label: 'remaja usia 15 tahun (rata-rata OECD) belum jelas arah kariernya',
      detail: 'Bukan angka Indonesia-spesifik — ini rata-rata di seluruh negara OECD, dua kali lipat dibanding kurang dari sedekade lalu. OECD menemukan: bimbingan karier di usia 15 berkorelasi kuat dengan outcome kerja di usia 25.',
      source: 'OECD State of Global Teenage Career Preparation 2025 (data PISA 2022)', tone: 'negative' as Tone,
    },
  ],
};

// ─── SECTION 4: DUNIA 2025–2030 ───────────────────────────────────
export const worldSection = {
  tag: 'KE MANA DUNIA INI BERGERAK',
  headline: 'Ada puluhan juta pekerjaan baru menjelang 2030, tapi menuntut skill yang berbeda.',
  intro: {
    siswa: 'Ini bukan krisis global yang abstrak. Ini yang akan membentuk pilihan karier kamu.',
    orangtua: 'Investasi pendidikan yang paling aman adalah yang mempersiapkan anak untuk jenis pekerjaan yang akan ada, bukan yang sudah ada.',
    gurubk: 'Data dari WEF, McKinsey, dan Stanford. Sumber yang bisa dikutip dalam konseling.',
  } as Record<ContentPersona, string>,
  cards: [
    {
      value: '+78 juta', label: 'pertumbuhan neto lapangan kerja global pada 2030',
      detail: '170 juta pekerjaan baru tercipta, 92 juta hilang. Neto positif secara global. Tapi distribusinya tidak merata: negara berkembang seperti Indonesia lebih rentan karena ketergantungan pada sektor yang paling mudah diotomasi.',
      source: 'WEF Future of Jobs Report 2025', tone: 'neutral' as Tone,
      artinya: {
        siswa: 'Ada pekerjaan baru, tapi butuh skill berbeda dari yang diajarkan sekarang.',
        orangtua: 'Skill anak Anda pada 2030 lebih penting dari nama kampusnya.',
        gurubk: 'Basis data untuk menjawab pertanyaan siswa soal "masih ada pekerjaan tidak nanti?"',
      } as Record<ContentPersona, string>,
    },
    {
      value: '39%', label: 'skill inti hari ini yang tidak akan relevan pada 2030',
      detail: 'WEF memproyeksikan 39% keterampilan kerja inti akan berubah sebelum akhir dekade ini. Di Indonesia, BAPPENAS dan WEF memperkirakan 36% skill akan berubah dalam lima tahun akibat adopsi digital dan transisi hijau.',
      source: 'WEF Future of Jobs Report 2025; BAPPENAS-WEF Jobs and Skills Accelerator 2025', tone: 'negative' as Tone,
      artinya: {
        siswa: 'Lebih dari sepertiga skill yang diajarkan sekarang mungkin tidak relevan saat kamu lulus.',
        orangtua: 'Bukan berarti kuliah sia-sia, tapi jenis kuliah dan fokus belajarnya yang perlu dipilih dengan tepat.',
        gurubk: 'Data untuk mendampingi siswa yang mempertanyakan relevansi pilihan studinya.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '23–25%', label: 'kontribusi Halal Value Chain ke PDB Indonesia',
      detail: 'Bank Indonesia dan KNEKS mencatat sektor prioritas halal (makanan-minuman, fashion muslim, pariwisata halal) menopang 23-25% PDB nasional. Indonesia #1 dunia modest fashion, #2 halal tourism. SDM yang paham fikih muamalah sekaligus bisnis modern sangat sedikit.',
      source: 'Laporan Halal Value Chain, Bank Indonesia dan KNEKS 2024; SGIE Report 2024/2025', tone: 'positive' as Tone,
      artinya: {
        siswa: 'Ada sektor besar yang kekurangan orang yang tahu cara kerjanya dari dalam.',
        orangtua: 'Jalur pendidikan berbasis nilai Islam tidak harus menutup peluang karier.',
        gurubk: 'Sektor ini bisa jadi alternatif konkret untuk siswa yang selama ini tidak melihat jalurnya.',
      } as Record<ContentPersona, string>,
    },
    {
      value: 'sampai ±2041', label: 'jendela bonus demografi Indonesia masih terbuka',
      detail: 'Rasio ketergantungan terendah sudah terjadi pada 2020 (44,33), lalu naik pelan: 46,46 pada 2030, dan melewati 50 pada 2041. Saat itulah jendela bonus demografi menutup. Jumlah penduduk usia produktif (15–64 tahun) masih bertambah, sekitar 203 juta jiwa pada 2030. Jadi yang menentukan bukan tahun puncaknya, tapi apa yang dikerjakan selama jendela masih terbuka.',
      source: 'BPS (2023), Proyeksi Penduduk Indonesia 2020–2050 Hasil SP2020, Tabel 1.2', tone: 'neutral' as Tone,
      artinya: {
        siswa: 'Kamu masuk pasar kerja saat jendela ini masih terbuka. Ini bisa jadi keuntungan atau tekanan, tergantung persiapanmu.',
        orangtua: 'Keputusan yang dibuat hari ini untuk anak Anda adalah bagian dari keputusan nasional yang lebih besar.',
        gurubk: 'Framing ini berguna untuk menjelaskan urgency kepada siswa tanpa terasa menakut-nakuti.',
      } as Record<ContentPersona, string>,
    },
  ],
};

// ─── SECTION 5: PELUANG SDM ───────────────────────────────────────
export const opportunitySection = {
  tag: 'KURSI YANG MASIH KOSONG',
  headline: 'Banyak kursi yang masih kosong, dan salah satunya bisa jadi milikmu.',
  intro: {
    siswa: 'Ada banyak pintu yang butuh orang, tapi belum cukup yang datang. Ini bukan hype. Ini kursi yang benar-benar masih kosong, dan salah satunya bisa jadi milikmu.',
    orangtua: 'Jalur karier yang paling aman bukan yang paling populer sekarang.',
    gurubk: 'Referensi untuk membuka percakapan tentang jalur yang jarang masuk radar siswa.',
  } as Record<ContentPersona, string>,
  items: [
    { number: '01', title: 'Sertifikasi dan Auditor Halal', body: 'BPJPH mewajibkan sertifikasi halal untuk jutaan UMKM. 882.000 UMKM di Jawa Barat sudah bersertifikat (terbanyak nasional). Kebutuhan Penyelia Halal dan Auditor Halal sangat besar, supply sangat sedikit. Jalur yang sangat relevan untuk lulusan pendidikan Islam yang memahami sains.', badge: 'BPJPH Februari 2026; KDEKS Jabar' },
    { number: '02', title: 'Keuangan Syariah', body: 'Aset perbankan syariah tumbuh 9,88% dalam setahun (Desember 2024). Kebutuhan analis yang paham fikih muamalah sekaligus instrumen keuangan modern sangat akut. Kurang dari 20% lulusan ekonomi syariah langsung terserap karena mismatch skills.', badge: 'OJK Des 2024; KNEKS 2024' },
    { number: '03', title: 'Energi Terbarukan', body: 'Industri hijau berpeluang membuka lapangan kerja bagi sekitar 1,7 juta orang hingga 2045 (proyeksi IESR). Peluang ini terbuka bagi yang menyiapkan diri lebih awal.', badge: 'IESR, dikutip Republika, 2025' },
    { number: '04', title: 'Kerja Lepas Digital', body: 'BPS Sakernas mencatat 7,2 juta pekerja lepas di Indonesia dengan rata-rata penghasilan Rp 3,73 juta/bulan secara nasional. Penghasilan aktual sangat bervariasi, ditentukan oleh spesialisasi, akses ke klien, dan reputasi yang dibangun. Untuk berlatar pendidikan Islam, bidang yang paling accessible: penerjemahan teks Arab-Indonesia, pengajaran bahasa Arab dan Al-Quran, dan penulisan konten berbasis kajian Islam.', badge: 'BPS Sakernas 2024' },
    { number: '05', title: 'Wirausaha Sosial', body: '67% pemimpin wirausaha sosial di Indonesia berusia 18-34 tahun. 70% entitas ini didirikan dalam 5 tahun terakhir. Model yang memadukan profitabilitas dengan pemecahan masalah sosial, selaras dengan konsep khairu ummah.', badge: 'British Council/AVPN DICE Study; UNESCAP' },
    { number: '06', title: 'Kesehatan dan Layanan Sosial', body: 'Perawat, konselor, social worker: pertumbuhan absolut tertinggi secara global (WEF). Rasio psikolog/konselor dengan remaja yang butuh layanan kesehatan mental di Indonesia: 1:30.000+.', badge: 'WEF FoJ 2025; Kemenkes RI 2024' },
    { number: '07', title: 'Agritech dan Ketahanan Pangan', body: 'Sektor terbesar Indonesia (28% workforce, 40,76 juta orang) yang butuh generasi baru dengan literasi teknologi. Indonesia masih impor gandum, kedelai, bawang putih. SDM agritech modern sangat langka.', badge: 'BPS Sakernas 2024; Kementan RI' },
  ],
};

// ─── KONTEKS JAWA BARAT ───────────────────────────────────────────
export const jabarSection = {
  tag: 'DI JAWA BARAT, LEBIH DEKAT LAGI',
  headline: 'Paradoks provinsi dengan ekonomi terkuat sekaligus pengangguran pemuda tertinggi.',
  subtext: 'Ekonomi Jawa Barat tumbuh 5,79% di kuartal pertama 2026, tercepat di Indonesia. Namun tingkat pengangguran pemudanya 16,89%, tertinggi ketiga secara nasional. Pertumbuhan dan pengangguran bisa hidup berdampingan. Yang menentukan kamu ada di sisi mana adalah persiapan.',
  source: 'BPS Jawa Barat 2025; Bank Indonesia Jawa Barat Q1 2026',
  stats: [
    { label: 'TPT Pemuda Jabar', value: '16,89%', context: 'Tertinggi ke-3 nasional', tone: 'negative' as Tone },
    { label: 'TPT Lulusan SMK Jabar', value: '12,42%', context: 'Lebih tinggi dari lulusan universitas (9,47%)', tone: 'negative' as Tone },
    { label: 'Tasikmalaya TPT', value: '3,74%', context: 'Terendah di Jabar. Ekosistem: pesantren + kerajinan + ekonomi Islam komunitas.', tone: 'positive' as Tone },
    { label: 'UMKM bersertifikat halal di Jabar', value: '882.000', context: 'Terbanyak di Indonesia (BPJPH, Feb 2026)', tone: 'positive' as Tone },
  ],
  closingNote: {
    siswa: 'Kamu tinggal di provinsi dengan salah satu paradoks terbesar Indonesia.',
    orangtua: 'Data Jabar berbeda dari rata-rata nasional. Informasi lokal ini lebih relevan untuk keputusan pendidikan anak Anda.',
    gurubk: 'Data per-kabupaten sangat bervariasi. Kabupaten asal siswa menentukan konteks peluang yang berbeda.',
  } as Record<ContentPersona, string>,
};

// ─── ALUMNI YANG SUDAH MEMBUKTIKAN ────────────────────────────────
export const alumniSection = {
  tag: 'MEREKA YANG SUDAH MEMBUKTIKAN',
  headline: 'Lulusan madrasah dan pesantren bukan hanya ustaz dan guru agama.',
  subtext: 'Ini pola yang terdokumentasi dari alumni pendidikan Islam Indonesia yang masuk ke sektor-sektor yang tidak pernah diduga.',
  stories: [
    {
      sector: 'Pendidikan Tinggi',
      story: 'Universitas Islam Negeri Syarif Hidayatullah Jakarta mencatat hampir 50% lulusannya sudah terserap kerja sebelum wisuda. Alumni PBSB (Beasiswa Santri Berprestasi) Kemenag tersebar di kementerian, kedutaan besar, dan universitas.',
      insight: 'Latar belakang Islam tidak mengurangi daya saing. Yang mengurangi daya saing adalah tidak mengenal potensi diri.',
      source: 'Tracer Study UIN Jakarta; Data PBSB Kemenag',
    },
  ],
};

// ─── DATA DISCLAIMER (standar untuk semua angka income/salary) ───
export const dataDisclaimer = {
  income:
    'Angka penghasilan di halaman ini adalah rata-rata atau estimasi dari sumber terverifikasi. Penghasilan aktual sangat bervariasi berdasarkan pengalaman, spesialisasi, akses ke klien, dan kondisi pasar lokal. Selalu verifikasi dengan sumber terpercaya sebelum mengambil keputusan berdasarkan angka ini.',
};

// ─── EXPERT QUOTES ────────────────────────────────────────────────
export const expertSection = {
  tag: 'KATA YANG MEMBACA DATANYA',
  headline: 'Ini bukan opini acak, tapi pembacaan dari orang yang rekam jejaknya bisa dicek.',
  intro: {
    siswa: 'Ini bukan opini acak. Ini pakar Indonesia dengan rekam jejak yang bisa dicek.',
    orangtua: 'Pandangan akademisi dan pejabat Indonesia tentang arah pendidikan.',
    gurubk: 'Referensi yang bisa dikutip dalam presentasi atau advokasi kepada pihak sekolah.',
  } as Record<ContentPersona, string>,
  quotes: [
    {
      quote: 'Dunia berubah, namun masih banyak perguruan tinggi masih bergerak dengan tempo lama. Belum lagi hadirnya AI yang meruntuhkan monopoli pengetahuan. Perguruan tinggi yang mampu membaca momentum akan bertahan, yang tidak akan ditinggalkan.',
      speaker: 'Prof. Rhenald Kasali, Ph.D.',
      title: 'Guru Besar FEB Universitas Indonesia, Pendiri Rumah Perubahan',
      source: 'Executive Workshop SEVIMA, Jakarta, 12 Februari 2026',
      url: 'https://sevima.com/ai-hancurkan-monopoli-pengetahuan-kampus-sevima-prof-rhenald-kasali-ajak-pendidikan-tinggi-berubah/',
    },
    {
      quote: 'Produktivitas adalah prasyarat utama bagi Indonesia untuk keluar dari middle income trap, yang ditopang oleh kualitas SDM melalui investasi strategis bidang pendidikan dan kesehatan.',
      speaker: 'Sri Mulyani Indrawati',
      title: 'Menteri Keuangan Republik Indonesia',
      source: 'Pertemuan Musim Semi IMF-World Bank, Washington D.C., April 2024',
      url: 'https://www.tempo.co/ekonomi/di-washington-dc-sri-mulyani-beberkan-soal-bonus-demografi-muda-hingga-reformasi-kesehatan--66336',
    },
  ],
};

// ─── BABAK 3 OPENER: HADITH MA'ADIN (verbatim deck Slide 10) ───
// 🔲 review Ust. Hilman di akhir build (bukan blocker).
export const maadinSection = {
  arabic: 'النَّاسُ مَعَادِنُ كَمَعَادِنِ الذَّهَبِ وَالْفِضَّةِ',
  translation:
    'Manusia itu (ibarat) barang tambang, seperti tambang emas dan perak. Yang terbaik di masa Jahiliah adalah yang terbaik di masa Islam, apabila mereka memahami (agama).',
  ref: "HR. Bukhari–Muslim (Muttafaq 'alaih)",
  framing:
    'Tiap orang menyimpan kandungan berharga di dalam dirinya, seperti emas dan perak di dalam tanah. Bedanya cuma satu: ada yang digali, ada yang dibiarkan. Yang membuat kandungan itu benar-benar bernilai, kata Nabi, justru ketika pemiliknya memahami agamanya.',
};

// ─── SECTION 6: SKILL MAP TEASER ─────────────────────────────────
export const skillMapTeaser = {
  tag: 'JADI, APA YANG MEMBUATMU TETAP DIBUTUHKAN',
  headline: 'Kamu tidak masuk ke dunia ini dengan tangan kosong.',
  body: 'Sampai sini kamu sudah lihat medannya. Sekarang giliran bekalnya. Bukan daftar jargon, tapi peta yang bisa kamu baca: dari karakter dasar yang tidak tergantikan mesin, sampai keahlian teknis tiap sektor. Lengkap dengan kaitan sebab-akibat yang sudah teruji dan data pasar kerja Indonesia.',
  cta: 'Buka Peta Skill',
  href: '/skill-map',
};

// ─── FAKTOR PENGHAMBAT (beat "ini bukan salahmu" → locus of control) ───
// Voice verbatim Raihan dari Rancangan Narasi. Sebab struktural disebut RINGKAS
// (bukan dimekarkan jadi doom kedua), lalu pivot ke yang bisa dikendalikan.
export const faktorPenghambatSection = {
  kicker: 'Mungkin ada yang mengganjal di hatimu',
  opening: '"Tapi, ini bukan salah kita kan, Kak? Dunia memang sedang sulit..."',
  ack: 'Ya, kegelisahan kamu ada benarnya. Kita memang hidup di zaman yang sangat menantang. Tingginya angka NEET tadi mungkin bukan karena kita malas, tapi karena faktor-faktor yang sebagian besar di luar kendali kita.',
  faktor: [
    {
      judul: 'Biaya kuliah terus menekan',
      body: 'Tahun 2024 banyak PTN menaikkan UKT sampai memicu protes nasional, hingga akhirnya dibatalkan pemerintah.',
      cite: 'ukt-2024-kemendikbud',
    },
    {
      judul: 'Lapangan kerja makin sempit',
      body: 'Banyak perusahaan sedang sibuk efisiensi dan mengurangi rekrutmen. Lulusan kampus favorit pun ikut kesulitan mencari kerja.',
      cite: null,
    },
    {
      judul: 'Yang dipelajari belum tentu yang dibutuhkan',
      body: 'Skill yang diajarkan di bangku kuliah sering tidak cocok dengan kebutuhan industri. Mau ikut pelatihan tambahan, biayanya jadi hambatan tersendiri. Kalaupun ada yang gratis, sering bingung harus belajar apa.',
      cite: null,
    },
    {
      judul: 'Investasi yang terasa tak sepadan',
      body: 'Sudah keluar biaya banyak, kos bertahun-tahun di kota asing, tapi sulit dapat kerja. Kalaupun dapat, gaji awal fresh graduate sering hanya Rp2 sampai 2,5 juta, kecil dibanding inflasi kebutuhan hidup. Sulitnya kerja juga mungkin bukan karena kita malas kirim CV; di antara kita ada yang sudah melamar ke ratusan perusahaan tapi dibalas pun tidak.',
      cite: 'gaji-fresh-grad-bps',
    },
  ],
  closing: 'Barangkali inilah faktor-faktor yang mendorong tingginya angka NEET kita. Sebagian besar di luar kendali kita. Tapi kabar baiknya, selalu ada bagian yang justru ada dalam genggaman kita: mengenali kekuatan yang sudah Allah titipkan, lalu mengarahkannya ke tempat yang tepat. Itu yang akan kita lakukan berikutnya.',
};

// ─── PERSONA CALLOUT ──────────────────────────────────────────────
export const personaCallout: Record<ContentPersona, { headline: string; body: string }> = {
  siswa: {
    headline: 'Kamu sudah tahu kondisinya.',
    body: 'Data yang kamu baca bukan takdir. Itu peta. Yang menentukan kamu ada di mana dalam peta itu adalah pilihan yang kamu buat sekarang, dan seberapa dalam kamu mengenal diri sendiri sebelum memilih.',
  },
  orangtua: {
    headline: 'Mendampingi bukan berarti menentukan.',
    body: 'Pengaruh yang paling kuat dari orang tua bukan pada jurusan yang dipilihkan, tapi pada kualitas percakapan yang terjadi sebelum keputusan diambil. Data yang valid membuat percakapan itu lebih jujur.',
  },
  gurubk: {
    headline: 'Kamu menghadapi 200+ siswa dengan pertanyaan yang semakin kompleks.',
    body: 'Bukan salahmu bahwa datanya tidak cukup. Namun ada cara untuk memulai percakapan yang lebih bermakna, bahkan dalam waktu yang terbatas.',
  },
};

// ─── CTA + WAITLIST ───────────────────────────────────────────────
export const ctaSection = {
  headline: 'Kamu sudah tahu kondisi dunianya.',
  subtext: {
    siswa: 'Ada dua langkah yang bisa diambil sekarang.',
    orangtua: 'Ada dua langkah yang bisa diambil sekarang.',
    gurubk: 'Ada dua langkah yang bisa diambil sekarang.',
  } as Record<ContentPersona, string>,
  paths: [
    {
      label: 'Lihat peta skill lengkap',
      description: 'Skill apa yang tumbuh, apa yang menyusut, dan bagaimana relasinya satu sama lain.',
      href: '/skill-map',
      variant: 'outline' as const,
    },
    {
      label: 'Kenali dirimu',
      description: 'Refleksi terarah tentang siapa kamu dan apa yang kamu bawa ke dunia ini.',
      href: '/compass',
      variant: 'default' as const,
    },
  ],
  waitlist: {
    headline: 'Asesmen Sulu: Segera Hadir',
    subtext: 'Masukkan kontakmu dan kami kabari begitu siap.',
    fields: {
      name: { label: 'Nama', placeholder: 'Nama lengkap' },
      email: { label: 'Email', placeholder: 'email@kamu.com' },
      whatsapp: { label: 'Nomor WhatsApp', placeholder: '08xxxxxxxxxx', note: 'Kami hubungi via WA ketika asesmen siap.' },
    },
    submit: 'Daftarkan saya',
    submitting: 'Menyimpan...',
    successMessage: 'Terdaftar. Kami akan menghubungimu begitu asesmen siap.',
    errorMessage: 'Terjadi kesalahan. Coba lagi.',
  },
};

// ─── 4 KARTU PENAMPAR ─────────────────────────────────────────────
export type PenamparCard = {
  id: string;
  title: string;
  hook: string;
  statNumber: string;   // angka besar — ditampilkan prominent
  statLabel: string;    // label singkat — ditampilkan kecil di bawahnya
  source: string;       // jejak sumber tiap angka (No-Overclaim)
  peluang: string;
  klaster: string;
};

export const penamparSection = {
  headline: 'Indonesia hari ini, lewat empat potret',
  cards: [
    {
      id: 'pendidikan',
      title: 'Mayoritas Guru Madrasah Belum Tersertifikasi',
      hook: 'Setiap pagi anak-anak madrasah datang dengan semangat utuh. Yang mengajar mereka, enam dari sepuluh belum pernah lulus sertifikasi guru, dan antrean pelatihannya bisa memakan puluhan tahun. Bukan karena gurunya tidak mau, melainkan karena pintunya terlalu sempit.',
      statNumber: '484.737',
      statLabel: 'guru madrasah belum tersertifikasi (60,8%)',
      source: 'JPPI; Kemenag, November 2024',
      peluang: 'Satu guru yang naik kelas mengangkat ratusan murid sekaligus. Di sinilah generasi yang paham ilmu sekaligus paham cara mengajarkannya paling dibutuhkan.',
      klaster: 'Pendidikan & Ilmu',
    },
    {
      id: 'kepemimpinan',
      title: 'Anak Muda Terbaik Desa Pergi ke Kota',
      hook: 'Anak-anak muda paling cakap di desa pindah ke kota dan jarang pulang. Yang tinggal untuk memimpin, mayoritas kepala desa berhenti di bangku SMA. Desa justru kehilangan orang-orang yang paling bisa memajukannya.',
      statNumber: '57,54%',
      statLabel: 'kepala desa berpendidikan terakhir SMA, hampir 3 dari 4 berhenti di SMA ke bawah',
      source: 'BPS, Statistik Keuangan Pemerintah Desa 2021',
      peluang: 'Arus ini bisa dibalik. Satu pemuda terdidik yang memilih pulang dan membangun bisa mengubah arah satu desa seutuhnya.',
      klaster: 'Kepemimpinan & Tata Kelola',
    },
    {
      id: 'kesehatan',
      title: 'Banyak Remaja Menanggung Tekanan Mental Sendirian',
      hook: 'Generasi yang tumbuh lewat tahun-tahun pandemi membawa luka yang jarang terlihat. Satu dari tiga remaja Indonesia mengalami masalah kesehatan mental, dan dari mereka hanya 2,6% yang sampai mendapat bantuan. Sisanya memendam sendiri, sering tanpa ada yang tahu.',
      statNumber: '1 dari 3',
      statLabel: 'remaja mengalami masalah kesehatan mental, hanya 2,6% yang mencari bantuan',
      source: 'I-NAMHS 2022 (UGM, Kemenkes, Johns Hopkins, University of Queensland)',
      peluang: 'Ada ruang luas bagi yang mau hadir: sebagai pendamping, konselor, psikolog, atau tenaga kesehatan jiwa, bagi teman-teman sebaya yang selama ini memendam sendiri.',
      klaster: 'Kesehatan & Kesejahteraan',
    },
    {
      id: 'ekonomi',
      title: 'Negara Muslim Terbesar, Bank Syariahnya Masih Kecil',
      hook: 'Indonesia rumah bagi populasi Muslim terbesar di dunia. Namun setelah lebih dari tiga dekade, bank syariah baru memegang sekitar 7,72% dari seluruh aset perbankan nasional. Permintaannya jelas ada, yang bisa menjalankannya yang masih sedikit.',
      statNumber: '7,72%',
      statLabel: 'pangsa perbankan syariah dari total aset perbankan nasional',
      source: 'OJK, Desember 2024',
      peluang: 'Ada ruang besar bagi yang paham fikih muamalah sekaligus instrumen keuangan modern, untuk membangun ekonomi yang adil sekaligus bertumbuh.',
      klaster: 'Ekonomi Adil & Keuangan',
    },
  ] satisfies PenamparCard[],
};

// ─── PAK EVAN INSIGHTS ────────────────────────────────────────────
export const evanInsights = {
  buttonLabel: 'Insights Ketenagakerjaan dari Pak Evan Indrawijaya',
  profile: {
    name: 'Evan Indrawijaya, SE, MBA.',
    bio: '25+ tahun memimpin SDM di perusahaan multinasional: Danone, Pfizer, Weatherford, Kimberly-Clark. SE Universitas Airlangga · MBA Universitas Antwerp, Belgia.',
    role: 'Operations Director, International Open University',
  },
  kondisi: {
    title: 'Angka yang Tidak Bisa Diabaikan',
    highlight: '1 dari 6 Gen Z menganggur',
    highlightSub: 'lebih dari 3× rata-rata nasional',
    highlightSource: 'BPS Sakernas Agustus 2025 · Apindo 2025',
    ageChart: [
      { age: '15–19', juta: 1.5 },
      { age: '20–24', juta: 2.3 },
      { age: '25–29', juta: 1.1 },
      { age: '30–34', juta: 0.6 },
      { age: '35–44', juta: 0.7 },
      { age: '45+',   juta: 0.5 },
    ],
    ageChartNote: 'Jumlah penganggur per kelompok usia (juta jiwa) · BPS Sakernas Agustus 2025',
    kisah: [
      { label: 'Batam, April 2025', story: 'Ratusan pelamar berdesakan di depan pabrik di Tanjung Uncang sampai ada yang jatuh ke selokan. Videonya viral di seluruh Indonesia.', source: 'Okezone / RCTI+, April 2025' },
      { label: 'Putri, 22 tahun', story: '80 lamaran, nol panggilan. Di satu job fair: 6.654 lowongan, tapi diserbu puluhan ribu pelamar.', source: 'Kompas / Tribun Jateng, Agustus 2025' },
      { label: 'Fardi', story: 'Menyesal tidak pernah magang. Puluhan lamaran, hanya 3–4 interview, 2 tahun menganggur.', source: 'Mojok, September 2025' },
      { label: '300 lamaran, 299 penolakan', story: 'Hampir kehilangan kepercayaan diri sebelum akhirnya diterima setelah ikut program pendampingan.', source: 'Viva, Agustus 2025' },
    ],
    neetNote: 'Hampir 9 juta anak muda Indonesia saat ini berstatus NEET: tidak bekerja, tidak sekolah, tidak dalam pelatihan apa pun.',
    neetSource: 'BPS Sakernas Agustus 2025',
  },
  ironi: {
    title: 'Ironi yang Perlu Dipahami',
    pullQuote: 'Pasar tidak membeli ijazah. Pasar membeli kemampuan yang bisa langsung dipakai.',
    pullQuoteSource: 'Apindo 2025',
    eduChart: [
      { edu: 'SD ke bawah', tpt: 2.3, highlight: false },
      { edu: 'SMP',         tpt: 5.3, highlight: false },
      { edu: 'SMA',         tpt: 8.6, highlight: true  },
      { edu: 'SMK',         tpt: 9.2, highlight: true  },
      { edu: 'Diploma',     tpt: 6.1, highlight: false },
      { edu: 'Sarjana S1',  tpt: 5.4, highlight: false },
    ],
    eduChartTitle: 'Tingkat Pengangguran menurut Pendidikan (%)',
    // Dibetulkan 29 Nov 2026 (riset URL Insight): SMK 8,63% → 9,01%, https://www.bps.go.id/id/pressrelease/2024/11/05/2373/
    eduChartNote: 'Data Jawa Barat, pola BPS Sakernas Agustus 2024 · Justru lulusan SMK & SMA yang paling sulit terserap (angka nasional: SMK 9,01%).',
    apindoInsight: 'Mayoritas penganggur muda punya keterampilan umum, sementara industri membutuhkan keahlian teknis & vokasional yang spesifik.',
    supply: [
      'Lulusan banyak & terus bertambah',
      'Keterampilan umum, berbasis hafalan',
      'Sedikit bukti kerja nyata / portofolio',
      'Ekspektasi: belajar dulu, baru produktif',
    ],
    demand: [
      'Keahlian teknis & vokasional spesifik',
      'Mampu langsung berkontribusi (day-1)',
      'Problem-solving & analytical thinking',
      'Kemandirian & bukti nyata, bukan janji',
    ],
    wef: '63% pemberi kerja menyebut kesenjangan keterampilan sebagai penghalang utama transformasi bisnis.',
    wefSource: 'WEF Future of Jobs 2025',
  },
  arah: {
    title: 'Ke Mana Arah Ini Bergerak',
    tamparan: [
      { label: 'Skills-Based Hiring',    desc: 'Perusahaan tidak lagi merekrut berdasarkan nama kampus. Yang dicari: bisa langsung bekerja, ada bukti nyata, tidak butuh training panjang.' },
      { label: 'Hit the Ground Running', desc: 'Tidak ada lagi budget orientasi panjang. Hari pertama sudah harus berkontribusi: siap, atau digantikan.' },
      { label: 'Saringan Makin Sempit',  desc: '100 pelamar → 1–2 yang lolos. Program management trainee dan posisi junior jauh lebih sedikit dari satu dekade lalu.' },
      { label: 'Gig Economy',            desc: '57-60% pekerja Indonesia di sektor informal (BPS Sakernas). Bagi yang punya skill dan kemandirian: kebebasan. Bagi yang tidak: jurang.' },
    ],
    paradoksPQ: 'Laba naik, kepala berkurang.',
    paradoksDesc: 'Banyak korporasi global mencatat rekor laba sambil memangkas ribuan posisi, investasi dialihkan ke AI dan infrastruktur data. Indonesia tidak kebal: gelombang PHK startup dan sektor tech 2025 sudah terasa.',
    paradoksStats: [
      { angka: '±72.000', sub: 'karyawan tech global terkena PHK semester I-2025', source: 'Layoffs.fyi' },
      // Dibetulkan 29 Nov 2026 (riset URL Insight): 12.000+ → 15.000+, https://layoffs.fyi/2025-layoffs/
      { angka: '15.000+', sub: 'posisi dipangkas Microsoft 2025, meski cetak laba rekor', source: 'Microsoft 2025' },
    ],
    mckinsey: {
      displaced: '23 juta',
      displacedLabel: 'pekerjaan tergeser otomasi pada 2030',
      created: '27–46 juta',
      createdLabel: 'pekerjaan baru bisa tercipta, bagi yang siap',
      note: '~10 juta dari pekerjaan baru itu berjenis yang belum ada hari ini.',
      source: 'McKinsey Indonesia, "Automation & the Future of Work in Indonesia" (2030)',
    },
    closing: 'Kemandirian adalah satu-satunya jaring pengaman yang tersisa.',
  },
  survive: {
    title: 'Yang Membuat Kamu Survive',
    quote: '"Gen Alpha jagoan memakai AI, tapi membeku ketika harus berbicara langsung dengan atasannya. Teknologi melimpah; kematangan manusia justru menjadi langka."',
    aiCantTitle: 'Yang Belum Bisa Dilakukan AI',
    aiCant: [
      'Menetapkan arah dan tujuan yang bermakna',
      'Memaknai kompleksitas dan ambiguitas',
      'Mengambil keputusan berbasis nilai',
      'Membangun kepercayaan antar-manusia',
    ],
    aiCantNote: 'Justru di sinilah nilai manusia, dan nilai keislaman, menemukan tempatnya.',
    ayatAliImran: {
      arabic: 'وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ',
      translation: '"Kamulah yang paling tinggi derajatnya, jika kamu orang beriman."',
      ref: 'QS Ali Imran: 139',
    },
    pilars: [
      { label: 'Kemandirian & Resilience', points: ['Belajar hal baru tanpa harus diawasi', 'Menyelesaikan masalah, tidak menyerah saat terhambat', 'Produktif tanpa bergantung motivasi eksternal'] },
      { label: 'Human Relations', points: ['Membangun kepercayaan dan kredibilitas', 'Menepati komitmen, bukan sekadar berjanji', 'Mengelola emosi dan konflik secara matang'] },
    ],
  },
  ekosistem: {
    title: 'Empat Pilar Ekosistem Sukses',
    items: [
      { num: '1', label: 'Fondasi Spiritual',    desc: 'Tauhid dan niat yang benar. Self-leadership dimulai dari kedekatan dengan Allah. Dunia sebagai ladang, bukan tujuan.' },
      { num: '2', label: 'Kapasitas Diri',        desc: 'Ilmu, skill, dan kemandirian. Padukan fardhu ain dengan keahlian masa depan: resilien, adaptif, mandiri.' },
      { num: '3', label: 'Relasi & Komunitas',    desc: 'Barisan dan kolaborasi. Allah membedakan potensi tiap orang agar saling melengkapi, bangun jaringan yang kokoh.' },
      { num: '4', label: 'Lingkungan Bertumbuh',  desc: 'Pendidikan adaptif dan aksi nyata. Pilih wadah yang melatih kemandirian dan menuntut karya nyata.' },
    ],
    roadmap: [
      { step: '1', label: 'Kenali',     desc: 'Diri dan ekosistem. Bukan hanya nilai akademik, skill-based assessment sejak awal.' },
      { step: '2', label: 'Sesuaikan',  desc: 'Arah dan pilihan. Selaraskan jurusan dan jalur dengan potensi asli, bukan gengsi.' },
      { step: '3', label: 'Bertindak',  desc: 'Eksplorasi nyata. Ekskul, proyek, magang, microcredential: ciptakan nilai, bukan hanya belajar tentang nilai.' },
      { step: '4', label: 'Mandiri',    desc: 'Survive dan berdampak. Berdiri di atas kaki sendiri, memberi manfaat, dengan niat yang benar.' },
    ],
    projection: 'Proyeksi The Millennium Project (lembaga foresight independen, konsensus pakar global via metode Delphi): tingkat pengangguran global 24% pada 2050, jika sistem dan manusia tidak beradaptasi.',
  },
  footer: {
    ayat: {
      arabic: 'وَأَمَّا مَا يَنفَعُ النَّاسَ فَيَمْكُثُ فِي الْأَرْضِ',
      translation: '"Adapun yang memberi manfaat kepada manusia, ia akan tetap menetap di bumi."',
      ref: 'QS Ar-Ra\'d: 17',
    },
    hadith: {
      arabic: 'خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ',
      translation: '"Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lain."',
      ref: 'HR. Thabrani, hasan — Al-Albani',
    },
  },
};

// ─── FOOTER SOURCES ───────────────────────────────────────────────
// ─── WORLD-LAYER W1 — penutup Babak 3 (lock 20 Jun, dieksekusi 4 Jul) ───
// Jejak: backbone "Millennium 15 + RPJPN 2045" (lock 20 Jun); isi & guardrail Palestina
// (berakhir di peran-yang-bisa-disiapkan) = lock 4 Jul, daftar peran verbatim transkrip.
// Sumber angka: SESRIC OIC Economic Outlook 2024 (8,5% PDB dunia nominal 2023; ~15% PPP
// hanya di source note). Populasi OIC ~2 miliar: SESRIC OICStat. Share ilmu/publikasi
// OIC SENGAJA tidak diklaim (belum ada sumber primer bersih) — menunggu Evidence Pass.
// Rumpun = pengelompokan 15 Global Challenges (The Millennium Project), kualitatif tanpa angka.
// Tekstur: prosa surat (prinsip W1 16 Jun), BUKAN pola InsightCard. Header = kalimat-klaim.
export const worldLayerSection = {
  tag: 'SEBELUM MELANGKAH, LIHAT SEKALI LAGI LEBIH LUAS',
  beats: [
    {
      headline: 'Dunia mewariskan pekerjaan yang belum selesai.',
      body: [
        'Para peneliti masa depan dari berbagai negara memelihara satu daftar: tantangan terbesar yang sedang dihadapi umat manusia. Isinya bukan hal asing bagimu. Air bersih yang belum sampai ke semua orang, energi, dan bumi yang berubah iklimnya. Kesehatan, gizi, dan jurang antara yang kaya dan yang miskin. Perdamaian, kejahatan yang melintasi batas negara, dan martabat manusia yang harus dijaga. Ilmu pengetahuan dan teknologi, termasuk AI, yang harus tetap dikawal agar memihak kebaikan.',
        'Daftar ini terdengar berat. Coba baca sekali lagi dengan pelan: setiap barisnya sebenarnya adalah pekerjaan. Pekerjaan yang menunggu orang-orang yang mau menyiapkan diri.',
      ],
    },
    {
      headline: 'Umat ini pernah memimpin ilmu dunia. Warisan itu menunggu diteruskan.',
      body: [
        'Kaum muslimin hari ini sekitar dua miliar jiwa, hampir seperempat penduduk bumi. Umat ini punya jejak yang nyata: aljabar, ilmu kedokteran, optik, dan banyak cabang pengetahuan modern tumbuh dari peradaban ini, ketika para ulamanya sekaligus menjadi ilmuwan dunia.',
        'Hari ini, dari seluruh nilai ekonomi dunia, negeri-negeri muslim baru menyumbang sekitar 8,5 persen. Angka itu bukan aib. Angka itu peta. Jarak antara warisan itu dan kenyataan hari ini bukan alasan untuk meratap, melainkan pekerjaan yang menunggu generasimu. Ia pernah dikerjakan, artinya ia bukan mustahil.',
      ],
    },
    {
      headline: 'Palestina sudah kamu lihat. Pertanyaannya: siapa yang menyiapkan diri?',
      body: [
        'Kamu sudah melihatnya di layarmu bertahun-tahun, mungkin sambil merasa tidak bisa berbuat apa-apa. Perasaan itu jujur. Doa dan kepedulianmu tidak pernah sia-sia.',
        'Ada satu lapisan lagi yang jarang dibicarakan: setiap krisis kemanusiaan membutuhkan orang yang siap. Dokter yang berani berangkat. Insinyur air yang menghidupkan kembali sumber yang rusak. Ahli hukum internasional yang memperjuangkan keadilan di meja dunia. Jurnalis yang menjaga kebenaran tetap terdengar. Ekonom kemanusiaan yang memastikan bantuan benar-benar sampai. Mereka tidak lahir siap. Mereka memutuskan menyiapkan diri bertahun-tahun sebelumnya.',
        'Keputusan yang sama bisa kamu ambil hari ini.',
      ],
    },
  ],
  bridge:
    'Dunia luas dan umat membutuhkan. Langkahnya selalu dimulai dari tempat yang sama: mengenal apa yang Allah titipkan padamu.',
  source:
    'The Millennium Project, 15 Global Challenges; SESRIC, OIC Economic Outlook 2024 (pangsa PDB nominal 2023; dalam paritas daya beli sekitar 15%)',
};

// Pusat Rujukan — SDG wajah Indonesia. Semua angka dari Evidence Pass 5 Jul 2026
// (verifikasi primer satu-per-satu, lihat Evidence Base Notion). SDG 3 vs SDG 10
// masih drift belum diputuskan Raihan — sengaja TIDAK dimasukkan di sini.
export const sdgSection = {
  tag: 'WAJAH SDG DI INDONESIA',
  headline: 'Di balik 17 tujuan global, ada angka nyata yang menyentuh hidup sehari-hari.',
  intro: {
    siswa: 'Ini bukan daftar cita-cita PBB. Ini kondisi nyata di sekitarmu, per angka.',
    orangtua: 'Data ini membantu memahami tantangan struktural yang dihadapi generasi anak Anda.',
    gurubk: 'Angka yang bisa jadi pembuka diskusi kelas soal isu global yang membumi di Indonesia.',
  } as Record<ContentPersona, string>,
  cards: [
    {
      value: '19,8%', label: 'balita Indonesia mengalami stunting (SDG 2)',
      detail: 'Setara sekitar 4,48 juta balita. Turun dari tahun-tahun sebelumnya, tapi masih jauh dari target nasional 14%.',
      source: 'Kemenkes/BKPK, SSGI 2024', tone: 'negative' as Tone,
      artinya: {
        siswa: 'Ini bukan angka jauh — bisa jadi tetangga atau keponakanmu sendiri.',
        orangtua: 'Gizi 1000 hari pertama menentukan potensi belajar anak bertahun-tahun ke depan.',
        gurubk: 'Latar gizi siswa bisa jadi salah satu faktor tak terlihat di balik performa akademis.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '73,42%', label: 'angka partisipasi sekolah usia 16-18 tahun (SDG 4)',
      detail: 'Artinya sekitar 1 dari 4 remaja usia SMA di Indonesia sedang tidak bersekolah sama sekali.',
      source: 'BPS, Susenas 2023', tone: 'negative' as Tone,
      artinya: {
        siswa: 'Kalau kamu masih sekolah sekarang, kamu ada di kelompok yang lebih beruntung dari 1 dari 4 temanmu.',
        orangtua: 'Mempertahankan anak tetap sekolah sampai SMA sendiri sudah pencapaian, bukan hal yang taken for granted.',
        gurubk: 'Data ini relevan untuk memahami mengapa sebagian siswa putus di tengah jalan sebelum sempat konseling.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '92,64%', label: 'rumah tangga dengan akses air minum layak (SDG 6)',
      detail: 'Angka nasional cukup tinggi, tapi kesenjangan wilayah tetap besar — daerah tertentu jauh di bawah rata-rata ini.',
      source: 'BPS, Indikator Perumahan dan Lingkungan 2024', tone: 'positive' as Tone,
      artinya: {
        siswa: 'Kalau air bersih di rumahmu terasa biasa saja, itu sesuatu yang belum tentu dirasakan semua orang di Indonesia.',
        orangtua: 'Akses dasar ini sering jadi pembeda nyata antar-wilayah yang tidak terlihat dari angka nasional saja.',
        gurubk: 'Kesenjangan wilayah di balik angka nasional ini bisa jadi materi diskusi kepedulian sosial.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '4,74%', label: 'Tingkat Pengangguran Terbuka nasional (SDG 8)',
      detail: 'Rata-rata upah buruh Rp3,33 juta/bulan. Angka TPT membaik dari tahun ke tahun, tapi kualitas pekerjaan (upah, kepastian) adalah cerita lain.',
      source: 'BPS, rilis resmi Sakernas November 2025', tone: 'neutral' as Tone,
      artinya: {
        siswa: 'Turunnya angka pengangguran tidak otomatis berarti pekerjaan yang tersedia semuanya layak.',
        orangtua: 'Angka makro membaik, tapi kualitas pekerjaan anak setelah lulus tetap perlu dicermati sendiri.',
        gurubk: 'Bahan diskusi: angka pengangguran turun, tapi apakah itu representasi kualitas pekerjaan yang tersedia?',
      } as Record<ContentPersona, string>,
    },
  ],
};

// Pusat Rujukan — Gig Economy Indonesia. Riset 6 Jul 2026, semua ber-sumber primer.
export const gigEconomySection = {
  tag: 'DUNIA KERJA YANG BERUBAH BENTUK',
  headline: 'Bukan cuma soal ojek online — ekonomi gig sudah jadi bagian besar dunia kerja Indonesia.',
  intro: {
    siswa: 'Kalau nanti kamu kerja lepas atau jadi mitra platform, ini konteks yang perlu kamu tahu duluan.',
    orangtua: 'Pola kerja anak Anda mungkin akan berbeda jauh dari yang Anda kenal — ini datanya.',
    gurubk: 'Konteks dunia kerja yang berubah, relevan untuk konseling siswa yang tertarik jalur non-konvensional.',
  } as Record<ContentPersona, string>,
  cards: [
    {
      value: '59,40%', label: 'pekerja Indonesia berada di sektor informal',
      detail: 'Setara sekitar 86,58 juta orang (Februari 2025). Proporsinya relatif stabil di angka 57-60% selama 3 tahun terakhir.',
      source: 'BPS, rilis resmi Sakernas Februari 2025', tone: 'neutral' as Tone,
      artinya: {
        siswa: 'Lebih dari separuh pekerja Indonesia tidak punya status kerja formal seperti karyawan tetap.',
        orangtua: 'Jalur karier "kerja di kantor sampai pensiun" makin jadi minoritas, bukan lagi standar.',
        gurubk: 'Konteks penting saat siswa bertanya soal jalur karier di luar kerja kantoran konvensional.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '430rb–2,3 juta', label: 'orang menjadikan kerja gig sebagai mata pencaharian utama',
      detail: 'Setara sekitar 0,3-1,7% angkatan kerja nasional. Mayoritas di sektor transportasi (ride-hailing, kurir, pengantaran).',
      source: 'Permana dkk. (2022), dikutip DPR RI — Pusaka Info Singkat, Maret 2025', tone: 'neutral' as Tone,
      artinya: {
        siswa: 'Ini jalur nyata yang sudah dijalani ratusan ribu hingga jutaan orang, bukan sekadar kerja sampingan.',
        orangtua: 'Sebagian anak muda menjadikan ini pekerjaan utama, bukan cuma pengisi waktu.',
        gurubk: 'Data untuk menjawab siswa yang bertanya soal kerja gig sebagai pilihan jangka panjang.',
      } as Record<ContentPersona, string>,
    },
    {
      value: '8,99 dari 39,7 juta', label: 'peserta BPJS Ketenagakerjaan yang berasal dari kategori pekerja mandiri (mencakup gig)',
      detail: 'Kepesertaan kategori Bukan Penerima Upah ini sukarela, bukan wajib dari platform — banyak pekerja gig belum terlindungi jaminan sosial.',
      source: 'Data BPJS Ketenagakerjaan 2025, dikutip Kemnaker', tone: 'negative' as Tone,
      artinya: {
        siswa: 'Kalau kamu kerja lepas nanti, jaminan sosial itu tanggung jawabmu sendiri untuk diurus, bukan otomatis.',
        orangtua: 'Ini salah satu risiko nyata pekerjaan non-formal yang perlu dipersiapkan, bukan diabaikan.',
        gurubk: 'Poin penting untuk didiskusikan kalau siswa tertarik jalur freelance/gig jangka panjang.',
      } as Record<ContentPersona, string>,
    },
  ],
};

export const dataSources = [
  'BPS Sakernas 2024 dan 2025',
  'WEF Future of Jobs Report 2025',
  'Stanford AI Index 2026',
  'McKinsey Global Institute — Future of Work Indonesia',
  'ILO ASEAN in Transformation 2024',
  'Bappenas — Proyeksi Penduduk Indonesia 2020–2050',
  'RPJPN 2025–2045 (UU No. 59/2024)',
  'KNEKS 2024; SGIE Report 2024/2025',
  'OECD State of Global Teenage Career Preparation 2025 (data PISA 2022)',
  'Irene Guntur, Psikolog Pendidikan IDF; Indonesia Career Center Network',
  'Jurnal ABKIN; UPI; UNY — Riset kebutuhan guru BK',
  'Permendikbud No. 111/2014; Data Dapodik; EMIS Kemenag',
  'IESR 2024; Bappenas Peta Jalan Tenaga Kerja Hijau 2025',
  'Kemnaker RTKN 2025-2029',
  'BPS Sakernas 2024-2025 (informal economy, pekerja lepas, poly-jobbing)',
  'World Bank Indonesia — Kelas Menengah 2024',
  'BPS Jawa Barat 2025; Bank Indonesia Jawa Barat Q1 2026',
  'BPJPH 2026 — Data Sertifikasi Halal Jawa Barat',
  'British Council/AVPN DICE Study — Social Enterprise Indonesia',
  'Tracer Study UIN Jakarta; Data PBSB Kemenag RI',
  'IDN Media Indonesian Millennials & Gen Z Report 2024',
  'The Millennium Project — 15 Global Challenges',
  'SESRIC — OIC Economic Outlook 2024',
];

export const sourcePrefix = 'Sumber:';
export const dataSourcesLabel = 'Daftar sumber data';

// Stepper 4 langkah /insight (Manifest Fable 6 Jul). Label = BABAK_NAV existing
// (Insight.tsx, Taruhan/Realita/Bekal/Langkah) — bukan karangan baru.
export const stepperSection = {
  lanjutLabel: 'Lanjut',
  kembaliLabel: 'Kembali',
  labels: { 1: 'Taruhan', 2: 'Realita', 3: 'Bekal', 4: 'Langkah' } as Record<number, string>,
};
