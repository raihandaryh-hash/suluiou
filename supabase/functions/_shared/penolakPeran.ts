// Saringan judul peran, hanya untuk yang disebut Raihan sendiri: jabatan kecil di desa yang dideretkan sebagai tujuan
// (15 Nov 2026) dan influencer (30 Mei). Pilihan selebihnya diserahkan ke arahan AI: kata umum seperti "petugas" atau "pengurus"
// pernah membuang "Petugas laboratorium" dan "Pengurus koperasi". Memimpin desa boleh muncul (Raihan 27 Jul 2026).
export const PERAN_DITOLAK = new RegExp([
  String.raw`\b(ketua|pengurus|penggerak|anggota)\s+(rt|rw|bpd|pkk|karang\s*taruna|pokdarwis)\b`,
  String.raw`\b(sekretaris|perangkat|staf|aparat)\s+(desa|kelurahan|kampung)\b`, String.raw`\bsekdes\b`,
  String.raw`^\s*(kader|relawan)\b`, String.raw`\bpendamping\s+(lokal\s+)?desa\b`, String.raw`\bpendamping\s+pkh\b`,
  String.raw`\binfluencer\b`, String.raw`\bselebgram\b`,
].join("|"), "i");
