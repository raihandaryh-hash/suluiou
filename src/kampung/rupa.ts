/** Yang bisa muncul di kampung dari ide siswa. AI hanya memilih namanya dari daftar ini (salinannya di fungsi susun-jalan). */
export const RUPA = ["saung", "mural", "bengkel", "lapak", "papan", "kelas", "kebun", "panggung", "sumur", "perahu", "pohon", "lampu", "bacaan", "dapur", "lapangan", "klinik"] as const;
export type Rupa = (typeof RUPA)[number];
