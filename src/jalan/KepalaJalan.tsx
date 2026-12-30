// Tiap halaman Sulu adalah satu tempat di jalan yang sama. Di puncaknya tampak bangunannya; mengetuknya membawa siswa kembali ke jalan, di depan bangunan itu.
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import alamat from "./gambar.png";
import LETAK from "./gambar.json";

type Tempat = "rumah" | "kebun" | "masjid" | "sekolah" | "ronda" | "posyandu" | "penunjuk" | "menara" | "baca" | "angkot" | "sungai";
const L = LETAK as unknown as Record<string, [number, number, number, number, number, number]>;
/** Halaman mana ada di bangunan mana. Sama dengan pintu yang dibuka tiap bangunan di jalan. */
const DI: Array<[RegExp, Tempat, string]> = [[/^\/(mukadimah)/, "masjid", "Masjid"], [/^\/(insight|compass|programs|tumbuh|guru-bk)/, "sekolah", "Sekolah"], [/^\/(baca|glossary|skill-map)/, "baca", "Rumah baca"], [/^\/tirai/, "angkot", "Angkot"], [/^\/(obor|panggil|kakak)/, "ronda", "Pos ronda"], [/^\/bila-tidak/, "posyandu", "Posyandu"], [/^\/(jalan-bakti|sintesis|ringkasan)/, "penunjuk", "Papan penunjuk jalan"], [/^\/tangga/, "menara", "Suar di bukit"], [/^\/(rencana-aksi)/, "kebun", "Kebun skill"], [/^\/(kenali-dirimu|proposal-diri|orang-tua|lembar|jawaban)/, "rumah", "Rumah"], [/^\/kisah/, "sungai", "Tepi sungai"]];
export const tempatDari = (p: string) => DI.find(([r]) => r.test(p)) ?? null;
/** [gambar, geser dari tengah, turun dari jalan] */
const ISI: Record<Tempat, Array<[string, number, number]>> = {
  rumah: [["kelapa2", -92, -22], ["rindang", 92, -26], ["rumahku", 0, -18], ["ayam", -48, 8], ["aku3", 44, 4]], kebun: [["rumahku", -112, -20], ["pisang", 104, -20], ...Array.from({ length: 12 }, (_, i): [string, number, number] => [`tanam${[3, 1, 2, 0, 2, 3, 1, 0, 2, 1, 3, 0][i]}${i % 4}`, -56 + (i % 6) * 24 + (i > 5 ? 10 : 0), -16 + Math.floor(i / 6) * 11]), ["aku3", 98, 5]],
  masjid: [["rindang2", -122, -24], ["masjid", 0, -18], ["orang_difabel", 96, 4], ["aku3", 122, 5]], sekolah: [["rindang", -142, -24], ["sekolah", 0, -20], ["warga1", 58, 2], ["warga5", 80, 5], ["aku3", -104, 5]], ronda: [["kelapa", -96, -22], ["ronda", 0, -14], ["warga7", 62, 3], ["warga2", 88, 5], ["aku3", -60, 5]], posyandu: [["rindang", 100, -24], ["posyandu", 0, -18], ["orang_gizi", 58, 4], ["warga0", 78, 3], ["aku3", -58, 5]],
  penunjuk: [["rindang", -78, -24], ["rumah3", 96, -22], ["penunjuk", 0, -4], ["aku3", 34, 5]], menara: [["rindang2", -124, -24], ["rindang", 118, -24], ["menara", 0, -8], ["penjaga", -58, 3], ["aku3", -84, 5]], baca: [["rindang2", -98, -24], ["baca", 0, -18], ["hal_buku", 62, -2], ["aku3", -48, 5]], angkot: [["rumah2", -108, -22], ["kelapa2", 92, -22], ["angkot", 0, 0], ["aku3", -72, 5]], sungai: [["kelapa", -112, -22], ["rumah1", 102, -22], ["jembatan", 0, 6], ["bangku", -92, 10], ["aku3", 0, 0]],
};
let muat: Promise<HTMLImageElement> | null = null;
const gambar = () => (muat ??= new Promise((r, t) => { const i = new Image(); i.onload = () => r(i); i.onerror = t; i.src = alamat; }));
function lukis(c: HTMLCanvasElement, im: HTMLImageElement, t: Tempat, malam: boolean) {
  const s = 1.5, w = Math.ceil(c.clientWidth / s), h = Math.ceil(c.clientHeight / s), g = c.getContext("2d"); if (!g || !w) return; c.width = w; c.height = h; g.imageSmoothingEnabled = false; const G = h - 16, m = Math.round(w / 2);
  const gr = g.createLinearGradient(0, 0, 0, G); gr.addColorStop(0, "#a9dcf2"); gr.addColorStop(1, "#e4f5ec"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (const [a, b, d, f, p] of [["#bcd3d2", "#87adb9", 46, 61, 1], ["#d9d6a4", "#8f9f6b", 28, 43, 3]] as const) for (let x = 0; x < w; x++) { const y = Math.round(G - d - 12 * Math.sin((x - m) / f + p) - 5 * Math.sin((x - m) / (f * 0.4) + p)); g.fillStyle = a; g.fillRect(x, y, 1, G - y); g.fillStyle = b; g.fillRect(x, y, 1, 1); for (let k = 1; k < 6; k++) if ((x + k) % (k + 1) === 0) g.fillRect(x, y + k * k * 2 + 2, 1, 1); }
  g.fillStyle = "#9bc95a"; g.fillRect(0, G - 24, w, 24); g.fillStyle = "#5aa552"; for (let x = 0; x < w; x += 7) g.fillRect(x, G - 22 + ((x * 37) % 9), 1, 2); g.fillStyle = "#ead08a"; g.fillRect(0, G - 9, w, 25); g.fillStyle = "#c79a5c"; g.fillRect(0, G - 10, w, 1); for (let x = 5; x < w; x += 29) g.fillRect(x, G + 3 + ((x * 5) % 7), 3, 1);
  if (t === "sungai") for (let y = -24; y < 16; y++) { const q = Math.round(Math.sin(y / 9) * 5 + y * 0.3); g.fillStyle = "#1e1a29"; g.fillRect(m - 59 + q, G + y, 118, 1); g.fillStyle = "#7fbfd6"; g.fillRect(m - 58 + q, G + y, 116, 1); if (y % 4 === 0) { g.fillStyle = "#fff6de"; for (let k = 0; k < 5; k++) g.fillRect(m - 52 + q + ((k * 23 + y * 5 + 200) % 104), G + y, 7, 1); } }
  for (const [n, x, y] of ISI[t]) { const q = L[n]; if (q) g.drawImage(im, q[0], q[1], q[2], q[3], m + x - q[4], G + y - q[5], q[2], q[3]); }
  if (malam) { g.globalCompositeOperation = "multiply"; g.fillStyle = "#7284cf"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over"; }
}
export function KepalaJalan() {
  const { pathname } = useLocation(), D = tempatDari(pathname), t = D?.[1] ?? null, c = useRef<HTMLCanvasElement>(null);
  useEffect(() => { document.body.classList.toggle("di-jalan", Boolean(t)); return () => document.body.classList.remove("di-jalan"); }, [t]);
  useEffect(() => { const e = c.current; if (!e || !t) return; let hidup = true; const j = new Date().getHours(), malam = j >= 19 || j < 5, gb = () => void gambar().then((i) => { if (hidup) lukis(e, i, t, malam); }, () => { /* tanpa gambar, halamannya tetap terbaca */ }); gb(); const r = new ResizeObserver(gb); r.observe(e); return () => { hidup = false; r.disconnect(); }; }, [t]);
  if (!D || !t) return null;
  return <Link to="/seratus" onClick={() => { try { sessionStorage.setItem("sulu_jalan_di", t); } catch { /* mulai dari rumah */ } }} aria-label={`${D[2]}. Kembali ke jalan kampung`} className={cn("group block print:hidden focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#ffc22e]")}>
    <canvas ref={c} aria-hidden className={cn("block w-full bg-[#a9dcf2]", t === "menara" || t === "masjid" ? "h-[210px]" : "h-[156px]")} style={{ imageRendering: "pixelated" }} /><span aria-hidden className="tepi-kain block h-[15px]" /></Link>;
}
