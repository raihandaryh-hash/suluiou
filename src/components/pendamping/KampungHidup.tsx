// Rumah, kebun skill, dan janji di dalam kampung. Isinya milik halaman yang sudah ada: Kenali Dirimu, Peta Keterampilan, dan Obor.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RujukanDistress from "@/components/RujukanDistress";
import { HIDUP as H, SKILL_KATA, TANYA_RUMAH } from "@/data/kampungContent";
import { WAJAH, type IdSuka, type IdWajah } from "@/data/seratusContent";
import { hrefPeta } from "@/data/skillMapGel2Content";
import { useSimpanOtomatis } from "@/hooks/useSimpanOtomatis";
import { periksaDistress } from "@/lib/distress";
import { SKILL, tinggiSkill } from "@/lib/kampungku";
import { bacaFase } from "@/lib/perangkat";
import { bacaLs } from "@/lib/daftarAkun";
import { catatTanda } from "@/lib/menara";
import type { Hasil } from "@/lib/obor";
import { pendek, sampaiKe, type Peduli } from "@/lib/seratus";
import { cn } from "@/lib/utils";
import { tegas, tinta, utama } from "./gayaKampung";

const isian = cn(tinta, "w-full rounded-2xl border-2 bg-white p-3 text-lg leading-snug placeholder:text-[#22304a]/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22304a]"), garis = "min-h-11 text-base underline underline-offset-4";
const LS = "sulu_phase2a";
export function Bahaya({ t }: { t: string }) { const b = periksaDistress(t); return b.cocok ? <div className="mt-3 rounded-2xl border-2 border-[#22304a] p-3"><RujukanDistress tingkat={b.tingkat ?? "tanda_berat"} /></div> : null; }

export function Rumah({ uid }: { uid: string | null }) {
  const [a, setA] = useState<Record<string, string>>({}), [siap, setSiap] = useState(false), [i, setI] = useState(0), [simpanan, setSimpanan] = useState(false);
  useEffect(() => { let hidup = true; void (async () => { let isi = bacaLs<Record<string, string>>(LS, {}); if (uid) { const r = await bacaFase("phase_2a_inventory", uid); if (r.error) return; isi = (r.data?.data ?? {}) as Record<string, string>; } if (!hidup) return; setA(isi); setI(Math.max(0, TANYA_RUMAH.findIndex((q) => !(isi[q.id] ?? "").trim()))); setSiap(true); })(); return () => { hidup = false; }; }, [uid]);
  const { simpan } = useSimpanOtomatis({ tabel: "phase_2a_inventory", kunciLokal: LS, uid, data: a, siap });
  const q = TANYA_RUMAH[i], v = a[q.id] ?? "", lanjut = () => { setSimpanan(false); setI((i + 1) % TANYA_RUMAH.length); };
  return <div key={q.id}><p className="text-base font-semibold">{H.tanya(q.siapa)}</p><label htmlFor="km-jawab" className="mt-1 block font-tulis text-[1.6rem] font-bold leading-[1.2]">{q.t}</label>
    <textarea id="km-jawab" rows={3} disabled={!siap} value={v} placeholder={H.jawab} className={cn(isian, "mt-3")} onChange={(e) => { const t = e.target.value; setSimpanan(false); setA((x) => ({ ...x, [q.id]: t })); }} /><Bahaya t={v} />
    <p aria-live="polite" className="mt-2 min-h-6 text-base">{simpanan ? H.tersimpan : ""}</p>
    <div className="mt-1 flex items-center gap-4"><button type="button" disabled={!v.trim()} className={cn(utama, "flex-1 disabled:opacity-50")} onClick={() => { if (simpanan) lanjut(); else void simpan().then((x) => { setSimpanan(x); if (x && TANYA_RUMAH.filter((y) => (a[y.id] ?? "").trim()).length > 1) catatTanda("kenali"); }); }}>{simpanan ? H.lain : H.simpan}</button>{!simpanan && <button type="button" className={garis} onClick={lanjut}>{H.lain}</button>}</div>
    <Link to="/kenali-dirimu" className={cn(garis, "mt-1 inline-flex items-center")}>{H.semua}</Link></div>;
}

