// Pembuka Peta Bekal: tujuh belas skill dalam bahasa sehari-hari, tumbuh dari yang sungguh dikerjakan, dan selalu tersambung ke orang yang membutuhkannya.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { kecil, tegas, tinta } from "@/components/pendamping/gayaKampung";
import { HIDUP, SKILL_KATA } from "@/data/kampungContent";
import { WARGA } from "@/data/wargaContent";
import { NODES } from "@/data/skillMapContent";
import { useAuth } from "@/hooks/useAuth";
import { hitungSkill, tinggiSkill } from "@/lib/kampungku";
import { bacaKisah } from "@/lib/kisah";
import { bacaObor } from "@/lib/obor";
import { sampaiKe } from "@/lib/seratus";
import { cn } from "@/lib/utils";

export const TEKS_SKILL_HIDUP = {
  lapis: ["Akarnya", "Yang cuma manusia bisa", "Yang bisa kamu pelajari"], ajak: "Skill tumbuh waktu kamu menolong orang. Ketuk satu, lihat siapa yang membutuhkannya.", dibutuhkan: "Yang membutuhkannya di kampung", dalam: "Buka di peta lengkap", belum: "Yang kuning sudah pernah kamu pakai sungguhan.",
  sendiri: "Petaku, dan bekal untuk yang ingin kubangun", lengkap: "Peta lengkap", tumbuhkan: "Cara menumbuhkannya, dan kompas pelajar OECD",
};
const T = TEKS_SKILL_HIDUP;
export default function SkillHidup({ onBuka }: { onBuka: (id: string) => void }) {
  const { user } = useAuth(), uid = user?.id ?? null, [N, setN] = useState<Record<string, number>>({}), [p, setP] = useState("empati"), k = SKILL_KATA[p], n = N[p] ?? 0;
  useEffect(() => { let hidup = true; void Promise.all([bacaKisah(uid), bacaObor(uid)]).then(([a, b]) => { if (hidup) setN(hitungSkill(a, b)); }).catch(() => undefined); return () => { hidup = false; }; }, [uid]);
  const isi = <div aria-live="polite" className={cn(tinta, "rounded-[24px] bg-white p-5 md:sticky md:top-6")}><p className={cn(tegas, "text-[1.7rem] leading-none")}>{k[0]}</p><p className="mt-2 text-lg leading-snug">{k[1]}</p><p className="mt-2 text-base">{HIDUP.tumbuh[tinggiSkill(n)]}. {n > 0 && HIDUP.kali(n)}</p>
    <p className="mt-5 text-base font-semibold">{T.dibutuhkan}</p><ul className="mt-1 divide-y-2 divide-[#22304a]/15">{sampaiKe(p).map((x) => <li key={x.w + x.s}><Link to={`/seratus?w=${x.w}&s=${x.s}`} className="block py-2.5 text-base leading-snug hover:bg-[#fff3cf]"><b>{WARGA[x.w].nama}.</b> {x.k}</Link></li>)}</ul>
    <button type="button" onClick={() => onBuka(p)} className={cn(kecil, "mt-3")}>{T.dalam}</button></div>;
  return <section className="mt-6"><p className="max-w-[56ch] text-lg leading-snug">{T.ajak}</p>
    <div className="mt-5 grid gap-6 md:grid-cols-[1.15fr_1fr]"><div className="space-y-5">{T.lapis.map((l, i) => <div key={l}><h2 className={cn(tegas, "!text-xl leading-tight")}>{l}</h2><div className="mt-2 flex flex-wrap gap-2">{NODES.filter((x) => x.layer === i).map((x) => <button key={x.id} type="button" aria-pressed={p === x.id} onClick={() => setP(x.id)} className={cn(tinta, "min-h-11 rounded-full border-2 px-3.5 text-base font-semibold hover:bg-[#fff3cf]", p === x.id ? "bg-[#22304a] text-white hover:bg-[#22304a]" : N[x.id] ? "bg-[#ffc22e]" : "bg-white")}>{SKILL_KATA[x.id][0]}</button>)}</div>{NODES.find((x) => x.id === p)?.layer === i && <div className="mt-3 md:hidden">{isi}</div>}</div>)}<p className="text-base">{T.belum}</p></div><div className="hidden md:block">{isi}</div></div></section>;
}
