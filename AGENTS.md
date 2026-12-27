# AGENTS.md · suluiou (wajib dibaca agen mana pun sebelum menulis kode, prompt AI, atau teks layar)

Pemilik: Chief Sulu (penulis tunggal manifest Sulu). Gerbang akhir: Raihan.

## Urutan wajib sebelum membangun
1. Baca `INTENT_KANON.md` utuh. Butir di sana mengikat; pengingat Raihan bukan keputusan baru.
2. Cocokkan rencana ke **Buku Pengetahuan Sulu** (Bab 11 keputusan, Bab 12 register kebutuhan) dan register niat Sulu. Buku dan register tidak ada di repo publik ini; letaknya di folder Foresight Raihan (`Sulu Build/Audit-Nov2026/BUKU/`) dan Project "IOU - Foresight" (`sulu/RINGKASAN_Buku-Pengetahuan-Sulu_v1.md`, `sulu/REGISTER_Sulu.md`), plus baris KEPUTUSAN Stream Sulu di Ledger.
3. Sebelum bertanya ke Raihan atau menitip riset ke lajur lain: cari dulu di Buku, register, dan basis bukti. Pertanyaan atau titipan hanya untuk sisa yang benar-benar tidak ada, dengan menyebut apa yang sudah dicari.
4. Catat peran yang terdampak (siswa, mahasiswa, orang tua, guru BK, guru, umum). Jangan menulis untuk satu peran saja kecuali keputusan menyebutnya.

## Gerbang mekanis (CI)
- `cari-sebelum-cipta`: badan PR wajib bagian `## Cari sebelum cipta` (pakai / tiru / bangun).
- Uji deno `pembaca_semua_fungsi_test.ts`: tiap fungsi AI menyuntik baris PEMBACA peka peran.
- `cek-copy-sulu`, `periksa-anon`, `uji-gerbang-ai`: lihat berkasnya di `.github/workflows/`.
- `cek-yatim`: komponen atau halaman yang tidak diimpor dari mana pun wajib dipasang, dihapus lewat PR, atau dicatat alasannya di `skrip/yatim-dikenal.json`. Lokal: `node skrip/cek-yatim.mjs [--register <REGISTER_Sulu.json>] [--tayang]` mencetak juga flag tertutup, butir register yang belum tayang, dan PR yang belum tayang.

## Perintah periksa lokal
```
npx tsc --noEmit -p tsconfig.app.json && npx vitest run
npx -y deno@2 test -A --no-check --import-map=supabase/functions/_uji/import_map.json supabase/functions/_uji/
npx --yes esbuild@0.21.5 supabase/functions/<fungsi>/index.ts --format=esm
```

## Pagar
- Satu pintu (INTENT_KANON butir 5): satu fakta menentukan izin menyimpan dan jatah AI, yaitu siapa yang dimasukkan tim. Kode pribadi dari tim = akun siswa, tanpa Google. AI membaca semua yang masuk, untuk semua umur; jangan memasang kunci umur atau izin baru di fungsi AI. Semua akun yang masuk menyimpan di akunnya dan bisa memakai semua fitur, dengan peran dan umur yang bisa diubah sendiri. Samaran nama dan kontak tetap. Tanda bahaya dinilai dari maksud penulisnya (apakah ia sendiri dalam bahaya), bukan dari kata; bila penilainya gagal, jawaban tetap jalan. Asesmen dibuka bertahap dan selalu sesudah menjelajah (butir 4).
- Jangan memasang pembatas yang tidak diminta Raihan (KEPUTUSAN 25 Des 2026 23.36: «JANGAN MELAKUKAN KEKETATAN YANG TIDAK PERLU!»). Pembatas tanpa kutipannya dilepas, bukan ditanyakan.
- Flag yang membuka asesmen, hasil publik, atau fitur AI baru hanya dinyalakan Raihan.
- Merge ke `main` hanya atas kata Raihan; merge bukan rilis (Publish dan deploy fungsi oleh Raihan lewat Lovable).
- Uji tidak memakai database produksi tanpa izin eksplisit Raihan.
- Nol PII dan nol rahasia di Git. Repo ini publik.
- Prosedur lengkap: skill `sulu-build-discipline` (di luar repo).
