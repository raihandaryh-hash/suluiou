// Semua kalimat. Kejadiannya dari sumber (Tirto merangkum Tempo dan Kompas 1988, Ayo Tasik). Ucapan hanya yang dikutip wartawan.
export interface Kata { siapa?: "eroh" | "w0" | "ibu" | "anak" | "aku"; nama?: string; t: string; kecil?: string }
export const BUKA: Kata[] = [
  { t: "Pasirkadu, lereng Galunggung, 1985. Tiga tahun sesudah gunungnya meletus, sawah di bawah sana masih kering." },
  { siapa: "eroh", nama: "Eroh", t: "Ia menemukan mata air di atas tebing. Airnya tidak pernah sampai ke kampungnya." },
  { siapa: "eroh", nama: "Eroh", t: "Pilih petak yang bersinar untuk membuka jalan airnya. Air hanya mau mengalir mendatar atau turun." },
];
export const SELA: Record<number, Kata[]> = { 1: [{ siapa: "eroh", nama: "Eroh", t: "Cadas. Satu petak memakan waktu berhari-hari." }], 2: [{ siapa: "eroh", nama: "Eroh", t: "“Sakumaha maranéhna wé nu ngomong.”", kecil: "Terserah mereka mau bicara apa. Begitu jawabnya waktu orang menyebutnya gila, kenang anaknya." }] };
export const DATANG: Kata[] = [
  { t: "Empat puluh lima hari ia memahat sendirian." },
  { siapa: "w0", nama: "Pak RT", t: "Pak RT awalnya tidak percaya. Eroh memahat lagi di depannya." },
  { siapa: "w0", nama: "Pak RT dan warga", t: "Sembilan belas orang ikut turun. Sekarang satu petak selesai sekali jalan." },
];
export const P = { hari: (n: number) => `Hari ke-${n}`, pilih: "Pilih petak yang bersinar", buntu: "Air tidak bisa naik. Timbun satu petak, lalu cari jalan lain.", bareng: "Sekarang kalian memahat bersama", dekat: "Sawahnya sudah kelihatan" };
export const TAMAT = { judul: "Airnya sampai.", isi: "Ma Eroh dan warganya butuh sekitar dua setengah tahun. Salurannya melewati delapan bukit dan mengairi sawah sampai ke tiga desa.", tanya: "Di dekatmu, apa yang semua orang keluhkan tetapi belum ada yang mulai?" };
