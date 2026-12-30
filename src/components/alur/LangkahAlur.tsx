// Lima langkah satu alur Jalan Bakti. Tiap langkah memakai hasil langkah sebelumnya dan bisa dilewati dengan menulis sendiri
// bila saran AI gagal. Teks: src/data/alurBaktiContent.ts. Data dan permintaan: src/lib/alurBakti.ts.
import { TEKS_TANGGA } from "@/data/tanggaContent";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import KartuDaerah from "@/components/KartuDaerah";
import { Chip, Lipat } from "@/components/alur/bagian";
import { alurBakti as T, type KunciLembar } from "@/data/alurBaktiContent";
import { KARTU_DAERAH_TERBUKA } from "@/data/flags";
import { keselamatanContent } from "@/data/keselamatanContent";
import { PROVINCES } from "@/lib/constants";
import { LEMBAR_KOSONG, type Alur, type Lembar } from "@/lib/alurBakti";
import { cn } from "@/lib/utils";

type Ubah = (x: Partial<Alur>) => void;
/** Keadaan satu permintaan saran: sedang berjalan, atau kode galat terakhir. */
export type Permintaan = { sibuk: boolean; galat: string };

const kartu = "rounded-xl border border-border bg-card p-4 sm:p-5";
const label = "block font-medium text-foreground";
const kecil = "text-sm leading-relaxed text-muted-foreground";
const isi = "text-[15px] leading-relaxed text-foreground/90";

function Kolom({ id, judul, bantuan, children }: { id: string; judul: string; bantuan?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={label}>{judul}</label>
      {bantuan && <p className={kecil}>{bantuan}</p>}
      {children}
    </div>
  );
}

