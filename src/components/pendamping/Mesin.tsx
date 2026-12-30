// Gambar mesin uap Bengkel: api di tungku menurut kapan terakhir disentuh, roda berputar menurut bagian yang sudah selesai, satu lampu per bagian.
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import alamat from "@/jendela/kisah.png";
import LETAK from "@/jendela/kisah.json";
const Q = (LETAK as unknown as Record<string, [number, number, number, number, number, number]>).mesin, L = LETAK as unknown as Record<string, [number, number, number, number, number, number]>;
export default function Mesin({ api, selesai, semua, jadi, nama }: { api: number; selesai: number; semua: number; jadi: boolean; nama: string }) {
  const c = useRef<HTMLCanvasElement>(null), diam = Boolean(useReducedMotion()), kini = useRef({ api, selesai, semua, jadi }); kini.current = { api, selesai, semua, jadi };
  useEffect(() => {
    const e = c.current; if (!e) return; const g = e.getContext("2d"); if (!g) return; let hidup = true, rf = 0, putar = 0, lama = 0, laju = 0; const im = new Image(), asap: Array<{ x: number; y: number; h: number; r: number }> = [];
    const lukis = (n: number) => {
      if (!hidup) return; const { api: A, selesai: S, semua: N, jadi: J } = kini.current, s = 2, W = Math.ceil(e.clientWidth / s), H = Math.ceil(e.clientHeight / s); if (e.width !== W || e.height !== H) { e.width = W; e.height = H; } const dt = Math.min(0.05, (n - lama) / 1000 || 0), t = n / 1000, m = Math.round(W / 2) - 21, G = H - 22; lama = n; g.imageSmoothingEnabled = false;
      laju += ((J ? 5 : A > 0 ? 0.25 + (S / N) * 3.2 * A : 0) - laju) * Math.min(1, dt * 1.2); putar += dt * laju;
      g.fillStyle = "#231c2b"; g.fillRect(0, 0, W, H); g.fillStyle = "#2d2436"; for (let y = 8; y < G; y += 13) for (let x = (Math.floor(y / 13) % 2) * 14 - 14; x < W; x += 28) g.fillRect(x, y, 26, 11); g.fillStyle = "#1e1a29"; g.fillRect(0, G, W, 1); g.fillStyle = "#5b4636"; g.fillRect(0, G + 1, W, H); g.fillStyle = "#463529"; for (let x = 0; x < W; x += 23) g.fillRect(x, G + 1, 1, H);
      const fx = m - 53, fy = G - 23, k = A * (0.86 + (diam ? 0 : Math.sin(t * 7) * 0.08 + Math.sin(t * 13) * 0.06)); g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(fx, fy, 2, fx, fy, 95 * k + 8); q.addColorStop(0, `rgba(255,150,50,${0.55 * k})`); q.addColorStop(1, "rgba(255,120,30,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
      // Sabuk dan roda gila.
      const rx = m + 80, ry = G - 34, r = 30; g.strokeStyle = "#1e1a29"; g.lineWidth = 3; g.beginPath(); g.moveTo(m + 34, G - 48); g.lineTo(rx + Math.cos(putar) * 15, ry + Math.sin(putar) * 15); g.stroke(); g.strokeStyle = "#8d8f98"; g.lineWidth = 1.5; g.stroke();
      if (im.complete && im.width) g.drawImage(im, Q[0], Q[1], Q[2], Q[3], m - Q[4], G + 2 - Q[5], Q[2], Q[3]);
      g.lineWidth = 9; g.strokeStyle = "#1e1a29"; g.beginPath(); g.arc(rx, ry, r, 0, 6.3); g.stroke(); g.lineWidth = 6; g.strokeStyle = "#c8402f"; g.stroke(); for (let i = 0; i < 6; i++) { const a = putar + i * 1.047; g.lineWidth = 4; g.strokeStyle = "#1e1a29"; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * (r - 4), ry + Math.sin(a) * (r - 4)); g.stroke(); g.lineWidth = 2; g.strokeStyle = "#f29a4a"; g.stroke(); } g.fillStyle = "#1e1a29"; g.fillRect(rx - 5, ry - 5, 10, 10); g.fillStyle = "#ffc22e"; g.fillRect(rx - 3, ry - 3, 6, 6); g.fillStyle = "#1e1a29"; g.fillRect(rx - 3, ry + 8, 7, G - ry - 7);
      if (A > 0) for (let i = 0; i < 9; i++) { const u = (t * 1.7 + i * 0.37) % 1, h = 3 + 13 * k * (1 - Math.abs(i - 4) / 6); g.fillStyle = ["#e8693a", "#f29a4a", "#ffc22e"][i % 3]; g.fillRect(fx - 8 + i * 2, Math.round(fy + 6 - h * (diam ? 0.8 : 0.55 + 0.45 * Math.abs(Math.sin(t * 5 + i * 1.3)))), 2, Math.round(h)); if (!diam && u < 0.06 * k) asap.push({ x: m + 28 + Math.random() * 3, y: G - 106, h: 1, r: 2 + Math.random() * 3 }); }
      for (const p of asap) { p.y -= dt * 17; p.x += dt * (4 + Math.sin(t + p.r) * 5); p.h -= dt * 0.4; p.r += dt * 3; g.globalAlpha = Math.max(0, p.h) * 0.5; g.fillStyle = "#c9c4b6"; g.fillRect(Math.round(p.x - p.r), Math.round(p.y - p.r), Math.round(p.r * 2), Math.round(p.r * 2)); } g.globalAlpha = 1; while (asap.length && asap[0].h <= 0) asap.shift();
      for (let i = 0; i < N; i++) { const x = m - 42 + i * 12, ya = i < S, y = 12; g.fillStyle = "#1e1a29"; g.fillRect(x - 1, 0, 1, y); g.fillRect(x - 5, y, 10, 11); g.fillStyle = ya ? "#ffe08a" : "#4b4152"; g.fillRect(x - 4, y + 1, 8, 9); if (ya) { g.globalCompositeOperation = "lighter"; const l = g.createRadialGradient(x, y + 5, 1, x, y + 5, 22); l.addColorStop(0, "rgba(255,214,110,.45)"); l.addColorStop(1, "rgba(255,194,46,0)"); g.fillStyle = l; g.fillRect(x - 22, y - 17, 44, 44); g.globalCompositeOperation = "source-over"; } }
      if (im.complete && im.width) { const a = L.pemuda0; if (a) g.drawImage(im, a[0], a[1], a[2], a[3], m - 96 - a[4], G + 8 - a[5], a[2], a[3]); }
      if (!diam || n < 1500) rf = requestAnimationFrame(lukis);
    };
    im.onload = () => { rf = requestAnimationFrame(lukis); }; im.src = alamat; return () => { hidup = false; cancelAnimationFrame(rf); };
  }, [diam, api, selesai, jadi]);
  return <canvas ref={c} role="img" aria-label={nama} className="block h-[270px] w-full bg-[#231c2b]" style={{ imageRendering: "pixelated" }} />;
}
