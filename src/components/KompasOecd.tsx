// Kompas pelajar OECD, digambar ulang oleh Sulu (#112, #100). Konsep: OECD Learning Compass 2030 (© OECD 2019);
// gambar ini rancangan Sulu sendiri. Isi dan padanan Sulu: src/data/skillMapGel3Content.ts.
import { useState } from "react";
import { kompasOecd } from "@/data/skillMapGel3Content";
import { cn } from "@/lib/utils";

const C = 180; // pusat kanvas 360 x 360

function titik(r: number, sudut: number) {
  const a = ((sudut - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
}

/** Jalur cincin dari sudut a ke b (derajat, 0 = atas, searah jarum jam). */
function cincin(r1: number, r2: number, a: number, b: number) {
  const [x1, y1] = titik(r2, a);
  const [x2, y2] = titik(r2, b);
  const [x3, y3] = titik(r1, b);
  const [x4, y4] = titik(r1, a);
  const besar = b - a > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r2} ${r2} 0 ${besar} 1 ${x2} ${y2} L ${x3} ${y3} A ${r1} ${r1} 0 ${besar} 0 ${x4} ${y4} Z`;
}

const WARNA: Record<string, string> = {
  fondasi: "#E2E8F0",
  pengetahuan: "#DBEAFE",
  keterampilan: "#DCFCE7",
  sikap: "#FEF3C7",
  transformatif: "#EDE9FE",
  siklus: "#FCE7F3",
  agensi: "#E0F2FE",
  arah: "#FDE68A",
};

export default function KompasOecd() {
  const [pilih, setPilih] = useState<string>("arah");
  const aktif = kompasOecd.bagian.find((b) => b.id === pilih) ?? kompasOecd.bagian[0];
  const tebal = (id: string) => (pilih === id ? 2.5 : 1);
  const garis = (id: string) => (pilih === id ? "#0F172A" : "#94A3B8");

  return (
    <section className="max-w-2xl">
      <p className="text-xs font-semibold tracking-[0.2em] text-accent mb-3 uppercase">{kompasOecd.kicker}</p>
      <h4 className="font-heading font-semibold text-xl text-foreground tracking-tight leading-snug mb-2">{kompasOecd.judul}</h4>
      <p className="text-sm text-foreground/75 leading-relaxed mb-4">{kompasOecd.pengantar}</p>

      <div className="grid gap-4 md:grid-cols-[minmax(0,320px)_1fr] items-start">
        <svg viewBox="0 0 360 360" className="w-full max-w-[320px] mx-auto" role="img" aria-label="Gambar kompas pelajar: fondasi inti di tengah, lalu pengetahuan, keterampilan, sikap dan nilai, tiga kompetensi transformatif, siklus antisipasi aksi refleksi, dan jarum menuju kesejahteraan bersama 2030">
          {/* siklus antisipasi, aksi, refleksi (cincin terluar) */}
          <path d={cincin(136, 152, 0.5, 359.5)} fill={WARNA.siklus} stroke={garis("siklus")} strokeWidth={tebal("siklus")} onClick={() => setPilih("siklus")} className="cursor-pointer" />
          {/* tiga kompetensi transformatif */}
          <path d={cincin(106, 134, 0.5, 359.5)} fill={WARNA.transformatif} stroke={garis("transformatif")} strokeWidth={tebal("transformatif")} onClick={() => setPilih("transformatif")} className="cursor-pointer" />
          {/* pengetahuan, keterampilan, sikap dan nilai */}
          <path d={cincin(50, 104, 0, 120)} fill={WARNA.pengetahuan} stroke={garis("pengetahuan")} strokeWidth={tebal("pengetahuan")} onClick={() => setPilih("pengetahuan")} className="cursor-pointer" />
          <path d={cincin(50, 104, 120, 240)} fill={WARNA.keterampilan} stroke={garis("keterampilan")} strokeWidth={tebal("keterampilan")} onClick={() => setPilih("keterampilan")} className="cursor-pointer" />
          <path d={cincin(50, 104, 240, 360)} fill={WARNA.sikap} stroke={garis("sikap")} strokeWidth={tebal("sikap")} onClick={() => setPilih("sikap")} className="cursor-pointer" />
          {/* fondasi inti */}
          <circle cx={C} cy={C} r={48} fill={WARNA.fondasi} stroke={garis("fondasi")} strokeWidth={tebal("fondasi")} onClick={() => setPilih("fondasi")} className="cursor-pointer" />
          {/* jarum ke arah kesejahteraan */}
          <g onClick={() => setPilih("arah")} className="cursor-pointer">
            <polygon points={`${C},14 ${C - 9},${C - 40} ${C + 9},${C - 40}`} fill={pilih === "arah" ? "#B45309" : "#D97706"} />
            <circle cx={C} cy={14} r={8} fill={WARNA.arah} stroke="#B45309" />
          </g>
          {/* agensi: sosok kecil di bawah */}
          <g onClick={() => setPilih("agensi")} className="cursor-pointer">
            <rect x={C - 54} y={336} width={108} height={22} rx={11} fill={WARNA.agensi} stroke={garis("agensi")} strokeWidth={tebal("agensi")} />
            <text x={C} y={351} textAnchor="middle" fontSize={11} fill="#0F172A">agensi + ko-agensi</text>
          </g>
          {/* label */}
          <text x={C} y={C + 4} textAnchor="middle" fontSize={11} fill="#0F172A" pointerEvents="none">Fondasi inti</text>
          <text x={titik(78, 60)[0]} y={titik(78, 60)[1] + 4} textAnchor="middle" fontSize={11} fill="#1E3A8A" pointerEvents="none">Pengetahuan</text>
          <text x={titik(78, 180)[0]} y={titik(78, 180)[1] + 4} textAnchor="middle" fontSize={11} fill="#166534" pointerEvents="none">Keterampilan</text>
          <text x={titik(78, 300)[0]} y={titik(78, 300)[1] + 4} textAnchor="middle" fontSize={11} fill="#92400E" pointerEvents="none">Sikap, nilai</text>
          <text x={titik(120, 135)[0]} y={titik(120, 135)[1] + 4} textAnchor="middle" fontSize={10} fill="#5B21B6" pointerEvents="none">transformatif</text>
          {/* label siklus mengikuti lengkung bawah cincin terluar */}
          <defs>
            <path id="lengkung-siklus" d={`M ${titik(144, 240)[0]} ${titik(144, 240)[1]} A 144 144 0 0 0 ${titik(144, 120)[0]} ${titik(144, 120)[1]}`} />
          </defs>
          <text fontSize={10} fill="#9D174D" pointerEvents="none">
            <textPath href="#lengkung-siklus" startOffset="50%" textAnchor="middle" dominantBaseline="middle">antisipasi · aksi · refleksi</textPath>
          </text>
        </svg>

        <div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Bagian kompas">
            {kompasOecd.bagian.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={pilih === b.id}
                onClick={() => setPilih(b.id)}
                className={cn(
                  "text-xs px-3 py-1.5 rounded-full border transition-all",
                  pilih === b.id ? "bg-foreground text-background border-foreground" : "bg-background border-border text-foreground/80 hover:border-primary/50",
                )}
              >
                {b.nama}
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-border bg-card px-4 py-3" aria-live="polite">
            <p className="font-heading font-medium text-base text-foreground">{aktif.nama}</p>
            <p className="text-sm text-foreground/75 leading-relaxed mt-1">{aktif.isi}</p>
            <p className="text-sm leading-relaxed mt-2">
              <span className="font-semibold text-foreground/85">Di Sulu: </span>
              <span className="text-foreground/80">{aktif.sulu}</span>
            </p>
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-3">{kompasOecd.atribusi}</p>
    </section>
  );
}
