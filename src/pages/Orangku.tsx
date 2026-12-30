// Orang-orangku: jalan malam bersama siapa saja yang sudah dibantu siswa ini. Dibaca dari catatannya sendiri.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { utama } from "@/components/pendamping/gayaKampung";
import LayarKisah, { type Kisah } from "@/components/pendamping/LayarKisah";
import { DALIL } from "@/data/dalilContent";
import { ORANGKU as T } from "@/data/jendelaContent";
import { Orangku as Panggungnya, type AlurO, type Datang } from "@/jendela/orangku";
import { bacaObor, baris, selaraskanObor, selesai, type Kebaikan } from "@/lib/obor";
import { cn } from "@/lib/utils";
const besar = (x: string) => (x ? x[0].toUpperCase() + x.slice(1) : x);
/** Satu orang satu kali, dari yang pertama dibantu; yang belum berhasil tidak dihitung. */
export const datangDari = (K: Kebaikan[]): Datang[] => { const o = new Map<string, Datang>(); for (const k of [...selesai(K)].reverse()) if (k.hasil !== "belum" && k.siapa.trim()) o.set(k.siapa.trim().toLowerCase(), { siapa: besar(k.siapa.trim()), aksi: baris(k) }); return [...o.values()].slice(-12); };
export default function Orangku() {
  const { user, loading } = useAuth(), uid = user?.id ?? null, nav = useNavigate(), [D, setD] = useState<Datang[] | null>(null);
  useEffect(() => { if (loading) return; let hidup = true; void (async () => { if (uid) await selaraskanObor(uid).catch(() => undefined); const x = await bacaObor(uid).catch(() => []); if (hidup) setD(datangDari(x)); })(); return () => { hidup = false; }; }, [uid, loading]);
  const K = useMemo<Kisah<AlurO, "sapa"> | null>(() => D && { judul: T.judul, pembuka: T.pembuka(D.length), mulai: D.length ? T.mulai : "", aksi: { sapa: T.sapa }, malam: true, keluar: "/seratus", buat: (c, _s, d) => new Panggungnya(c, D, d), baris: (S, l) => (l && D[S.n - 1] ? { t: D[S.n - 1].siapa, oleh: D[S.n - 1].aksi } : { t: "" }), tempat: () => ({ t: T.ujung }) }, [D]);
  const [ujung, setUjung] = useState(false);
  if (!K || !D) return <main className="min-h-screen bg-[#14121d]" aria-busy />;
  return <><LayarKisah K={K} simpanan={null} onTamat={() => setUjung(true)} tambahan={!D.length && <Link to="/obor" className={cn(utama, "inline-flex min-h-14 items-center px-8 text-xl")}>{T.kosong}</Link>} />{ujung && <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-4 bg-[#14121d]/85 p-5 pb-8 text-center text-white"><p dir="rtl" lang="ar" className="text-2xl leading-loose [font-family:Amiri,serif]">{DALIL.orang.arab}</p><p className="-mt-3 max-w-md text-lg leading-snug">“{DALIL.orang.arti}” <a href={DALIL.orang.u} target="_blank" rel="noreferrer" className="text-base underline underline-offset-4">{DALIL.orang.rujuk}</a></p><button type="button" className={cn(utama, "min-h-14 px-8 text-xl")} onClick={() => nav("/obor")}>{T.siapa}</button></div>}</>;
}
