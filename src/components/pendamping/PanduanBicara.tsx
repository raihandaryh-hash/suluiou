import { useState } from "react";
import { Link } from "react-router-dom";
import { KASUS, TEKS_GURU as G } from "@/data/pendampingContent";
import { Isi, Pilih } from "./bagian";

/** Delapan keadaan yang paling sering ditemui Guru BK dan orang tua, dengan kalimat pembuka dan kelanjutannya. */
export default function PanduanBicara({ untuk }: { untuk: "bk" | "ortu" }) {
  const [id, setId] = useState("");
  const k = KASUS.find((x) => x.id === id);
  return (
    <>
      <Pilih label={G.bicara2} opsi={KASUS.map((x) => ({ v: x.id, label: x.judul }))} nilai={[id]} onUbah={(v) => setId(v === id ? "" : v)} />
      {k && (
        <div className="space-y-5 rounded-lg border border-border bg-white px-5 py-6" aria-live="polite">
          <Isi label={G.ciri}>{k.ciri}</Isi>
          <Isi label={G.buka}>“{untuk === "bk" ? k.buka : k.bukaOrtu}”</Isi>
          <Isi label={G.gali}><ul className="list-disc space-y-1 pl-5">{k.tanya.map((t) => <li key={t}>{t}</li>)}</ul></Isi>
          <Isi label={G.langkah}>{k.langkah}</Isi>
          <Isi label={G.hindari}>{k.hindari}</Isi>
          <Link to={k.sulu} className="inline-block py-1 text-[15px] font-medium text-primary underline underline-offset-4">{k.suluTombol}</Link>
        </div>
      )}
    </>
  );
}
