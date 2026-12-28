import { Link } from "react-router-dom";
import { KHAWATIR, TEKS_LINGKAR as T } from "@/data/pendampingContent";
import type { Jawaban } from "@/lib/lingkar";
import { Isi } from "./bagian";

export default function IsiJawaban({ j }: { j: Jawaban }) {
  const w = (j.w ?? []).filter((x) => x in KHAWATIR);
  return (
    <div className="space-y-5">
      {j.k && <Isi label={T.dilihat}>{j.k}</Isi>}
      {j.c && <Isi label={T.catatan}>{j.c}</Isi>}
      {Boolean(j.q?.length) && <Isi label={T.tanyakan}><ul className="list-disc space-y-1 pl-5">{j.q!.map((x) => <li key={x}>{x}</li>)}</ul></Isi>}
      {w.length > 0 && (
        <div className="space-y-4"><h3 className="text-sm font-semibold">{T.siapkan}</h3>
          {w.map((x) => (
            <div key={x}><p className="font-medium">{KHAWATIR[x].label}</p><p className="mt-1 leading-relaxed text-[hsl(var(--ink-deep))]/85">{KHAWATIR[x].siap}</p>
              <Link to={KHAWATIR[x].buka} className="mt-1 inline-block py-1 text-[15px] font-medium text-primary underline underline-offset-4 print:hidden">{KHAWATIR[x].tombol}</Link></div>
          ))}</div>
      )}
      {Boolean(j.b?.length) && <Isi label={T.bantuan}>{j.b!.join(", ")}</Isi>}
      {j.kp && <Isi label={T.janji}>{j.kp}</Isi>}
    </div>
  );
}
