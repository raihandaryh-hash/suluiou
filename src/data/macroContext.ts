// G2-26, dikoreksi 29 Nov 2026 (berkas insight §bonus demografi): sumber primer BPS (2023), Proyeksi Penduduk Indonesia
// 2020-2050 Hasil SP2020, Tabel 1.2 hlm. 61 (dibaca 29 Nov 2026 dari salinan UNFPA). Rasio ketergantungan terendah 2020 (44,33),
// 2030 = 46,46, pertama di atas 50 pada 2041 (50,30). Penduduk 2030 = 297,43 juta, usia 15-64 = 68,28 persen -> sekitar 203 juta.
// Angka lama "puncak 2030" berasal dari proyeksi SP2010 (terendah 2028-2031) dan "294 juta" dari kutipan sekunder; keduanya diganti.
// Konteks makro Indonesia 2025–2030 untuk grounding narasi Layer 3 (proyeksi).
// Update terakhir: April 2026. Update per kuartal atau saat ada data
// BPS/BAPPENAS baru yang signifikan.
//
// CATATAN: konten ini diinjeksi ke system prompt edge function
// `generate-projection`. Ia adalah "dapur" untuk AI — bukan untuk dikutip
// verbatim ke siswa.

export const INDONESIA_MACRO_CONTEXT = `
=== KONTEKS INDONESIA 2025–2030 ===

MOMENTUM SEJARAH (anchor narasi ke sini):
- Jendela bonus demografi masih terbuka sampai sekitar 2041 (rasio ketergantungan di bawah 50). Titik terendahnya sudah lewat pada 2020 (44,33) dan rasionya naik pelan: 46,46 pada 2030. Jumlah penduduk usia 15–64 tahun masih bertambah, sekitar 203 juta pada 2030 (BPS, Proyeksi Penduduk 2020–2050 Hasil SP2020). Jendela ini tidak berulang. Jangan menyebut 2030 sebagai puncak.
- Indonesia Emas 2045: target top-5 ekonomi dunia. BAPPENAS: kunci adalah Total Factor Productivity via inovasi + pendidikan, bukan hanya kapital.
- K-shaped recovery: pemuda dengan keterampilan tinggi naik cepat, sisanya tertinggal. Gap ini melebar setiap tahun.

KRISIS YANG BELUM TERPECAHKAN (= peluang nyata bagi yang siap):
- 19,44% pemuda Indonesia NEET (BPS Sakernas 2025) — tidak bekerja, tidak sekolah, tidak pelatihan
- Junior Squeeze: lapangan kerja developer software usia 22-25 di AS turun hampir 20% dari puncak 2022 (Stanford AI Index 2026); data Indonesia setara belum ada
- Ketahanan pangan: Indonesia masih impor gandum, kedelai, bawang putih — kemandirian pangan agenda strategis nasional

SEKTOR YANG AKAN SHORTAGE SDM BERKUALITAS 2030:
- Ekonomi halal (HVC): kontribusi ke PDB ~26%, tapi SDM yang paham fiqh muamalah + bisnis modern sangat langka  // Sumber: KNEKS 2024 (dikoreksi 21 Jul 2026 — selaras fix skill-map 8 Jul: 47,27% lama itu AUS/Aktivitas Usaha Syariah keseluruhan, bukan HVC)
- Keuangan syariah: pangsa pasar perbankan syariah 7,72% dari total nasional, aset tumbuh 9,88% dalam setahun — mismatch SDM akut  // Sumber: OJK, Des 2024 (dikoreksi 21 Jul 2026 — 33,92% lama itu KEKSI 2023 pangsa aset-syariah/PDB yang mislabel sebagai "pertumbuhan")
- Agritech & ketahanan pangan: prioritas BAPPENAS, infrastruktur dibangun, SDM belum ada
- Konten digital Islam: pasar besar, sangat kekurangan kreator dengan otoritas keagamaan
- Bimbingan karir berbasis nilai: OECD — bimbingan usia 15 berkorelasi kuat dengan outcome kerja usia 25

KONTEKS AI & DISRUPSI:
- WEF 2025: 92 juta pekerjaan hilang, 170 juta baru tercipta, net +78 juta — tapi tidak merata
- AI justru lebih mengancam pekerjaan white-collar berpendidikan tinggi dulu (Anthropic Economic Index 2025)
- Yang survive: analytical thinking, kreativitas, resiliensi, kepemimpinan, literasi AI — semua human-core skills

GEOPOLITIK:
- Fragmentasi rantai pasok global → Indonesia harus mandiri atau jadi alternatif dalam rantai baru
- OKI sebagai pasar alternatif → kemampuan bahasa Arab + fiqh = keunggulan nyata yang langka
`;

export const macroContextGuardrail = `
PETUNJUK PENGGUNAAN DATA INI UNTUK AI:

- Semua angka di atas adalah konteks faktual dari sumber yang tertera.

- JANGAN generate angka statistik baru yang tidak ada di sini.

- JANGAN ekstrapolasi ke klaim yang melampaui apa yang sumber katakan.

- Jika tidak ada data presisi, gunakan framing kualitatif: 
  "berdasarkan tren yang ada..."

- Jika butuh angka yang tidak tersedia, katakan: 
  "data lebih lanjut perlu dikonfirmasi."

- Nama asli siswa TIDAK dikirim ke AI. Gunakan "kamu" saja.
`;
