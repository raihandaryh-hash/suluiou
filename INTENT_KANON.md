# INTENT KANON · Sulu (wajib baca awal sesi dan sesudah kompaksi)
Asal: butir Sulu dari INTENT_KANON_IOU-OS (SINTESIS Neon 25 Nov 2026, dimodifikasi Kepala Staf 25 Nov 04.0x). Repo ini publik, jadi hanya butir yang menyangkut Sulu yang dipasang di sini; versi utuh ada di repo privat. Sumber kanon tetap Buku Pengetahuan Sulu dan register niat. Pengingat Raihan bukan keputusan baru: cari sumbernya dulu.

1. **Enhance, bukan ganti** (21 Apr, 4 Mei). Yang sudah bagus dipertahankan; saran baru dipasang di atasnya.
2. **Bangun sampai SOTA, lalu SME meninjau** (3 Nov). Tinjauan tidak menahan pembangunan.
3. **Anti-foreclosure.** Peran = contoh, bukan menu; kartu "Rumuskan sendiri"; multi-medan (3–8 Jul).
4. **Asesmen dibuka bertahap, sesudah menjelajah.** Tiga ucapan yang berlaku bersama: audiens SMA "tak boleh dibawa ke foreclosure dan lebih ke eksplor" (3 Jul); asesmen untuk mahasiswa yang ada "justru mereka butuhkan" (3 Jul); siswa: "Kasih kapabilitas full" (18 Nov; kunci permanen dicabut 27 Des). Akibatnya:
   - Tahap 1 mahasiswa dan dewasa, tahap 2 semua akun termasuk siswa. Tiap tahap satu sakelar yang dinyalakan Raihan.
   - Semua orang mulai dari masalah di sekitarnya dan bekalnya. Asesmen tidak pernah menjadi pintu pertama.
   - Hasil berupa beberapa kemungkinan untuk ditimbang, tanpa vonis jurusan atau karier.
5. **Satu pintu: izin diurus tim, sebelum kode dibagikan** (KEPUTUSAN 25 Des 17.27 dan 18.14: "Kode pribadi dari tim MSP langsung menjadi akun siswa, tanpa Google. Izin, simpan, dan jatah AI ikut dari situ. Google tetap untuk yang datang sendiri. AI membaca semua yang masuk."). Menggantikan kunci teks bebas ke AI untuk di bawah 18 (30 Nov butir 2). Yang tetap: data disimpan dan diakses internal IOU untuk memperbaiki layanan (25 Nov 16.41); nama dan kontak disamarkan sebelum ke AI; bantuan untuk penulis yang sendiri dalam bahaya; asesmen dibuka bertahap (butir 4). Izin dianggap sudah ada untuk semua data yang masuk (25 Des 18.29), jadi tidak ada gerbang izin di aplikasi.
6. **Anti-amnesia dan anti-klaim-kosong.** Pengingat Raihan atas niat lama dilarang dicatat sebagai keputusan baru. Klaim negatif ("belum ada", "kosong") wajib disertai kueri pembanding yang pasti mengembalikan baris.
7. **Privasi.** Nol PII dan nol rahasia di Git.
8. **Sulu untuk siapa pun, dengan pilihan peran di awal** (8 Nov 21.45: "Sulu juga kan bukan hanya untuk anak SMA ya, tapi untuk siapa pun, itulah mengapa nanti ada pilihan saat di awal"; menegaskan 30 Jul). Peran: siswa, mahasiswa, orang tua, guru BK, guru, umum. Tiap prompt AI dan teks layar ditulis untuk semua peran atau bercabang per peran; dijaga uji `supabase/functions/_uji/pembaca_semua_fungsi_test.ts`.
9. **Arah untuk satu generasi: walī dan mursyid di setiap halaman** (Raihan 30 Des 2026 02.50 dan 03.04: «what they need is a direction, is information, someone that sees through them, in a safe space»; «he looks at the state of someone»; «they just hoard good things, but they don't really do anything»; «it's not really about just for youth that are "in need for help" … the reality of how things are generally now for youth»; «as a philosophy or guiding principle in everything»). Berlaku untuk semua anak muda dan semua fitur; tidak ada pojok khusus kelompok rentan. Turunannya saat membangun (SINTESIS):
   - Mulai dari keadaan orangnya. Dua orang dengan keadaan berbeda pantas mendapat jalan yang berbeda.
   - Beri arah yang jelas: apa sesudah ini, dan kenapa. Informasi tanpa arah hanya menambah tumpukan.
   - Tiap halaman bacaan berakhir di satu perbuatan (`Ujung`) sebelum menawarkan bacaan lain, dan berani menyuruh menutup layar. Dijaga `src/test/ujung.test.ts`.
   - Tanpa penonton: tidak ada jumlah suka, peringkat, atau teguran karena absen.
   - Antar ke manusia. Sulu mengisi celah Guru BK, orang tua, dan guru, lalu mengembalikan anak itu kepada mereka.
