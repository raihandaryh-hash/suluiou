import { GAYA_COBA, pakaiGaya } from "./gayaCoba";
import "./simpanan";
import { createRoot } from "react-dom/client";
import { db, siapkanContoh, simpanDb } from "./server";
import App from "@/App";
import { masukSebagai } from "./klien";
import "@/index.css";
import "@/styles/kampung-rupa.css";
import { muatUlangKe } from "./ruter";
import { kunciTautan } from "./alamat";
import { baca, tulis } from "./simpanan";

const SEMINGGU = 7 * 24 * 60 * 60 * 1000;

function seminggu() {
  const mundur = (d: unknown) => {
    const alur = (d as { alur?: { langkahPada?: number } } | null)?.alur;
    if (alur?.langkahPada) alur.langkahPada -= SEMINGGU;
  };
  (db.tabel.phase_3_jalan_bakti ?? []).forEach((b) => mundur(b.data));
  simpanDb();
  Object.keys(localStorage).filter((k) => k.startsWith("sulu.perangkat.v1.phase_3")).forEach((k) => {
    const s = JSON.parse(localStorage.getItem(k)!);
    mundur(s.data);
    localStorage.setItem(k, JSON.stringify(s));
  });
  muatUlangKe("/jalan-bakti");
}

/** Contoh perbuatan teman sedesa, supaya kampung bersama bisa dilihat terisi. */
function isiKampung() {
  const C: Array<[string, string, number]> = [["uang", "lapak", 5], ["berhenti", "bengkel", 2], ["air", "sumur", 3], ["gizi", "dapur", 1], ["bencana", "pohon", 2], ["judol", "lapangan", 3]];
  tulis("percobaan.kampung", C.flatMap(([orang, rupa, n]) => Array.from({ length: n }, (_, i) => ({ orang, rupa, hari: `2026-12-${10 + i}`, contoh: "ya" })))); muatUlangKe("/seratus");
}
function masukSiswa() {
  const a = { id: crypto.randomUUID(), email: "siswa@percobaan.invalid", app_metadata: { peran: "siswa" }, user_metadata: { full_name: "Siswa contoh", track: "siswa" } };
  db.akun.push(a); simpanDb(); masukSebagai(a); setTimeout(() => muatUlangKe("/seratus"), 300);
}
/** Membuka tautan terakhir seperti penerimanya; sebelum ada, membuka ruang penerima itu. */
const sebagai = (untuk: string, cadangan: string) => muatUlangKe(baca<string>(kunciTautan(untuk)) ?? cadangan);

function Bilah() {
  const tombol = "underline underline-offset-4";
  return (
    <details style={{ background: "#14283c", color: "#fff", padding: "6px 16px", fontSize: 13 }}>
      <summary style={{ cursor: "pointer" }}>Percobaan: ganti gaya gambar, masuk, atau ganti peran</summary>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", padding: "8px 0" }}>
      <span>Isian hanya tersimpan di peramban ini. Kode siswa: <b>SULU 2345</b></span>
      <button type="button" className={tombol} onClick={() => window.dispatchEvent(new CustomEvent("percobaan:layar", { detail: "/seratus" }))}>Buka kampung</button>
      <span>Gaya gambar kampung:</span>{GAYA_COBA.map((g, i) => <button key={g} type="button" className={tombol} onClick={() => pakaiGaya(i)}>{g}</button>)}
      <button type="button" className={tombol} onClick={masukSiswa}>Masuk sebagai siswa (menyalakan AI)</button>
      <button type="button" className={tombol} onClick={() => muatUlangKe("/kakak")}>Bawa satu kelas</button>
      <button type="button" className={tombol} onClick={isiKampung}>Isi contoh teman sedesa</button>
      <button type="button" className={tombol} onClick={seminggu}>Seminggu kemudian</button>
      <button type="button" className={tombol} onClick={() => sebagai("ortu", "/orang-tua")}>Jadi orang tua</button>
      <button type="button" className={tombol} onClick={() => sebagai("bk", "/guru-bk")}>Jadi Guru BK</button>
      <button type="button" className={tombol} onClick={() => sebagai("cermin", "/kenali-dirimu#cermin")}>Jadi orang terdekat</button>
      <button type="button" className={tombol} onClick={() => sebagai("jawaban", "/proposal-diri")}>Jadi siswa yang dijawab</button>
      <button type="button" className={tombol} onClick={() => sebagai("obor", "/obor")}>Jadi penerima obor</button>
      <button type="button" className={tombol} onClick={() => sebagai("panggil", "/kisah")}>Jadi siswa yang dipanggil</button>
      <button type="button" className={tombol} onClick={() => { localStorage.clear(); sessionStorage.clear(); db.tabel = {}; db.akun = []; db.token = {}; void siapkanContoh().then(() => window.location.reload()); }}>Mulai dari awal</button>
    </div></details>
  );
}

void siapkanContoh().then(() => {
  createRoot(document.getElementById("bilah")!).render(<Bilah />);
  createRoot(document.getElementById("root")!).render(<App />);
});

window.addEventListener("percobaan:rupa", (e) => pakaiGaya((e as CustomEvent<number>).detail));