export function KebunSkill({ n, pilih, onPilih, onOrang }: { n: Record<string, number>; pilih: string | null; onPilih: (id: string) => void; onOrang: (w: IdWajah, s: IdSuka) => void }) {
  const tumbuh = SKILL.filter((x) => n[x]).length, orang = pilih ? sampaiKe(pilih) : [];
  return <div>{!pilih || !SKILL_KATA[pilih] ? <><p className={cn(tegas, "text-3xl leading-none")}>{H.kebunJudul}</p><p className="mt-2 text-lg leading-snug">{tumbuh ? H.kebunIsiAda(tumbuh) : H.kebunIsi}</p></>
    : <div aria-live="polite" key={pilih} className="duration-300 animate-in fade-in"><p className={cn(tegas, "text-[1.7rem] leading-none")}>{SKILL_KATA[pilih][0]}</p><p className="mt-2 text-lg leading-snug">{SKILL_KATA[pilih][1]}</p><p className="mt-2 text-base font-semibold">{H.tumbuh[tinggiSkill(n[pilih])]}{(n[pilih] ?? 0) > 1 ? `. ${H.kali(n[pilih])}` : "."}</p>
      {orang.length > 0 && <><p className="mt-4 text-base">{H.dipakai}</p><ul className="mt-1.5 grid gap-1.5">{orang.map((o) => <li key={o.w}><button type="button" onClick={() => onOrang(o.w, o.s)} className={cn(tinta, "min-h-11 w-full rounded-2xl border-2 bg-[#dff3ea] px-3 py-1.5 text-left text-base font-semibold leading-tight hover:bg-[#fff3cf]")}>{WAJAH[o.w].label}</button></li>)}</ul></>}
      <Link to={hrefPeta([pilih])} className={cn(garis, "mt-2 inline-flex items-center")}>{H.peta}</Link></div>}
    <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sisi:mx-0 sisi:flex-wrap sisi:px-0">{[...SKILL].sort((a, b) => (n[b] ?? 0) - (n[a] ?? 0)).map((x) => <button key={x} type="button" aria-pressed={pilih === x} onClick={() => onPilih(x)} className={cn(tinta, "min-h-10 shrink-0 rounded-full border-2 px-3 text-[0.95rem] font-semibold", pilih === x ? "bg-[#ffc22e]" : n[x] ? "bg-[#dff3ea]" : "bg-white")}>{SKILL_KATA[x][0]}</button>)}</div></div>;
}

export function Lapor({ p, onCatat }: { p: Peduli; onCatat: (h: Hasil, cerita: string) => void }) {
  const [h, setH] = useState<Hasil | null>(null), [c, setC] = useState("");
  return <div><p className="text-base leading-snug">{p.k}</p><p className={cn(tegas, "mt-3 text-[1.7rem] leading-none")}>{H.gimana}</p>
    <div role="group" aria-label={H.gimana} className="mt-3 grid gap-2">{(Object.keys(H.hasil) as Hasil[]).map((x) => <button key={x} type="button" aria-pressed={h === x} onClick={() => setH(x)} className={cn(tinta, "min-h-12 rounded-2xl border-2 px-4 text-left text-lg font-semibold hover:bg-[#fff3cf]", h === x ? "bg-[#ffc22e]" : "bg-white")}>{H.hasil[x]}</button>)}</div>
    <textarea aria-label={H.cerita} rows={2} maxLength={300} value={c} onChange={(e) => setC(e.target.value)} placeholder={H.cerita} className={cn(isian, "mt-3")} /><Bahaya t={c} />
    <button type="button" disabled={!h} className={cn(utama, "mt-3 w-full disabled:opacity-50")} onClick={() => h && onCatat(h, c.trim())}>{H.catat}</button></div>;
}
export function Ceritakan({ awal, onHadir }: { awal: string; onHadir: (o: string) => void }) {
  const [o, setO] = useState(awal);
  return <div><label htmlFor="km-siapa" className={cn(tegas, "text-3xl leading-none")}>{H.siapa}</label><p className="mt-2 text-lg leading-snug">{H.siapaIsi}</p><textarea id="km-siapa" rows={3} maxLength={160} value={o} onChange={(e) => setO(e.target.value)} placeholder={H.siapaContoh} className={cn(isian, "mt-3")} /><Bahaya t={o} /><button type="button" disabled={!o.trim()} className={cn(utama, "mt-3 w-full disabled:opacity-50")} onClick={() => onHadir(o.trim())}>{H.hadir}</button></div>;
}
export function TulisSendiri({ onSambung }: { onSambung: (t: string) => void }) {
  const [t, setT] = useState("");
  return <div className="mt-4"><label htmlFor="km-tulis" className="text-base font-semibold">{H.tulis}</label><div className="mt-1.5 grid gap-2"><textarea id="km-tulis" rows={2} maxLength={300} value={t} onChange={(e) => setT(e.target.value)} placeholder={H.tulisContoh} className={isian} /><Bahaya t={t} />{t.trim() && <button type="button" className={cn(utama, "w-full")} onClick={() => onSambung(t.trim())}>{H.sambung}</button>}</div></div>;
}
export const ringkasJanji = (p: Peduli) => pendek(p);
