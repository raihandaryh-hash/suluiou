// Satu garis untuk tiap daerah: pembaca melihat letak daerahnya di antara semuanya.
import type { Sebaran as S } from "@/lib/rakBaca";
const angka = (n: number) => (Math.round(n * 10) / 10).toLocaleString("id-ID");
export function Sebaran({ s, ket }: { s: S; ket: string }) {
  const maks = Math.max(...s.titik, s.aku) * 1.04, U = [...s.titik].sort((a, b) => a - b), tengah = U[Math.floor(U.length / 2)], x = (n: number) => (100 * n) / maks;
  return <figure><div role="img" aria-label={`${s.nama}: ${angka(s.aku)} ${s.per}. Terendah ${angka(U[0])}, nilai tengah ${angka(tengah)}, tertinggi ${angka(U[U.length - 1])}.`}>
    <div className="relative h-7"><span className="absolute bottom-0 whitespace-nowrap rounded-full border-2 border-[#22304a] bg-[#ffc22e] px-2.5 text-base font-bold" style={{ left: `${x(s.aku)}%`, transform: `translateX(-${x(s.aku)}%)` }}>{angka(s.aku)}</span></div>
    <div className="relative mt-1 h-16 overflow-hidden rounded-xl bg-[#eef5f8]">{s.titik.map((n, i) => <span key={i} className="absolute inset-y-0 w-[2px] bg-[#22304a]" style={{ left: `${x(n)}%`, opacity: s.prov ? 0.55 : 0.2 }} />)}<span className="absolute inset-y-0 w-[5px] -translate-x-1/2 bg-[#ffc22e] outline outline-2 outline-[#22304a]" style={{ left: `${x(s.aku)}%` }} /></div>
    <div className="mt-1.5 flex justify-between text-base"><span>0</span><span>{s.per}</span><span>{angka(Math.max(...s.titik))}</span></div></div>
    <figcaption className="mt-1 text-base leading-snug">{ket}</figcaption></figure>;
}
