// Mesin uap Bengkel: api di tungku menurut kapan terakhir disentuh, roda berputar menurut bagian yang sudah selesai, satu lampu per bagian.
// Cahayanya sungguhan: ruangannya hanya seterang api dan lampu yang sudah kamu nyalakan.
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { Lukis } from "@/jendela/lukis";
import { LANGIT } from "@/jendela/panggung";
export default function Mesin({ api, selesai, semua, jadi, nama }: { api: number; selesai: number; semua: number; jadi: boolean; nama: string }) {
  const c = useRef<HTMLCanvasElement>(null), diam = Boolean(useReducedMotion()), kini = useRef({ api, selesai, semua, jadi, diam }); kini.current = { api, selesai, semua, jadi, diam };
  useEffect(() => {
    const e = c.current; if (!e) return; let p: Lukis; try { p = new Lukis(e); } catch { return; } let hidup = true, rf = 0, putar = 0, lama = 0, laju = 0, nyala = 0, gambar = 0; const asap: Array<{ x: number; y: number; h: number; r: number }> = [];
    const lukis = (n: number) => {
      if (!hidup) return; rf = requestAnimationFrame(lukis); const { api: A, selesai: S, semua: N, jadi: J, diam: D } = kini.current; if (D && gambar > 40 && n - lama < 900) return; gambar++;
      const w = e.clientWidth, h = e.clientHeight; if (!w || !h) return; const s = 2, d = Math.min(window.devicePixelRatio || 1, 2), cw = Math.round(w * d), ch = Math.round(h * d); if (e.width !== cw || e.height !== ch) { e.width = cw; e.height = ch; } const W = Math.ceil(w / s), H = Math.ceil(h / s), dt = Math.min(0.05, (n - lama) / 1000 || 0), t = D ? 1 : n / 1000; lama = n;
      laju += ((J ? 5 : A > 0 ? 0.3 + (S / N) * 3.4 * A : 0) - laju) * Math.min(1, dt * 1.2); if (!D) putar += dt * laju; nyala += (S - nyala) * Math.min(1, dt * 2.5); const kelip = D ? 1 : 0.88 + Math.sin(t * 9) * 0.07 + Math.sin(t * 23) * 0.05, k = A * kelip, G = H - 19;
      if (!p.buka(W, H, G, -Math.round(W / 2) + 4, t, SUASANA)) return; const fx = -62, fy = -30; p.bilik([0, 0, 0, 0], ["#5b4636", "#8c6a4c", "#3c2a22"]); p.tanah({ lantai: true, warna: ["#5a4032", "#96704e"], jauh: 60 });
      p.lampu(fx, fy + 8, 70 + 120 * A, "#ff8a3c", 0.35 + 1.25 * k); p.lampu(W * 0.4, -90, 150, "#8fb4d8", 0.35); p.tapak(-10, 1, 74, 0.55); p.tapak(72, 1, 26, 0.5);
      for (let i = 0; i < N; i++) { const x = -52 + i * (104 / Math.max(1, N - 1)), b = Math.max(0, Math.min(1, nyala - i)), y = -H + 19 + 26; p.titik(x, -G, 1, y + G - 4, "#14101a"); p.balok(x, y - 4, x, y, 7, "#4a3a34"); p.titik(x - 2, y, 5, 5, b > 0.4 ? "#fff3c8" : "#6b5a5e", 1, { terang: b > 0.4 }); if (b > 0) { p.pendar(x, y + 2, 20, "#ffc25a", 0.55 * b); if (i % 2 === 0 || N < 5) p.lampu(x, y, 74, "#ffc878", 0.8 * b); } }
      const rx = 72, ry = -27, r = 23; p.balok(24, -46, rx + Math.cos(putar) * 11, ry + Math.sin(putar) * 11, 3, "#a8aab4"); p.sprite("mesin", 0, 1); for (let i = 0; i < 20; i++) { const a = putar + (i / 20) * 6.283, b = a + 0.33; p.balok(rx + Math.cos(a) * r, ry + Math.sin(a) * r, rx + Math.cos(b) * r, ry + Math.sin(b) * r, 5, i % 5 ? "#b8432f" : "#d9693c", 1); } for (let i = 0; i < 6; i++) { const a = putar + i * 1.047; p.balok(rx, ry, rx + Math.cos(a) * (r - 3), ry + Math.sin(a) * (r - 3), 2, "#e0a04a"); } p.balok(rx - 4, ry, rx + 4, ry, 8, "#ffc22e"); p.balok(rx, 1, rx, ry + 8, 5, "#4a3a34");
      if (A > 0) { p.pendar(fx, fy + 6, 52 * A + 16, "#ff7a2e", 0.34 * k); for (let i = 0; i < 9; i++) { const u = (t * 1.6 + i * 0.37) % 1; p.pendar(fx + Math.sin(i * 5 + t * 3) * 8 * (1 - u), fy + 14 - u * (8 + 14 * A), (7 * (1 - u) + 1) * (0.5 + A * 0.6), i % 2 ? "#ffb03c" : "#ff6e2a", 0.9 * (1 - u) * (0.5 + 0.5 * A)); } if (!D) for (let i = 0; i < 7; i++) { const u = (t * 0.4 + i * 0.29) % 1; p.titik(fx - 8 + Math.sin(t * 2 + i * 3) * 12 * u + i * 2, fy - u * 60, 1, 1, "#ffc060", (1 - u) * A, { terang: true }); } } else p.pendar(fx, fy + 10, 9, "#ff5a2a", 0.5);
      if (A > 0 && !D && Math.random() < dt * (3 + laju * 2)) asap.push({ x: 32, y: -121, h: 1, r: 3 + Math.random() * 2 }); for (const q of asap) { q.y -= dt * 15; q.x += dt * (3 + Math.sin(t + q.r) * 5); q.h -= dt * 0.42; q.r += dt * 5; p.pendar(q.x, q.y, q.r, [0.62, 0.58, 0.6], Math.max(0, q.h) * 0.4, 0.8); } while (asap.length && asap[0].h <= 0) asap.shift();
      p.sprite("pemuda0", -W * 0.5 + 22 < -92 ? -106 : -400, 6); p.tutup(cw, ch, { gelap: 0, teks: 0, pendar: 0.9 });
    };
    void p.siap().then(() => { if (hidup) rf = requestAnimationFrame(lukis); }).catch(() => { /* halamannya tetap berjalan tanpa gambar */ }); return () => { hidup = false; cancelAnimationFrame(rf); p.buang(); };
  }, []);
  return <canvas ref={c} role="img" aria-label={nama} className="block h-[300px] w-full bg-[#1a1420]" />;
}
const SUASANA = { ...LANGIT.dalam, ambienAtas: [0.3, 0.27, 0.36] as [number, number, number], ambienBawah: [0.17, 0.14, 0.2] as [number, number, number] };
