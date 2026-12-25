# Halaman percobaan

Satu halaman pribadi berisi layar Sulu yang sebenarnya (kode di `src/`) dan fungsi server yang sebenarnya (kode di
`supabase/functions/`), dijalankan di dalam peramban. Tidak ada database: akun, izin, dan isian hidup di memori peramban
(`supabase/functions/_uji/db_palsu.ts`). Jawaban AI datang dari Claude lewat halaman artifact.

- Bangun: `npx vite build --config percobaan/vite.config.ts` → `percobaan/dist/`.
- Terbitkan isi `percobaan/dist/` sebagai artifact dengan kemampuan `sample`.
- Yang berbeda dari Sulu yang tayang: pengklasifikasi keselamatan lapis 1b dimatikan (batas 3 detiknya tidak terkejar di sini;
  daftar pemicu dan penghentian oleh model tetap jalan), model AI mengikuti artifact, dan cetak tidak tersedia.
