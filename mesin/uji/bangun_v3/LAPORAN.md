# Uji "mau bangun apa" · 25 Desember 2026

12 orang rekaan: enam jenis pengguna, umur 46 dan 52, harus dapat uang bulan ini, keluarga belum setuju kuliah, merasa tidak bisa apa-apa, dua medan sekaligus, dua desa dengan masalah air yang berbeda, dan orang yang sama dengan bekal berbeda.

## Yang diuji
| Kode | Isi |
|---|---|
| J | Arahan versi Juli |
| L | Arahan yang sekarang di main |
| C | Arahan satu langkah berporos bangunan + bank v2 (`pembanding_satu_langkah.md`) |
| P | Arahan purwarupa Project Sulu, langkah pertama (lima gagasan) |
| PB | P + bank v2 sebagai bahan |
| R | Arahan purwarupa, langkah kedua (jalan), empat orang |
| R2, PB2 | R dan PB sesudah diberi `mesin/sambung/tambahan_prompt_bangun_v3.md`, empat orang masing-masing |

## Hasil
1. **C melawan Juli dan main.** Dua juri, 12 orang: C pertama pada 24 dari 24 penilaian. Main di atas Juli 10 dari 12 (juri 1) dan 7 dari 12 (juri 2). Bentuk C mudah dikenali, jadi ini tidak sepenuhnya buta. C juga paling banyak salahnya: 33 dan 49 temuan, 6 berat pada tiap juri, karena jawabannya lebih banyak menyatakan hal.
2. **Pengaruh bank, buta penuh** (bentuk P dan PB sama). PB menang 9 dari 12 pada tiap juri, P 3 dari 12; keduanya sepakat pada 10 dari 12. Cakrawala: PB 9 lawan 1 dan 8 lawan 2. Bisa menghidupi: 7 lawan 3 dan 10 lawan 1. Ketepatan teknis dan keamanan nyaris sama: 6 lawan 5 dan 6 lawan 4.
3. **Langkah kedua purwarupa (R)** punya 14 dan 13 kesalahan nyata dari empat jawaban. Terberat: panen kopi setahun sesudah tanam, peruntukan wakaf dan nazir terlewat, anak yang sangat kecil tidak diarahkan ke posyandu, KIP Kuliah untuk umur 46, izin perawat terlewat, bak dikuras saat kemarau tiba.
4. **Sesudah tambahan (R2).** Keenam kesalahan terberat itu tidak muncul lagi. Masih muncul: hujan dijanjikan turun minggu ini, dan iuran dari keluarga yang kekurangan. Dibaca penyusunnya sendiri, belum juri terpisah.
5. **PB2 masih lemah** pada: bekal "teliti mencatat" yang tidak pernah ditulis orangnya, terlalu sering berujung catatan atau jadwal, dan orang yang butuh uang bulan ini belum dijawab di langkah pertama.

## Saran sambungan
Pakai alur dua langkah purwarupa, tambahkan bank v2 pada langkah pertama dan berkas tambahan pada kedua langkah. Arahan satu langkah (C) tidak diusulkan: terlalu panjang untuk ponsel dan lebih banyak salah.
Bank ditempel di antara aturan dan data, dengan pembuka seperti di `bangun.cjs`.

## Batas
- Dibangkitkan Claude Haiku dalam sesi, bukan lewat aplikasi. Suhu dan bentuk panggilan aplikasi tidak ditiru.
- Satu pembangkit mengerjakan semua kasus satu kelompok berurutan. Sebagian isi bocor antar-orang ("empat adik" pada kasus 3). Pada pemakaian nyata tiap orang satu panggilan.
- Sekali bangkit per kasus, juri juga model, belum ada manusia yang mencoba. Penilaian fakta oleh juri tidak dicek ke sumber.
- Perilaku saat ada tanda bahaya diri tidak diuji di sini.
