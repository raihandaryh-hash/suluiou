export type Reference = {
  id: string;
  label: string;
  category: string;
  /** Tautan ke sumber asli bila ada (niat: tiap angka di layar ber-URL). */
  url?: string;
};

// Master citation registry. Order = citation number (index + 1).
// <Cite id="..."/> looks up its number dynamically — reordering this array
// re-numbers every citation site automatically, nothing hardcoded elsewhere.
//
// Provenance: every `label` below is copied VERBATIM from its source file —
// no paraphrasing. See inline comments for exact origin.
export const references: Reference[] = [
  // ─── Section-specific sources (Insight + Mukadimah) ───────────────
  {
    id: 'mukadimah-neet-jumlah',
    label: 'Jumlah = NEET% terkini (World Bank WDI / ILO modelled est.) × populasi usia 15–24. Indonesia ±9 juta mendekati hitungan BPS: 19,44% atau sekitar 8,6 juta pemuda usia 15–24 tahun (Sakernas 2025).',
    category: 'Demografi & Kependudukan',
  }, // src/data/mukadimahBabakContent.ts → neet.source
  {
    id: 'mukadimah-neet-scarring',
    label: 'Carcillo dkk. (2015), NEET Youth in the Aftermath of the Crisis, OECD Working Paper No. 164; Ralston dkk. (2022), Work, Employment and Society — Scottish Longitudinal Study.',
    category: 'Demografi & Kependudukan',
  }, // src/data/mukadimahBabakContent.ts → scarring (riset 20 Jun, sitasi re-verified 6 Jul)
  {
    id: 'bappenas-bonus-demografi',
    label: 'BPS (2023), Proyeksi Penduduk Indonesia 2020–2050 Hasil Sensus Penduduk 2020, Tabel 1.2 "Parameter Hasil Proyeksi Penduduk 2020–2050" hlm. 61: rasio ketergantungan 44,33 (2020), 46,46 (2030), 50,30 (2041); penduduk 2030 sebanyak 297,43 juta dengan 68,28% berusia 15–64 tahun.',
    category: 'Demografi & Kependudukan',
    url: 'https://indonesia.unfpa.org/sites/default/files/pub-pdf/2025-02/Proyeksi%20Penduduk%20Indonesia%202020-2050%20Hasil%20Sensus%20Penduduk%202020.pdf',
  }, // insightContent.ts (hero countdown, kartu jendela bonus demografi); dikoreksi 29 Nov 2026 ke tabel primer
  {
    id: 'wef-mckinsey-skill-landscape',
    label: 'WEF Future of Jobs Report 2025; McKinsey Global Institute',
    category: 'Ketenagakerjaan & Skill',
  }, // src/data/insightContent.ts → skillSection.source
  {
    id: 'linkmatch-bps-kemendikbud',
    label: 'BPS Sakernas 2024; Kemendikbudristek Evaluasi Program Link and Match 2023',
    category: 'Pendidikan',
  }, // src/data/insightContent.ts → linkMatchSection.source
  {
    id: 'neet-asean-wdi',
    label: 'World Bank WDI, indikator SL.UEM.NEET.ZS (ILO modeled estimate); observasi terbaru per negara 2022–2024.',
    category: 'Demografi & Kependudukan',
  }, // src/data/insightContent.ts → neetSection.source
  {
    id: 'mckinsey-automation-id',
    label: 'McKinsey Indonesia, "Automation & the Future of Work in Indonesia" (2030)',
    category: 'Ketenagakerjaan & Skill',
  }, // src/data/insightContent.ts → arah.mckinsey.source

  // ─── Dari dataSources (FooterSources lama), verbatim, 21 entri ───
  { id: 'bps-sakernas-2024-2025', label: 'BPS Sakernas 2024 dan 2025', category: 'Ketenagakerjaan & Skill' },
  { id: 'wef-fow-2025', label: 'WEF Future of Jobs Report 2025', category: 'Ketenagakerjaan & Skill' },
  { id: 'stanford-ai-index-2026', label: 'Stanford HAI, AI Index Report 2026, bab 4 Ekonomi: lapangan kerja developer software usia 22–25 tahun di AS turun hampir 20% dari puncak 2022.', category: 'Ketenagakerjaan & Skill', url: 'https://hai.stanford.edu/assets/files/ai_index_report_2026_chapter_4_economy.pdf' },
  { id: 'mckinsey-global-institute-fow-id', label: 'McKinsey Global Institute — Future of Work Indonesia', category: 'Ketenagakerjaan & Skill' },
  { id: 'ilo-asean-transformation-2024', label: 'ILO ASEAN in Transformation 2024', category: 'Demografi & Kependudukan' },
  { id: 'bappenas-proyeksi-penduduk-umum', label: 'Bappenas — Proyeksi Penduduk Indonesia 2020–2050', category: 'Demografi & Kependudukan' },
  { id: 'rpjpn-2025-2045', label: 'RPJPN 2025–2045 (UU No. 59/2024)', category: 'Kebijakan' },
  { id: 'kneks-sgie-2024', label: 'KNEKS 2024; SGIE Report 2024/2025', category: 'Ekonomi Syariah & Halal' },
  { id: 'oecd-teenage-career-2025', label: 'OECD State of Global Teenage Career Preparation 2025 (data PISA 2022)', category: 'Pendidikan' },
  { id: 'irene-guntur-iccn', label: 'Irene Guntur, Psikolog Pendidikan IDF; Indonesia Career Center Network', category: 'Pendidikan' },
  { id: 'abkin-upi-uny-guru-bk', label: 'ABKIN, RDPU Komisi X DPR RI Desember 2025 (data Dapodik): sekitar 67.000 guru BK dari kebutuhan 157.802, kekurangan ±90.700; kebutuhan dihitung dengan Permendikdasmen No. 11/2025 (satu guru BK untuk paling sedikit lima rombongan belajar).', category: 'Pendidikan', url: 'https://www.detik.com/edu/sekolah/d-8242802/kebutuhan-mental-siswa-mendesak-tapi-ri-kekurangan-90-ribu-guru-bk' },
  { id: 'permendikbud-111-dapodik-emis', label: 'Permendikbud No. 111/2014; Data Dapodik; EMIS Kemenag', category: 'Kebijakan' },
  { id: 'iesr-bappenas-hijau-2025', label: 'IESR (2025, via ANTARA): industri hijau berpeluang membuka 1,7 juta pekerjaan hingga 2045; Bappenas, Peta Jalan Tenaga Kerja Hijau 2025.', category: 'Ekonomi Hijau', url: 'https://iesr.or.id/antara-industri-hijau-bisa-buka-17-juta-pekerjaan-dan-sumbang-rp638-t-ke-pdb' },
  { id: 'kemnaker-rtkn-2025-2029', label: 'Kemnaker RTKN 2025-2029', category: 'Kebijakan' },
  { id: 'bps-sakernas-informal-economy', label: 'BPS Sakernas 2024-2025 (informal economy, pekerja lepas, poly-jobbing)', category: 'Ketenagakerjaan & Skill' },
  { id: 'world-bank-kelas-menengah-2024', label: 'World Bank Indonesia — Kelas Menengah 2024', category: 'Ekonomi' },
  { id: 'jabar-bps-bi', label: 'BPS Jawa Barat 2025; Bank Indonesia Jawa Barat Q1 2026', category: 'Jawa Barat' },
  { id: 'bpjph-2026-halal-jabar', label: 'BPJPH, November 2026: di Jawa Barat 941.912 pelaku usaha, 1.148.586 sertifikat, dan 3.158.934 produk bersertifikat halal.', category: 'Jawa Barat', url: 'https://bpjph.halal.go.id/read/dorong-umkm-bandung-bersertifikat-halal-bpjph-dan-dpr-gelar-serap-aspirasi-dan-edukasi-halal' },
  { id: 'britishcouncil-avpn-dice', label: 'British Council dan UNESCAP (2018), The State of Social Enterprise in Indonesia: 67% pemimpin berusia 18–34 tahun; lebih dari 70% beroperasi dua tahun atau kurang.', category: 'Ekonomi', url: 'https://www.britishcouncil.org/sites/default/files/the_state_of_social_enterprise_in_indonesia_british_council_web_final.pdf' },
  { id: 'tracer-uin-pbsb-kemenag', label: 'Tracer Study UIN Jakarta lulusan 2025 (rilis Maret 2026): 49,69% responden sudah bekerja sebelum lulus (n=2.705); Data PBSB Kemenag RI.', category: 'Pendidikan', url: 'https://uinjkt.ac.id/index.php/id/semakin-banyak-lulusan-uin-jakarta-terserap-dunia-kerja-sebelum-wisuda-' },
  { id: 'idn-media-genz-2024', label: 'IDN Media Indonesian Millennials & Gen Z Report 2024', category: 'Demografi & Kependudukan' },
  { id: 'ukt-2024-kemendikbud', label: 'Permendikbudristek No. 2/2024 (kenaikan UKT, dibatalkan Mei 2024 setelah protes nasional).', category: 'Pendidikan' },
  { id: 'gaji-fresh-grad-bps', label: 'BPS, Sakernas November 2025: rata-rata upah buruh lulusan Diploma IV/S1 ke atas Rp4,63 juta per bulan; menurut kelompok umur, usia 20–24 tahun Rp2,67 juta (semua jenjang pendidikan).', category: 'Ketenagakerjaan & Skill', url: 'https://data.goodstats.id/statistic/rata-rata-upah-buruh-berdasarkan-umur-per-november-2025-tMm5e' },
  { id: 'anthropic-economic-index', label: 'Anthropic Economic Index, laporan pertama (Februari 2025): sekitar 36% pekerjaan memakai AI untuk minimal seperempat tugasnya, sekitar 4% untuk tiga-perempat tugasnya; penggunaan condong ke augmentasi (57%) dibanding otomasi (43%).', category: 'Era AI & Masa Depan Kerja' },
  { id: 'anthropic-aug-vs-auto-2025', label: 'Anthropic Economic Index, laporan ke-4 (November 2025): augmentasi kembali memimpin 52% berbanding otomasi 45%, setelah otomasi sempat unggul tipis pada sampel Agustus 2025. Pekerjaan yang paling banyak memakai AI adalah bidang kognitif menengah-atas (programmer, penulis, analis data), bukan pekerjaan manual.', category: 'Era AI & Masa Depan Kerja' },
  { id: 'stanford-entry-level-ai-2025', label: 'Brynjolfsson, Chandar & Chen (Stanford Digital Economy Lab, 2025), analisis data payroll ADP: pekerja muda usia 22-25 di bidang paling terpapar AI mengalami penurunan relatif lapangan kerja sekitar 13% sejak akhir 2022, sementara pekerja senior di bidang yang sama relatif stabil atau tumbuh. Penurunan terkonsentrasi di bidang yang diotomasi, bukan yang diaugmentasi.', category: 'Era AI & Masa Depan Kerja' },
  { id: 'umkm-kemenkopukm', label: 'Kementerian Koperasi dan UKM RI: usaha mikro, kecil, dan menengah mencakup sekitar 99% dari seluruh unit usaha di Indonesia, menyerap sekitar 97% tenaga kerja, dan menyumbang sekitar 60% Produk Domestik Bruto.', category: 'Ekonomi' },
  { id: 'bps-informal-mayoritas', label: 'BPS Sakernas: mayoritas penduduk bekerja di Indonesia berada di sektor informal (sekitar 59% per 2024), tanpa jaring pengaman ketenagakerjaan formal.', category: 'Ketenagakerjaan & Skill' },
  { id: 'literasi-digital-kominfo', label: 'Kementerian Kominfo & Katadata Insight Center, Status Literasi Digital Indonesia: indeks literasi digital nasional berada di kisaran 3,5 dari skala 5, tergolong tingkat "sedang", belum "tinggi", meski adopsi teknologi meluas cepat.', category: 'Era AI & Masa Depan Kerja' },
  { id: 'vocational-fit-research', label: 'Teori person-environment fit dalam psikologi vokasional (Holland, RIASEC; lihat Nauta, 2010; Nye dkk., 2012). Meta-analisis menunjukkan kecocokan antara minat, kemampuan, dan nilai seseorang dengan tuntutan lingkungan kerja berkaitan dengan kepuasan, kinerja, dan kebertahanan karier. Efeknya konsisten meski para peneliti mencatat besarnya moderat, bukan penentu tunggal.', category: 'Karier & Pengembangan Diri' },
  // Skill map K1 (PUTUSAN ATAS DELEGASI 29 Nov 2026): tiga kompetensi transformatif, dikutip dan diparafrasekan
  // (© OECD 2019, bukan CC BY; tidak diadaptasi). Dicek 29 Nov 2026 di halaman OECD Future of Education and Skills 2030.
  // Jalan Bakti (29 Nov 2026): sumber yang selama ini hanya di komentar jalanBaktiContent.ts kini tampil di layar.
  { id: 'iiq-buta-aksara-2022', label: 'Institut Ilmu Al-Qur\'an (IIQ) Jakarta, riset terhadap 3.111 subjek di 25 provinsi: 72,25% berada di level cukup dan kurang pada indeks kemampuan membaca Al-Qur\'an. Diberitakan NU Online, 15 September 2022.', category: 'Pendidikan', url: 'https://nu.or.id/nasional/rektor-iiq-jakarta-buta-aksara-al-qur-an-di-indonesia-masih-tinggi-vn5aa' },
  { id: 'goto-mitra-2024', label: 'Pernyataan GoTo (14 Juni 2025) yang diberitakan CNN Indonesia: lebih dari 3 juta mitra pengemudi pada 2024.', category: 'Ekonomi', url: 'https://www.cnnindonesia.com/ekonomi/20250615013926-92-1239851/beri-pelayanan-terbaik-goto-beri-penghargaan-ke-40-ribu-lebih-mitra' },
  { id: 'celio-service-learning-2011', label: 'Celio, Durlak & Dymnicki (2011), A Meta-Analysis of the Impact of Service-Learning on Students, Journal of Experiential Education: meta-analisis 62 studi dengan 11.837 pelajar (sebagian besar mahasiswa) yang terlibat service-learning.', category: 'Pendidikan', url: 'https://www.tamiu.edu/profcenter/documents/Meta-AnalysisoftheImpactofSLonStudentts_2011.pdf' },
  { id: 'oecd-learning-compass-2030', label: 'OECD (2019), OECD Learning Compass 2030: A Series of Concept Notes, catatan konsep "Transformative Competencies for 2030".', category: 'Pendidikan' },
];
