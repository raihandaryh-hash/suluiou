# Uji bank "mau bangun apa" v2 · 25 Des 2026 · SINTESIS mesin

Pertanyaan: apakah bank ini memperbaiki jawaban "Nyalakan peran" dibanding arahan sistem yang ada di main (9d2b797)?

| Ukuran | Hasil |
|---|---|
| Pemeriksa terpisah atas 184 pasangan | 154 layak, 28 perbaiki, 2 buang; ke-30 temuan ditindak, lalu 11 pintu nonsarjana ditambah (kini 195 pasangan, 140 profesi) |
| Banding buta daftar lama (v1) dan baru, 23 tantangan | baru menang 23 dari 23 (sebelum perbaikan) |
| Putaran 1, 8 kasus, satu juri (Opus) | bank menang 5, kalah 2, seri 1. Dipakai menyetel arahan butir e, f, g |
| Putaran 2, 12 kasus baru, juri 1 (Opus) | bank menang 10, kalah 2 |
| Putaran 2, juri 2 (Fable, sudut pandang anak miskin tanpa guru BK) | bank menang 9, kalah 0, seri 3 |
| Pola penolak, disamakan dengan main | 24/24 ditolak, 18/18 lolos |

## Yang TIDAK dibuktikan
- Jawaban dibangkitkan Claude Sonnet, sedangkan aplikasi memakai Gemini. Arah hasilnya petunjuk; angka di aplikasi harus diukur ulang dengan model aslinya.
- Tiap kasus hanya satu kali bangkit. Juri dan penulis satu keluarga model. Belum ada manusia yang menilai. Raihan tetap penentu.
- Putaran 2 memakai arahan yang juga berbeda, jadi keunggulannya gabungan bank dan arahan. Mana yang lebih berperan belum dipisah.
- 11 pintu tambahan dan ke-30 perbaikan sudah lolos periksa mekanis, belum dibaca ulang pemeriksa kedua. Golongan KBJI bukan bukti syarat ijazah.
- Butir h sampai k di `sambung/tambahan_prompt_bank_v2.md` belum diuji.

## Kelemahan yang masih ada (dari kedua juri)
1. Akses biaya masih umum ("beasiswa bisa dicari").
2. Beberapa judul terasa terjemahan: analis organisasi dan metode, ahli penempatan kerja, manajer rantai pasok.
3. Kekuatan siswa ditempel ke semua peran.
4. Peran terdekat bisa hilang: fotografer produk, amil dan nazhir, tenaga administrasi sekolah, koperasi petani kopi.
5. Beberapa jalur belum lengkap: guru SD (pendidikan profesi), advokat (magang).

## Usul pemeriksa yang tidak dijalankan di sini
Judul tantangan di layar (k7b "dikelola seadanya", k5c "baru tergarap sebagian kecilnya", k7a) adalah teks tayang; perubahannya diputus Raihan.

## Memasang
Kirim potongan bank untuk sub-tantangan yang dipilih sebagai `<bahan_bank>` di pesan pengguna, tambahkan arahan dari `tambahan_prompt_bank_v2.md`. Bank memperkaya dan tidak membatasi (Raihan 25 Nov). Data: `sambung/keluaran/bank_bangun_v2.json`; contoh bentuk pesan: `putaran2/B/kasus1.txt`.
