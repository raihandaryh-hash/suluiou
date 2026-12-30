// Pintu masuk ke mesin: apa yang mau dibuat, buat siapa, dan bentuknya. Dipakai di ujung tiap kisah dan di Bengkel yang masih kosong.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RujukanDistress from "@/components/RujukanDistress";
import { BENGKEL as T, BENTUK_T } from "@/data/bengkelContent";
import { useAuth } from "@/hooks/useAuth";
import { proyekBaru, simpanBengkel, type Bentuk, type Proyek } from "@/lib/bengkel";
import { periksaDistress } from "@/lib/distress";
import { idBaru } from "@/lib/lingkar";
import { hariIni } from "@/lib/penanggalan";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { tegas, tinta, utama } from "./gayaKampung";
const kotak = cn(tinta, "mt-2 block w-full rounded-2xl bg-white p-4 text-lg font-normal placeholder:text-[#22304a]/60");
export default function MasukBengkel({ asal, tanya, contoh, className, onJadi }: { asal: string; tanya: string; contoh: string; className?: string; onJadi?: (p: Proyek) => void }) {
  const { user } = useAuth(), nav = useNavigate(), [apa, setApa] = useState(""), [untuk, setUntuk] = useState(""), [bentuk, setBentuk] = useState<Bentuk>(asal === "rimba" ? "ilmu" : "benda"), D = periksaDistress(`${apa} ${untuk}`), isi = apa.trim();
  const kirim = async (e: React.FormEvent) => { e.preventDefault(); if (!isi || D.cocok) return; const p = proyekBaru(idBaru(), hariIni(), { asal, apa: isi, untuk: untuk.trim(), bentuk }); await simpanBengkel(p, user?.id ?? null); track("bengkel_mulai", { value: `${asal}:${bentuk}` }); if (onJadi) onJadi(p); else nav("/bengkel"); };
  return <form className={className} onSubmit={(e) => void kirim(e)}><label className={cn(tegas, "block text-2xl leading-tight md:text-3xl")}>{tanya}<textarea value={apa} maxLength={110} rows={2} placeholder={contoh} onChange={(e) => setApa(e.target.value)} className={cn(kotak, "font-body")} /></label>
    {D.cocok ? <div className="mt-4"><RujukanDistress tingkat={D.tingkat ?? "tanda_berat"} onTutup={() => { setApa(""); setUntuk(""); }} /></div> : isi && <div className="duration-500 animate-in fade-in motion-reduce:animate-none"><label className="mt-6 block text-lg font-semibold">{T.siapa}<input value={untuk} maxLength={80} placeholder={T.siapaContoh} onChange={(e) => setUntuk(e.target.value)} className={kotak} /></label>
      <fieldset className="mt-6"><legend className="text-lg font-semibold">{T.bentuk}</legend><div className="mt-2 flex flex-wrap gap-2">{(Object.keys(BENTUK_T) as Bentuk[]).map((b) => <button key={b} type="button" aria-pressed={bentuk === b} onClick={() => setBentuk(b)} className={cn(tinta, "min-h-11 rounded-full border-2 px-4 text-base font-semibold", bentuk === b ? "bg-[#22304a] text-white" : "bg-white")}>{BENTUK_T[b]}</button>)}</div></fieldset></div>}
    {!D.cocok && <><button type="submit" disabled={!isi} className={cn(utama, "mt-6 min-h-14 px-8 text-xl disabled:opacity-50")}>{onJadi ? T.nyalakan : T.ke}</button><p className="mt-2 text-base">{T.keIsi}</p></>}</form>;
}