/** Tombol minta saran, tanda sedang bekerja, galat, dan tawaran bila bahan sudah berubah. */
export function MintaSaran({ p, ada, berubah, onMinta, teks, sebelumMinta, onCerita }: {
  p: Permintaan; ada: boolean; berubah: boolean; onMinta: () => void;
  teks: { memuat: string; minta: string; mintaLain: string; berubah: string }; sebelumMinta?: ReactNode; onCerita?: () => void;
}) {
  if (p.sibuk) {
    return (
      <div role="status" className={cn(kartu, "flex items-start gap-3")}>
        <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[hsl(var(--torch-gold))]" aria-hidden />
        <p className={isi}>{teks.memuat}</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {p.galat && (
        <div role="alert" className="rounded-xl border border-[hsl(var(--torch-gold))]/50 bg-[hsl(var(--torch-gold))]/5 p-4">
          <p className={isi}>{T.galat[p.galat] ?? T.galat.gagal}</p>
          {p.galat === "masuk" && <Button asChild size="sm" className="mt-3"><Link to="/login">{T.galat.masukTombol}</Link></Button>}
          {p.galat === "kurang" && onCerita && <Button type="button" size="sm" className="mt-3" onClick={onCerita}>{T.galat.kurangTombol}</Button>}
        </div>
      )}
      {ada && <p className="text-xs text-muted-foreground">{keselamatanContent.tulisanAI}</p>}
      {ada && berubah && !p.galat && <p className={kecil}>{teks.berubah}</p>}
      {sebelumMinta}
      {!["masuk", "kuota", "mati", ...(onCerita ? ["kurang"] : [])].includes(p.galat) && (
        <Button type="button" variant={ada ? "outline" : "default"} onClick={onMinta} className="w-full sm:w-auto">
          {ada ? teks.mintaLain : p.galat ? T.cobaLagi : teks.minta}
        </Button>
      )}
    </div>
  );
}

function Pilihan({ daftar, dipilih, onUbah }: { daftar: readonly string[]; dipilih: string[]; onUbah: (x: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {daftar.map((x) => (
        <Chip key={x} active={dipilih.includes(x)} onClick={() => onUbah(dipilih.includes(x) ? dipilih.filter((y) => y !== x) : [...dipilih, x])}>
          {x}
        </Chip>
      ))}
    </div>
  );
}

export function LangkahMasalah({ a, ubah, onSudahPunya, kenali, ditandai, contoh, siapa, daerah, bacaan }: {
  a: Alur; ubah: Ubah; onSudahPunya: () => void; kenali: string[]; ditandai: string[]; contoh: ReactNode; siapa: ReactNode; daerah: ReactNode; bacaan: ReactNode;
}) {
  const M = T.masalah, B = T.bekal, K = T.keadaan;
  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <p className={isi}>{M.pengantar}</p>
        <button type="button" onClick={onSudahPunya} className="text-left text-sm text-primary underline underline-offset-4">{M.sudahPunya}</button>
        <Kolom id="alur-lihat" judul={M.lihatLabel}>
          <Textarea id="alur-lihat" rows={4} maxLength={1200} placeholder={M.lihatContoh} value={a.lihat} onChange={(e) => ubah({ lihat: e.target.value })} />
        </Kolom>
        {ditandai.length > 0 && <p className={kecil}>{M.dipilih} <span className="text-foreground/90">{ditandai.join(", ")}</span></p>}
        <Lipat judul={M.lipatTantangan} nama="contoh-masalah">{contoh}</Lipat>
        <Kolom id="alur-bantu" judul={M.bantuLabel}>
          <Input id="alur-bantu" maxLength={200} placeholder={M.bantuContoh} value={a.bantu} onChange={(e) => ubah({ bantu: e.target.value })} />
        </Kolom>
        <Lipat judul={M.lipatSiapa} nama="siapa">{siapa}</Lipat>
        <div className="space-y-3">
          <p className={label}>{M.tempatLabel}</p>
          <Select value={a.provinsi} onValueChange={(v) => ubah({ provinsi: v, kabkota: null, angka: [] })}>
            <SelectTrigger aria-label={M.provinsi} className="w-full sm:w-80"><SelectValue placeholder={M.provinsi} /></SelectTrigger>
            <SelectContent>{PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
          {KARTU_DAERAH_TERBUKA && a.provinsi && (
            <KartuDaerah
              province={a.provinsi}
              awal={a.kabkota?.kode}
              lipatJudul={M.lipatAngka}
              onPilih={(kode, nama, angka) => ubah({ kabkota: { kode, nama }, angka: angka.slice(0, 4) })}
            />
          )}
          <Input aria-label={M.desa} maxLength={120} placeholder={M.desa} value={a.desa} onChange={(e) => ubah({ desa: e.target.value })} />
          {daerah}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold text-foreground">{B.judul}</h2>
        <p className={isi}>{B.pengantar}</p>
        {kenali.length > 0 && (
          <div className="space-y-2">
            <p className={kecil}>{B.dariKenali}</p>
            <Pilihan daftar={kenali} dipilih={kenali.filter((k) => !a.kenaliLepas.includes(k))} onUbah={(x) => ubah({ kenaliLepas: kenali.filter((k) => !x.includes(k)) })} />
          </div>
        )}
        <Pilihan daftar={B.pilihan} dipilih={a.punya} onUbah={(punya) => ubah({ punya })} />
        <Kolom id="alur-punya" judul={B.tambahLabel}>
          <Textarea id="alur-punya" rows={2} maxLength={800} placeholder={B.tambahContoh} value={a.punyaLain} onChange={(e) => ubah({ punyaLain: e.target.value })} />
        </Kolom>
        {kenali.length === 0 && <Link to="/kenali-dirimu" className="inline-block text-sm text-primary underline underline-offset-4">{B.ajakKenali}</Link>}
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold text-foreground">{K.judul}</h2>
        <p className={kecil}>{K.pengantar}</p>
        <Pilihan daftar={K.pilihan} dipilih={a.keadaan} onUbah={(keadaan) => ubah({ keadaan })} />
        <Input aria-label={K.judul} maxLength={300} placeholder={K.tambahContoh} value={a.keadaanLain} onChange={(e) => ubah({ keadaanLain: e.target.value })} />
      </section>

      <Lipat judul={M.lipatBacaan} nama="bacaan">{bacaan}</Lipat>
    </div>
  );
}

export function LangkahGagasan({ a, ubah, saran, peran }: { a: Alur; ubah: Ubah; saran: ReactNode; peran: ReactNode }) {
  const G = T.gagasan;
  return (
    <div className="space-y-8">
      {a.gagasan?.baca && <p className="border-l-4 border-[hsl(var(--torch-gold))] pl-4 text-lg leading-relaxed text-foreground">{a.gagasan.baca}</p>}
      {a.gagasan && <p className={isi}>{G.pengantar}</p>}
      {a.gagasan && (
        <ul className="space-y-4">
          {a.gagasan.gagasan.map((g) => {
            const aktif = a.pilihan === g.judul;
            return (
              <li key={g.judul} className={cn(kartu, "space-y-3", aktif && "ring-2 ring-[hsl(var(--torch-gold))]")} data-uji="gagasan">
                <p className="text-xs text-muted-foreground">
                  <span className="capitalize">{g.bentuk}</span>
                  {g.baru && <span className="ml-2 font-semibold text-foreground">· {G.baru}</span>}
                </p>
                <h3 className="font-heading text-lg font-semibold leading-snug text-foreground">{g.judul}</h3>
                <p className={isi}>{g.gambaran}</p>
                {g.siapa && <p className="text-sm text-foreground/85"><span className="text-muted-foreground">{G.membantu}: </span>{g.siapa}</p>}
                {g.bekal && <p className="text-sm text-foreground/85"><span className="text-muted-foreground">{G.bekalmu}: </span>{g.bekal}</p>}
                <Button type="button" size="sm" aria-pressed={aktif} variant={aktif ? "default" : "outline"} onClick={() => {
                  ubah({ pilihan: g.judul, rumusan: g.aku });
                  document.getElementById("alur-rumusan")?.scrollIntoView?.({ behavior: "smooth", block: "center" });
                }}>
                  {aktif ? G.terpilih : G.pilih}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {saran}
      <div className="rounded-xl border border-[hsl(var(--torch-gold))]/50 bg-[hsl(var(--torch-gold))]/5 p-4 sm:p-5">
        <Kolom id="alur-rumusan" judul={G.rumusanLabel} bantuan={G.rumusanPetunjuk}>
          <Textarea id="alur-rumusan" rows={3} maxLength={400} placeholder={G.rumusanContoh} value={a.rumusan} onChange={(e) => ubah({ rumusan: e.target.value })} className="bg-background" />
        </Kolom>
      </div>
      <Lipat judul={G.lipatPeran} nama="peran">{peran}</Lipat>
    </div>
  );
}

const Baris = ({ nama, children }: { nama: string; children: ReactNode }) => (
  <p className="text-sm leading-relaxed text-foreground/90"><span className="text-muted-foreground">{nama}: </span>{children}</p>
);
const Sub = ({ children }: { children: ReactNode }) => <h2 className="font-heading text-lg font-semibold text-foreground">{children}</h2>;

export function LangkahMenghidupi({ a, ubah, saran, saranHidup }: { a: Alur; ubah: Ubah; saran: ReactNode; saranHidup: ReactNode }) {
  const H = T.hidup, j = a.jalan, h = a.hidup;
  return (
    <div className="space-y-8">
      <p className="rounded-xl bg-secondary/50 p-4 text-[15px] font-medium leading-relaxed text-foreground">{a.rumusan}</p>
      <p className={isi}>{H.pengantar}</p>
      {h && (
        <section className={cn(kartu, "space-y-4")} data-uji="nafkah">
          {h.nafkah.pembayar && <div className="space-y-1"><Sub>{H.pembayar}</Sub><p className={isi}>{h.nafkah.pembayar}</p></div>}
          {h.nafkah.cara.length > 0 && (
            <div className="space-y-3">
              <Sub>{H.cara}</Sub>
              <ul className="space-y-3">
                {h.nafkah.cara.map((c) => (
                  <li key={c.apa} className="border-l-2 border-border pl-3">
                    <p className={isi}>{c.apa}</p>
                    {c.jujur && <p className={kecil}>{H.jujur}: {c.jujur}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {h.nafkah.sambil && <div className="space-y-1"><Sub>{H.sambil}</Sub><p className={isi}>{h.nafkah.sambil}</p></div>}
        </section>
      )}
      {saranHidup}
      {j && (
        <>
          <section className="space-y-4">
            <Sub>{H.tahap}</Sub>
            <ol className="space-y-5 border-l-2 border-[hsl(var(--torch-gold))]/50 pl-5">
              {j.tahap.map((t) => (
                <li key={t.waktu} className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">{t.waktu}</p>
                  <p className="font-heading font-semibold text-foreground">{t.jadi}</p>
                  <p className={isi}>{t.buat}</p>
                  {t.bisa.length > 0 && <p className={kecil}>{H.bisa}: {t.bisa.join(", ")}</p>}
                </li>
              ))}
            </ol>
            <Link to="/tangga" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{TEKS_TANGGA.dariJalan}</Link>
          </section>
          {j.berat.tantangan && (
            <section className={cn(kartu, "space-y-2")}><Sub>{H.berat}</Sub><p className={isi}>{j.berat.tantangan}</p><p className={isi}>{j.berat.akali}</p></section>
          )}
          {h && h.belajar.length > 0 && (
            <Lipat judul={H.belajar} nama="belajar">
              <ul className="space-y-6">
                {h.belajar.map((b) => (
                  <li key={b.apa} className="space-y-1.5">
                    <p className="font-semibold text-foreground">{b.apa}</p>
                    {b.kenapa && <Baris nama={H.kenapa}>{b.kenapa}</Baris>}
                    {b.cara && <Baris nama={H.latihan}>{b.cara}</Baris>}
                    {b.tanya && <Baris nama={H.tanyaKe}>{b.tanya}</Baris>}
                    {b.di && <Baris nama={H.di}>{b.di}</Baris>}
                    {b.cari.length > 0 && (
                      <Baris nama={H.cari}>
                        {b.cari.map((c, i) => (
                          <span key={c}>{i > 0 && ", "}<a className="text-primary underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/search?q=${encodeURIComponent(c)}`}>{c}</a></span>
                        ))}
                      </Baris>
                    )}
                  </li>
                ))}
              </ul>
            </Lipat>
          )}
          {h && h.orang.length > 0 && (
            <Lipat judul={H.orang} nama="orang">
              <ul className="space-y-5">
                {h.orang.map((o) => (
                  <li key={o.siapa} className="space-y-1.5">
                    <p className="font-semibold text-foreground">{o.siapa}</p>
                    <p className="text-sm leading-relaxed text-foreground/90">{o.kerja}</p>
                    {o.tiru && <Baris nama={H.tiru}>{o.tiru}</Baris>}
                  </li>
                ))}
              </ul>
            </Lipat>
          )}
          {h && (h.kuliah.ya || h.kuliah.tidak) && (
            <Lipat judul={`${H.kuliah}, ${H.tanpaKuliah.toLowerCase()}`} nama="kuliah">
              <div className="space-y-4">
                {h.kuliah.ya && <Baris nama={H.kuliah}>{h.kuliah.ya}</Baris>}
                {h.kuliah.tidak && <Baris nama={H.tanpaKuliah}>{h.kuliah.tidak}</Baris>}
              </div>
            </Lipat>
          )}
        </>
      )}
      <Link to="/skill-map#bekalku" className="inline-block text-sm text-primary underline underline-offset-4">{H.petaBekal}</Link>
      {saran}
      <Kolom id="alur-nafkahku" judul={H.sendiriLabel}>
        <Textarea id="alur-nafkahku" rows={3} maxLength={600} placeholder={h ? H.sendiriContoh : ""} value={a.nafkahku} onChange={(e) => ubah({ nafkahku: e.target.value })} />
      </Kolom>
    </div>
  );
}

export function LangkahMinggu({ a, ubah, langkah, onLangkah, caraLain, saran }: {
  a: Alur; ubah: Ubah; langkah: string; onLangkah: (x: string) => void; caraLain: ReactNode; saran?: ReactNode;
}) {
  const W = T.minggu, l = a.jalan?.langkah;
  const [salin, setSalin] = useState(false);
  const memakaiRingan = Boolean(l?.ringan) && langkah.trim() === l?.ringan;
  return (
    <div className="space-y-8">
      {a.jalan?.tanggapan && a.dicoba && (
        <p className="border-l-4 border-[hsl(var(--torch-gold))] pl-4 text-base leading-relaxed text-foreground" data-uji="tanggapan">{a.jalan.tanggapan}</p>
      )}
      <p className={isi}>{W.pengantar}</p>
      <Kolom id="alur-langkah" judul={W.langkahLabel}>
        <Textarea id="alur-langkah" rows={3} maxLength={800} placeholder={W.langkahContoh} value={langkah} onChange={(e) => onLangkah(e.target.value)} />
      </Kolom>
      {l && (
        <section className={cn(kartu, "space-y-4")} data-uji="langkah-minggu">
          {!memakaiRingan && l.dengan && <Baris nama={W.dengan}>{l.dengan}</Baris>}
          {!memakaiRingan && l.di && <Baris nama={W.di}>{l.di}</Baris>}
          {!memakaiRingan && l.bilang && (
            <div className="space-y-2">
              <p className={kecil}>{W.bilang}:</p>
              <blockquote className="border-l-4 border-[hsl(var(--torch-gold))] pl-3 text-[15px] leading-relaxed text-foreground">{l.bilang}</blockquote>
              <Button type="button" size="sm" variant="outline" onClick={async () => {
                try { await navigator.clipboard.writeText(l.bilang); setSalin(true); setTimeout(() => setSalin(false), 1600); } catch { /* papan klip tidak tersedia */ }
              }}>{salin ? W.tersalin : W.salin}</Button>
            </div>
          )}
          {l.ringan && (
            <div className={cn("space-y-2", !memakaiRingan && "border-t border-border pt-4")}>
              <p className={kecil}>{memakaiRingan ? W.ringanTerpakai : W.ringanLabel}</p>
              <p className={isi}>{memakaiRingan ? l.lakukan : l.ringan}</p>
              <Button type="button" size="sm" variant="outline" onClick={() => onLangkah(memakaiRingan ? l.lakukan : l.ringan)}>
                {memakaiRingan ? W.asalPakai : W.ringanPakai}
              </Button>
            </div>
          )}
        </section>
      )}
      {saran}
      <Kolom id="alur-niat" judul={a.hidup?.niat || W.niatBawaan} bantuan={W.niatContoh}>
        <Textarea id="alur-niat" rows={2} maxLength={400} value={a.niat} onChange={(e) => ubah({ niat: e.target.value })} />
      </Kolom>
      <Lipat judul={W.lipatCaraLain} nama="cara-lain">{caraLain}</Lipat>
    </div>
  );
}

export function LangkahLembar({ a, ubah, untukOrangTua, berubah, saran, ringkasan }: { a: Alur; ubah: Ubah; untukOrangTua: boolean; berubah: boolean; saran: ReactNode; ringkasan: ReactNode }) {
  const L = T.lembar;
  const l: Lembar = a.lembar ?? LEMBAR_KOSONG;
  const setKolom = (k: KunciLembar, v: string) => ubah({ lembar: { ...l, [k]: v } });
  return (
    <div className="space-y-8">
      <p className={isi}>{untukOrangTua ? L.pengantar : L.pengantarUmum}</p>
      {!a.lembar && saran}
      {a.lembar && (
        <>
          {berubah && saran}
          <section className={cn(kartu, "space-y-5")} data-uji="lembar">
            {L.bagian.map(([k, judul]) => (
              <Kolom key={k} id={`lembar-${k}`} judul={judul}>
                <Textarea id={`lembar-${k}`} rows={Math.min(7, Math.max(2, Math.ceil((l[k] ?? "").length / 33)))} maxLength={700} value={l[k] ?? ""} onChange={(e) => setKolom(k, e.target.value)} />
              </Kolom>
            ))}
          </section>
          <Button asChild size="lg" className="w-full"><Link to="/proposal-diri">{L.buka}</Link></Button>
          {!berubah && saran}
        </>
      )}
      <Lipat judul={L.lipatRingkas} nama="ringkasan">{ringkasan}</Lipat>
      <p className={isi}>{L.sesudah}</p>
    </div>
  );
}

/** Kembali beberapa hari kemudian: tanyakan langkah yang dulu ditulis, lalu lanjut dari jawabannya. */
export function KembaliLagi({ langkah, cerita, onCerita, onSudah, onBelum, onTutup }: { langkah: string; cerita: string; onCerita: (x: string) => void; onSudah: (cerita: string) => void; onBelum: () => void; onTutup: () => void }) {
  const K = T.kembaliLagi;
  const [jawab, setJawab] = useState<"" | "sudah" | "belum">(cerita ? "sudah" : "");
  return (
    <section aria-label={K.judul} className="mb-8 space-y-4 rounded-xl border border-[hsl(var(--torch-gold))]/50 bg-[hsl(var(--torch-gold))]/5 p-4 sm:p-5" data-uji="kembali-lagi">
      <h2 className="font-heading text-lg font-semibold text-foreground">{K.judul}</h2>
      <p className={isi}>{K.rencana} <span className="font-medium">{langkah}</span></p>
      {jawab === "" && (
        <>
          <p className={isi}>{K.tanya}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={() => setJawab("sudah")}>{K.sudah}</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setJawab("belum")}>{K.belum}</Button>
            <Button type="button" size="sm" variant="ghost" onClick={onTutup}>{K.tutup}</Button>
          </div>
        </>
      )}
      {jawab === "sudah" && (
        <Kolom id="alur-cerita" judul={K.ceritakan}>
          <Textarea id="alur-cerita" rows={3} maxLength={500} placeholder={K.contoh} value={cerita} onChange={(e) => onCerita(e.target.value)} />
          <Button type="button" size="sm" disabled={!cerita.trim()} onClick={() => onSudah(cerita.trim())}>{K.langkahBaru}</Button>
        </Kolom>
      )}
      {jawab === "belum" && (
        <>
          <p className={isi}>{K.belumIsi}</p>
          <Button type="button" size="sm" onClick={onBelum}>{K.lihatLangkah}</Button>
        </>
      )}
    </section>
  );
}
