// Empat layanan BK: sisi siswa berupa hak dan cara memintanya, sisi guru berupa bagian yang diringankan Sulu.
import { Link } from "react-router-dom";
import { DASAR_BK, EMPAT_BK, TEKS_TEDUH as T } from "@/data/teduhContent";
export const EmpatBk = ({ untuk }: { untuk: "siswa" | "guru" }) => <div>
  <ul className="divide-y-2 divide-[#22304a]/15 border-y-2 border-[#22304a]/15 text-[#22304a]">{EMPAT_BK.map((x) => <li key={x.id} className="py-4">
    <h3 className="text-xl font-semibold leading-tight">{untuk === "siswa" ? x.hak : x.resmi}</h3><p className="mt-1 text-lg leading-snug">{untuk === "siswa" ? x.isi : x.guru}</p>
    {untuk === "siswa" && <p className="mt-2 text-lg leading-snug"><span className="block text-base">{T.katakan}</span><span className="font-tulis font-bold">{x.minta}</span></p>}
    <p className="mt-1 flex flex-wrap gap-x-5">{x.ke.map(([u, l]) => <Link key={u} to={u} className="inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4">{l}</Link>)}</p></li>)}</ul>
  <a href={DASAR_BK.u} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-base text-[#22304a] underline underline-offset-4">{DASAR_BK.nama}</a></div>;
