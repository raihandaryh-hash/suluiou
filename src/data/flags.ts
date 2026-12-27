// Tonggak 1 (lantai keselamatan): sakelar fitur sisi klien.
// A5: ASESMEN_TERBUKA hanya dinyalakan oleh Raihan, sesudah tinjauan tertulis
// Mbak Satwika atas paket instrumen (Tonggak 3). Tidak ada orang atau
// proses lain yang boleh mengubah nilainya ke true. Setiap perubahan nilai
// harus lewat PR yang ditinjau Raihan dan tercatat di LOG-SESI.
// Catatan: flag ini hanya di sisi klien. Penulisan ke tabel asesmen di
// database tetap terbuka bagi pengguna login (ditutup di gelombang lain).

/**
 * Tahap 2 asesmen psikometrik (Spine A): semua akun yang masuk, termasuk siswa. Kunci siswa tidak permanen (27 Des 2026).
 * Sebelum dinyalakan: tinjauan SME atas paket instrumen. Boleh langsung dinyalakan tanpa menunggu tahap 1.
 * Pintunya ada di akhir Proposal Diri, sesudah orang menjelajah (pages/ProposalDiri.tsx).
 */
export const ASESMEN_TERBUKA = false;

/**
 * Tahap 1: asesmen untuk semua akun dewasa (umur 18+ tercatat server): mahasiswa, orang tua, guru BK, guru, umum.
 * Sulu untuk siapa pun (KEPUTUSAN 8 Nov 21.45); mahasiswa dan dewasa dulu (KEPUTUSAN 3 dan 6 Jul), siswa menyusul di tahap 2.
 * Tamu tetap tertutup. Admin selalu bisa masuk untuk peninjauan (lihat lib/aksesAsesmen.ts).
 * Hanya dinyalakan Raihan, sesudah tinjauan SME atas paket instrumen.
 */
export const ASESMEN_DEWASA_TERBUKA = false;

/** Halaman hasil publik /hasil/:resultId. Mati = pemberitahuan saja. */
export const HASIL_PUBLIK_TERBUKA = false;

/**
 * Awal Spine B: tujuan sesudah masuk selama asesmen tertutup. Sejak satu alur utuh (KEPUTUSAN Raihan 25 Des 2026 18.14)
 * orang mulai dari masalah di sekitarnya dan bekalnya; Kenali Dirimu dibuka dari bagian bekal dan peta perjalanan.
 */
export const SPINE_B_AWAL = '/jalan-bakti';

/** Aside dalil Al-Anfal 60 di /rencana-aksi. Dibuka Raihan 25 Des 2026 23.50 («tampilkan ayat Al-Anfal di versi percobaan»). */
export const DALIL_ANFAL_60_TERBUKA = true;

/** E17: tombol "Bagikan ke Orang Tua (WA)" di /ringkasan. Tersembunyi (PAD 11.3); diganti tautan Proposal Diri di Tonggak 2. */
export const BAGIKAN_ORANG_TUA_TERBUKA = false;

/** Tonggak 2b A1: kartu kebutuhan daerah bersumber di Jalan Bakti. Dipasang atas perintah Raihan 16 Nov 2026 17.46. Mati = blok kartu tidak tampil; isi lain tidak berubah. */
export const KARTU_DAERAH_TERBUKA = true;

/**
 * Peta Bekal Rancanganku (mesin AI di /skill-map): menyusun skill khusus untuk apa yang ingin pengguna bangun,
 * termasuk skill di luar Peta Bekal. Memakai fungsi Tanya Sulu (career-chat) yang sudah tayang, dengan lapis
 * distress, samaran, dan gerbang akun yang sama. Dibangun atas permintaan Raihan 29 Nov 2026 12.56
 * («harus ada AI engines yang memang bisa help them explore more specific, tailored»).
 * Dinyalakan Raihan 25 Des 2026 23.50 («Nyalakan mesin AI di Peta Bekal»).
 */
export const PETA_BEKAL_AI_TERBUKA = true;
