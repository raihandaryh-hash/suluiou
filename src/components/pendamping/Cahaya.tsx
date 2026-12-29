// Seratus cahaya di atas kanvas. Yang sedang disebut turun berbaris sepuluh-sepuluh supaya bisa dihitung; sisanya meredup di atas.
import { useEffect, useRef } from "react";

const N = 100;
function acak(benih: string) { let h = 2166136261; for (const c of benih) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
type Titik = { u: number; v: number; x: number; y: number; t: number; fase: number };

/** `n` cahaya yang disebut; `kamu` satu cahaya emas; `berdua` cahayamu dan satu orang yang kamu pilih, tersambung. */
export function Cahaya({ benih, n, kamu, berdua, mekar, label, className }: { benih: string; n: number; kamu?: boolean; berdua?: boolean; /** Memecah dari satu titik desa menjadi seratus. */ mekar?: boolean; label: string; className?: string }) {
  const el = useRef<HTMLCanvasElement>(null), mau = useRef({ n, kamu, berdua }), pecah = useRef(mekar);
  mau.current = { n, kamu, berdua };
  const bangun = useRef<() => void>(() => {});
  useEffect(() => { bangun.current(); }, [n, kamu, berdua]);
  useEffect(() => {
    const c = el.current, g = c?.getContext("2d"); if (!c || !g) return;
    const r = acak(benih), diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const urut = Array.from({ length: N }, (_, i) => i).sort(() => r() - 0.5);
    const P: Titik[] = Array.from({ length: N }, (_, i) => ({ u: ((i % 10) + 0.5 + (r() - 0.5) * 0.95) / 10, v: (Math.floor(i / 10) + 0.5 + (r() - 0.5) * 0.95) / 10, x: 0, y: 0, t: 0, fase: r() * 6.28 }));
    const dekat = P.map((p, i) => ({ i, j: Math.hypot(p.u - 0.42, p.v - 0.5) })).sort((a, b) => a.j - b.j)[0].i, teman = P.map((p, i) => ({ i, j: Math.abs(Math.hypot(p.u - P[dekat].u, p.v - P[dekat].v) - 0.3) + (i === dekat ? 9 : 0) })).sort((a, b) => a.j - b.j)[0].i;
    const lampu = (warna: string) => { const s = document.createElement("canvas"); s.width = s.height = 64; const k = s.getContext("2d")!, w = k.createRadialGradient(32, 32, 0, 32, 32, 32); w.addColorStop(0, `rgba(${warna},1)`); w.addColorStop(0.16, `rgba(${warna},.95)`); w.addColorStop(0.3, `rgba(${warna},.28)`); w.addColorStop(1, `rgba(${warna},0)`); k.fillStyle = w; k.fillRect(0, 0, 64, 64); return s; };
    const hangat = lampu("255,226,170"), emas = lampu("240,180,60"), dingin = lampu("150,176,206");
    let W = 0, H = 0, raf = 0, awal = true, garis = 0;
    const ukur = () => { if (W === c.clientWidth && H === c.clientHeight) return; const d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); awal = !(pecah.current && !diam); if (!awal) { pecah.current = false; for (const p of P) { p.x = W / 2; p.y = H / 2; p.t = 1; } } };
    const lukis = (ms: number) => {
      const { n: k, kamu: aku, berdua: dua } = mau.current, hitung = !aku && !dua && k > 0, baris = Math.ceil(k / 10), s = Math.min(34, (W - 24) / 10, (H * 0.74) / Math.max(1, baris)), bawah = hitung ? baris * s + 22 : 0, laju = diam || awal ? 1 : 0.085;
      g.clearRect(0, 0, W, H);
      const urutan = new Map(urut.slice(0, k).map((id, i) => [id, i]));
      garis += ((dua ? 1 : 0) - garis) * laju;
      if (garis > 0.02) { const a = P[dekat], b = P[teman], w = g.createLinearGradient(a.x, a.y, b.x, b.y); w.addColorStop(0, `rgba(240,180,60,${0.9 * garis})`); w.addColorStop(1, `rgba(255,226,170,${0.7 * garis})`); g.strokeStyle = w; g.lineWidth = 2; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(a.x + (b.x - a.x) * garis, a.y + (b.y - a.y) * garis); g.stroke(); }
      P.forEach((p, i) => {
        const j = hitung ? urutan.get(i) : undefined, nyala = aku || dua ? i === dekat || (dua && i === teman) : !hitung || j !== undefined;
        const tx = j === undefined ? 14 + p.u * (W - 28) : (W - Math.min(k, 10) * s) / 2 + ((j % 10) + 0.5) * s, ty = j === undefined ? 12 + p.v * (H - bawah - 24) : H - bawah + 11 + (Math.floor(j / 10) + 0.5) * s;
        p.x += (tx - p.x) * laju; p.y += (ty - p.y) * laju; p.t += ((nyala ? (hitung || aku || dua ? 1 : 0.88) : 0.2) - p.t) * laju;
        const kedip = diam ? 1 : 0.9 + 0.1 * Math.sin(ms / 900 + p.fase), besar = (i === dekat && (aku || dua) ? 74 : i === teman && dua ? 60 : j !== undefined ? 34 : 26) * (0.7 + 0.3 * p.t);
        g.globalAlpha = Math.min(1, p.t * kedip); g.drawImage(i === dekat && (aku || dua) ? emas : p.t > 0.4 ? hangat : dingin, p.x - besar / 2, p.y - besar / 2, besar, besar);
      });
      g.globalAlpha = 1; awal = false;
      if (!diam) raf = requestAnimationFrame(lukis);
    };
    const mulai = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(lukis); };
    bangun.current = mulai; ukur(); mulai();
    const o = new ResizeObserver(() => { ukur(); mulai(); }); o.observe(c); document.addEventListener("visibilitychange", mulai);
    return () => { cancelAnimationFrame(raf); o.disconnect(); document.removeEventListener("visibilitychange", mulai); bangun.current = () => {}; };
  }, [benih]);
  return <canvas ref={el} role="img" aria-label={label} className={className} />;
}
