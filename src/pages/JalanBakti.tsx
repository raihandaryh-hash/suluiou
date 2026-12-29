// Jalan Bakti · satu alur utuh (KEPUTUSAN Raihan 25 Des 2026 18.14 butir 2): masalah dan bekal → gagasan → cara menghidupi →
// langkah minggu ini → lembar orang tua. Halaman dan baris datanya sama dengan sebelumnya; bahan lama dilipat di langkah
// yang membutuhkannya (src/components/alur/BahanJalanBakti.tsx). Pola: langkah berlabel, bisa kembali ke langkah yang sudah
// dibuka, simpan otomatis, dan jalan manual bila AI gagal (GOV.UK Design System, NN/g Wizards, Google PAIR).
import { LS_TANDA_JB } from "@/lib/seratus";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import BroadenRoles from "@/components/BroadenRoles";
import Cite from "@/components/Cite";
import DesainLangkah from "@/components/DesainLangkah";
import RujukanDistress from "@/components/RujukanDistress";
import { SuluCompanion } from "@/components/sulu/SuluCompanion";
import { Chip } from "@/components/alur/bagian";
import { BacaanJalanBakti, ContohTantangan, GambaranDaerah, LensaKepedulian } from "@/components/alur/BahanJalanBakti";
import {
  KembaliLagi, LangkahGagasan, LangkahLembar, LangkahMasalah, LangkahMenghidupi, LangkahMinggu, MintaSaran, type Permintaan,
} from "@/components/alur/LangkahAlur";
import { alurBakti as T } from "@/data/alurBaktiContent";
import { jalanBaktiContent as C } from "@/data/jalanBaktiContent";
import { useAuth } from "@/hooks/useAuth";
import { useProvince } from "@/hooks/useProvince";
import {
  ALUR_KOSONG, cukupCerita, lembarBerisi, lembarDariIsian, mintaGagasan, mintaHidup, mintaJalan, mintaLembar, sidikCerita, sidikJalan, sidikLembar,
  type Alur, type JawabanAI, type HasilJalan, type JenisSaran, type LangkahAlur, type Sekitar,
} from "@/lib/alurBakti";
import { ambilAdopsiJalanBakti } from "@/lib/claimGuestResult";
import type { TingkatDistress } from "@/lib/distress";
import { JEDA_SIMPAN_MS, type StatusSimpan } from "@/hooks/useSimpanOtomatis";
import { LayarMuat, TandaSimpan } from "@/components/SimpanOtomatis";
import { bacaDraf, bacaFase, bolehSimpan, simpanFase, tandaiTamu, tulisDraf } from "@/lib/perangkat";
import { hariIni } from "@/lib/penanggalan";
import type { Isian } from "@/lib/rencana30";
import { puncakUntukAI } from "@/lib/tangga";
import { bekalKenali, muatPerjalanan, pembacaOrangTua } from "@/lib/proposalDiri";
import { LS_BIBIT } from "@/lib/obor";
import { cn } from "@/lib/utils";

const LS_KEY = "jalan_bakti_v1";
/** Peran yang dilihat tanpa menandai medan apa pun disimpan di kunci ini. */
const MEDAN_UMUM = "umum";
const JEDA_TANYA_MS = 20 * 60 * 60 * 1000;

type JBData = {
  medan: string | null;
  /** Medan tambahan (KEPUTUSAN 18 Nov 15.47 "masa cuma satu? Foreclosure"). medan = yang pertama dipilih. */
  medanLain?: string[];
  /** Peran yang ditelusuri per medan; `roles` = gabungannya (dipakai Sintesis dan Surat). */
  rolesByMedan?: Record<string, string[]>;
  /** Peran yang dipakai di Desain Langkah bila lebih dari satu ditelusuri. */
  peranDesain?: string;
  langkahByPeran?: Record<string, string>;
  rumusanByMedan?: Record<string, { siapa: string; masalah: string; bangun: string }>;
  sdgTags: string[];
  subPicks: string[];
  peduliPicks: string[];
  roles: string[];
  langkah: string;
  refleksi: string;
  /** Satu alur utuh (25 Des 2026): masalah, bekal, gagasan, jalan, lembar. */
  alur: Alur;
};

const EMPTY: JBData = {
  medan: null,
  medanLain: [],
  rolesByMedan: {},
  peranDesain: "",
  langkahByPeran: {},
  rumusanByMedan: {},
  sdgTags: [],
  subPicks: [],
  peduliPicks: [],
  roles: [],
  langkah: "",
  refleksi: "",
  alur: ALUR_KOSONG,
};

// Peran yang sedang dirancang langkahnya: pilihan siswa bila masih ada, selain itu peran pertama.
function peranAktif(p: JBData): string {
  return p.peranDesain && p.roles.includes(p.peranDesain) ? p.peranDesain : p.roles[0] ?? "";
}

// Medan pemilik sebuah peran (untuk nama medan di langkah dan permintaan jembatan).
function medanPemilik(p: JBData, peran: string): string | null {
  const hit = Object.entries(p.rolesByMedan ?? {}).find(([, rs]) => rs.includes(peran));
  return hit?.[0] ?? p.medan;
}

// Ganti peran aktif: langkah peran lama disimpan, langkah peran baru dipulihkan (atau kosong),
// supaya baris langkah tidak membawa nama peran lain dan batas dua langkah tetap per peran.
function pindahLangkah(p: JBData, lama: string): JBData {
  const tujuan = peranAktif(p);
  if (lama === tujuan) return p;
  const simpan = { ...(p.langkahByPeran ?? {}) };
  // Langkah yang ditulis sebelum ada peran ikut ke peran pertama yang dipilih.
  if (!lama) return { ...p, langkah: simpan[tujuan] ?? p.langkah };
  if (p.langkah) simpan[lama] = p.langkah;
  return { ...p, langkahByPeran: simpan, langkah: simpan[tujuan] ?? "" };
}

function gantiPeranAktif(p: JBData, next: string): JBData {
  return pindahLangkah({ ...p, peranDesain: next }, peranAktif(p));
}

// Susun ulang daftar peran dari peran per medan (tanpa duplikat), jaga langkah bila peran aktif berubah.
function aturPeran(p: JBData, byMedan: Record<string, string[]>): JBData {
  const roles = [...new Set(Object.values(byMedan).flat())];
  const peranDesain = roles.includes(p.peranDesain ?? "") ? p.peranDesain : "";
  return pindahLangkah({ ...p, rolesByMedan: byMedan, roles, peranDesain }, peranAktif(p));
}

// Data lama: peran tersimpan di `roles` tanpa rolesByMedan (sebelum multi-medan), atau belum punya `alur`
// (sebelum 25 Des 2026; rumusan sendiri yang sudah ditulis dipakai sebagai awal alur).
function migrasiData(mentah: Partial<JBData>): JBData {
  const p: JBData = { ...EMPTY, ...mentah, alur: { ...ALUR_KOSONG, ...(mentah.alur ?? {}) } };
  if (!mentah.alur) {
    const r = Object.values(p.rumusanByMedan ?? {}).find((x) => x?.masalah || x?.bangun);
    if (r) p.alur = { ...p.alur, lihat: r.masalah ?? "", bantu: r.siapa ?? "", rumusan: r.bangun ?? "" };
  }
  if (p.medan && p.roles.length && !Object.keys(p.rolesByMedan ?? {}).length) {
    return { ...p, rolesByMedan: { [p.medan]: p.roles } };
  }
  return p;
}

const SEMUA_TANTANGAN = C.klaster.flatMap((k) => k.subTantangan.map((x) => ({ id: x.id as string, label: x.label as string, medan: k.id as string })));
const LANGKAH: LangkahAlur[] = [1, 2, 3, 4, 5];
const SIAP: Permintaan = { sibuk: false, galat: "" };

function Penunjuk({ kini, terjauh, onPilih }: { kini: LangkahAlur; terjauh: LangkahAlur; onPilih: (s: LangkahAlur) => void }) {
  return (
    <nav aria-label={T.langkahKe(kini)} className="sticky top-12 z-20 -mx-6 mb-8 border-b border-border bg-background/90 px-6 py-3 backdrop-blur lg:top-0">
      <ol className="flex items-center gap-1.5">
        {LANGKAH.map((s) => (
          <li key={s} className="flex-1">
            <button
              type="button"
              disabled={s > terjauh}
              onClick={() => onPilih(s)}
              aria-current={s === kini ? "step" : undefined}
              aria-label={`${T.langkahKe(s)}: ${T.langkah[s].pendek}`}
              className="flex w-full flex-col items-center gap-1 py-1 text-xs disabled:cursor-default"
            >
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-xs",
                  s === kini
                    ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))] font-semibold text-[hsl(var(--ink-deep))]"
                    : s <= terjauh
                      ? "border-[hsl(var(--torch-gold))]/60 text-foreground"
                      : "border-border text-muted-foreground",
                )}
              >
                {s < terjauh && s !== kini ? <Check className="h-3.5 w-3.5" aria-hidden /> : s}
              </span>
              <span className={cn("hidden sm:block", s === kini ? "font-semibold text-foreground" : "text-muted-foreground")}>{T.langkah[s].pendek}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-1 text-center text-xs text-muted-foreground sm:hidden">{T.langkahKe(kini)}: <span className="font-medium text-foreground">{T.langkah[kini].pendek}</span></p>
    </nav>
  );
}

export default function JalanBakti() {
  const { user, loading: authLoading } = useAuth();
  const provinsiAkun = useProvince();
  const navigate = useNavigate();
  const { search: cari } = useLocation();
  const [d, setD] = useState<JBData>(EMPTY);
  const [muat, setMuat] = useState<"sedang" | "siap" | "gagal">("sedang");
  const [ulangMuat, setUlangMuat] = useState(0);
  const [simpanan, setSimpanan] = useState<StatusSimpan>("");
  const [kenali, setKenali] = useState<string[]>([]), [puncak, setPuncak] = useState("");
  const [distress, setDistress] = useState<TingkatDistress | null>(null);
  const [tanyaKembali, setTanyaKembali] = useState(false);
  const [minta, setMinta] = useState<Record<JenisSaran, Permintaan>>({ gagasan: SIAP, jalan: SIAP, hidup: SIAP, lembar: SIAP });
  const [yakinTimpa, setYakinTimpa] = useState(false);
  const [kurang, setKurang] = useState("");

  const a = d.alur;
  const uid = user?.id ?? null;
  const untukOrangTua = pembacaOrangTua(user?.app_metadata as Record<string, unknown> | undefined);

  // Salinan terbaru untuk simpan saat halaman ditutup dan untuk jawaban AI yang datang belakangan.
  const kini = useRef(d);
  kini.current = d;
  const berubah = useRef(false);
  const nomorUbah = useRef(0);

  const ubahData = useCallback((f: (p: JBData) => JBData) => {
    berubah.current = true;
    nomorUbah.current += 1;
    setD(f);
  }, []);
  const ubah = useCallback((x: Partial<Alur>) => ubahData((p) => ({ ...p, alur: { ...p.alur, ...x } })), [ubahData]);
  const ubahLangkah = useCallback(
    (l: string) => ubahData((p) => (p.langkah === l ? p : { ...p, langkah: l, alur: { ...p.alur, langkahPada: Date.now() } })),
    [ubahData],
  );

  // ── Muat ──
  useEffect(() => {
    if (authLoading) return;
    let aktif = true;
    setMuat("sedang");
    berubah.current = false;
    (async () => {
      try {
        let data: JBData = migrasiData({});
        const lokal = () => { const r = localStorage.getItem(LS_KEY); return r ? (JSON.parse(r) as Partial<JBData>) : null; };
        if (uid) {
          // Baru masuk dari mode tamu: isian tamu di perangkat ini yang dilanjutkan, termasuk bila akun sudah punya isian lama.
          // Tanpa penanda itu, isian perangkat tidak pernah dibaca untuk akun (perangkat bersama).
          const tamu = ambilAdopsiJalanBakti(uid) ? lokal() : null;
          if (tamu) {
            data = migrasiData(tamu);
            const { error } = await simpanFase("phase_3_jalan_bakti", uid, data);
            if (error) berubah.current = true;
          } else {
            const { data: baris, error } = await bacaFase("phase_3_jalan_bakti", uid);
            // Gagal baca tidak sama dengan belum ada isian: jangan buka lembar kosong yang nanti menimpa isian lama.
            if (error) throw error;
            if (baris?.data) {
              data = migrasiData(baris.data as Partial<JBData>);
              berubah.current = bacaDraf("phase_3_jalan_bakti", uid) !== null; // belum sempat terkirim: kirim sekarang
              localStorage.setItem(LS_KEY, JSON.stringify(data)); // dibaca Surat Perjalanan dan Rencana Aksi
            }
          }
        } else {
          const l = lokal();
          if (l) data = migrasiData(l);
        }
        if (!aktif) return;
        // Dibawa dari halaman Obor: yang dilihat saat membantu satu orang menjadi awal jalan ini. Tulisan lama tidak ditimpa.
        const benih = localStorage.getItem(LS_BIBIT);
        if (benih) {
          localStorage.removeItem(LS_BIBIT);
          if (!data.alur.lihat.includes(benih)) {
            data = { ...data, alur: { ...data.alur, langkah: 1, lihat: [data.alur.lihat.trim(), benih].filter(Boolean).join("\n\n") } };
            berubah.current = true;
          }
        }
        // Dibawa dari Seratus cahaya: orang yang dipilih menandai tantangan, kepedulian, dan SDG yang sesuai.
        const tanda = JSON.parse(localStorage.getItem(LS_TANDA_JB) ?? "null") as { sub: string[]; peduli: string[]; tag: string[] } | null;
        if (tanda) {
          localStorage.removeItem(LS_TANDA_JB);
          const satukan = (a: string[], b: string[]) => [...new Set([...(a ?? []), ...(b ?? [])])];
          data = { ...data, subPicks: satukan(data.subPicks, tanda.sub), peduliPicks: satukan(data.peduliPicks, tanda.peduli), sdgTags: satukan(data.sdgTags, tanda.tag) };
          berubah.current = true;
        }
        setD(data);
        const l = data.langkah.trim();
        setTanyaKembali(Boolean(l && data.alur.langkahPada && data.alur.dijawab !== l && Date.now() - data.alur.langkahPada > JEDA_TANYA_MS));
        setMuat("siap");
      } catch (e) {
        console.error(e);
        if (aktif) setMuat("gagal");
      }
    })();
    muatPerjalanan(uid).then((m) => { if (aktif) { setKenali(bekalKenali(m)); setPuncak(puncakUntukAI(m.r as Isian, hariIni())); } }).catch(() => { /* bekal tetap bisa ditulis sendiri */ });
    return () => { aktif = false; };
  // Muat per akun, bukan per objek user (TOKEN_REFRESHED membuat objek baru).
  }, [uid, authLoading, ulangMuat]);

  useEffect(() => {
    if (muat === "siap" && provinsiAkun && !kini.current.alur.provinsi) {
      setD((p) => ({ ...p, alur: { ...p.alur, provinsi: provinsiAkun } }));
    }
  }, [muat, provinsiAkun]);

  // ── Simpan sendiri ──
  const simpan = useCallback(async () => {
    if (!berubah.current) return;
    const data = kini.current, nomor = nomorUbah.current;
    setSimpanan("sedang");
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
      const keServer = uid ? await bolehSimpan() : false;
      if (uid) {
        const { error } = await simpanFase("phase_3_jalan_bakti", uid, data);
        if (error) throw error;
      }
      if (nomorUbah.current === nomor) berubah.current = false;
      setSimpanan(keServer ? "sudah" : "perangkat");
    } catch (e) {
      console.error(e);
      setSimpanan("gagal");
    }
  }, [uid]);

  useEffect(() => {
    if (muat !== "siap" || !berubah.current) return;
    // Langsung ditulis di perangkat, supaya detik terakhir sebelum halaman tertutup tidak hilang.
    if (uid) tulisDraf("phase_3_jalan_bakti", uid, d);
    else { tandaiTamu("phase_3_jalan_bakti"); try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch { /* penuh */ } }
    const t = window.setTimeout(simpan, JEDA_SIMPAN_MS);
    return () => window.clearTimeout(t);
  }, [d, muat, simpan, uid]);

  // Pindah halaman, pindah aplikasi, atau menutup tab sebelum jeda habis: simpan sekarang juga.
  useEffect(() => {
    const sembunyi = () => { if (document.visibilityState === "hidden") void simpan(); };
    document.addEventListener("visibilitychange", sembunyi);
    return () => { document.removeEventListener("visibilitychange", sembunyi); void simpan(); };
  }, [simpan]);

  function toggleSdg(id: string) {
    ubahData((p) => ({
      ...p,
      sdgTags: p.sdgTags.includes(id) ? p.sdgTags.filter((x) => x !== id) : [...p.sdgTags, id],
    }));
  }

  function selectMedan(id: string) {
    ubahData((p) => {
      const lain = p.medanLain ?? [];
      const terpilih = [p.medan, ...lain].filter(Boolean) as string[];
      const byMedan = { ...(p.rolesByMedan ?? {}) };
      if (terpilih.includes(id)) {
        // lepas medan ini: buang sub-tantangan dan peran miliknya
        const k = C.klaster.find((x) => x.id === id);
        const subIds = new Set((k?.subTantangan ?? []).map((x) => x.id));
        delete byMedan[id];
        const sisa = terpilih.filter((x) => x !== id);
        const rumusan = { ...(p.rumusanByMedan ?? {}) };
        delete rumusan[id];
        return aturPeran(
          { ...p, medan: sisa[0] ?? null, medanLain: sisa.slice(1), subPicks: p.subPicks.filter((x) => !subIds.has(x)), rumusanByMedan: rumusan },
          byMedan,
        );
      }
      if (!p.medan) return { ...p, medan: id };
      return { ...p, medanLain: [...lain, id] };
    });
  }

  function setPeranMedan(medanId: string, picked: string[]) {
    ubahData((p) => aturPeran(p, { ...(p.rolesByMedan ?? {}), [medanId]: picked }));
  }

  function pilihPeranDesain(r: string) {
    ubahData((p) => gantiPeranAktif(p, r));
  }

  const medanTerpilih = [d.medan, ...(d.medanLain ?? [])].filter(Boolean) as string[];

  function toggleSub(id: string) {
    ubahData((p) => ({
      ...p,
      subPicks: p.subPicks.includes(id) ? p.subPicks.filter((x) => x !== id) : [...p.subPicks, id],
    }));
  }

  function togglePeduli(id: string) {
    ubahData((p) => ({
      ...p,
      peduliPicks: p.peduliPicks.includes(id)
        ? p.peduliPicks.filter((x) => x !== id)
        : [...p.peduliPicks, id],
    }));
  }

  // ── Bahan untuk langkah berikutnya ──
  const sekitarDari = useCallback((p: JBData): Sekitar => ({
    subPicks: p.subPicks,
    tantangan: SEMUA_TANTANGAN.filter((s) => p.subPicks.includes(s.id)).map((s) => s.label),
    siapa: [...C.lensaKepedulian.tier1Items, ...C.lensaKepedulian.tier2Wajah].filter((x) => p.peduliPicks.includes(x.id)).map((x) => x.label),
    kenali,
    langkah: p.langkah,
    puncak,
  }), [kenali, puncak]);
  const sekitar = useMemo(() => sekitarDari(d), [sekitarDari, d]);

  async function saran<H>(jenis: JenisSaran, tanya: (a: Alur, s: Sekitar) => Promise<JawabanAI<H>>, pakai: (h: H, bahan: JBData) => void) {
    if (minta[jenis].sibuk) return;
    const bahan = kini.current;
    ubah({ menunggu: jenis });
    setMinta((m) => ({ ...m, [jenis]: { sibuk: true, galat: "" } }));
    const j = await tanya(bahan.alur, sekitarDari(bahan));
    if ("hasil" in j) pakai(j.hasil, bahan);
    ubahData((p) => (p.alur.menunggu === jenis ? { ...p, alur: { ...p.alur, menunggu: "" } } : p));
    if ("distress" in j) setDistress(j.distress);
    else if (j.pertolongan) setDistress(j.pertolongan);
    setMinta((m) => ({ ...m, [jenis]: { sibuk: false, galat: "galat" in j ? j.galat : "" } }));
  }

  const jalankanGagasan = () =>
    saran("gagasan", mintaGagasan, (h, b) => ubah({ gagasan: h, gagasanDari: sidikCerita(b.alur, sekitarDari(b)), pilihan: "" }));

  const jalankanHidup = (jalan?: HasilJalan) =>
    saran("hidup", (a, s) => mintaHidup(jalan ? { ...a, jalan } : a, s), (h) => ubah({ hidup: h }));

  const jalankanJalan = () =>
    saran("jalan", mintaJalan, (h, b) => { ubahData((p) => {
      // Langkah dari saran baru hanya mengganti langkah yang kosong, yang berasal dari saran lama, atau yang sudah dijalani.
      const lama = p.alur.jalan?.langkah;
      const t = p.langkah.trim();
      const ganti = !t || t === lama?.lakukan || t === lama?.ringan || t === p.alur.dijawab;
      return {
        ...p,
        langkah: ganti ? h.langkah.lakukan : p.langkah,
        alur: { ...p.alur, jalan: h, hidup: null, jalanDari: sidikJalan(b.alur), langkahPada: ganti ? Date.now() : p.alur.langkahPada },
      };
    }); void jalankanHidup(h); });

  const jalankanLembar = () => {
    setYakinTimpa(false);
    return saran("lembar", mintaLembar, (h, b) => ubah({ lembar: h.lembar, lembarDari: sidikLembar(b.alur, b.langkah) }));
  };

  // Halaman ditinggal sebelum jawabannya datang: minta lagi sekali saat dibuka.
  const lanjutkanSaran = useRef<() => void>(() => {});
  lanjutkanSaran.current = () => {
    const m = a.menunggu;
    if (m === "gagasan") void jalankanGagasan();
    if (m === "jalan") void jalankanJalan();
    if (m === "hidup") void jalankanHidup();
    if (m === "lembar") void jalankanLembar();
  };
  useEffect(() => { if (muat === "siap") lanjutkanSaran.current(); }, [muat]);

  // ── Pindah langkah ──
  function buka(s: LangkahAlur) {
    setKurang("");
    ubah({ langkah: s, terjauh: Math.max(a.terjauh, s) as LangkahAlur });
    window.scrollTo({ top: 0 });
  }

  // Tautan dari jawaban orang tua atau Guru BK membuka langkah yang dimaksud, sejauh yang sudah dicapai.
  const dituju = useRef(false);
  useEffect(() => {
    const n = Number(new URLSearchParams(cari).get("langkah"));
    if (muat !== "siap" || dituju.current || !LANGKAH.includes(n as LangkahAlur)) return;
    dituju.current = true;
    const s = Math.min(n, a.terjauh) as LangkahAlur;
    if (s !== a.langkah) ubah({ langkah: s });
  }, [muat, cari, a.terjauh, a.langkah, ubah]);

  function lanjut() {
    const s = a.langkah;
    if (s === 1 && !cukupCerita(a, sekitar)) return setKurang(T.masalah.kurang);
    if (s === 2 && !a.rumusan.trim()) return setKurang(T.gagasan.kurang);
    if (s === 4 && !d.langkah.trim()) return setKurang(T.minggu.kurang);
    if (s === 5) return;
    buka((s + 1) as LangkahAlur);
    // Tombolnya sudah berkata "Lihat yang bisa kubangun": saran pertama langsung diminta, tanpa ketukan kedua.
    if (s === 1 && !a.gagasan) void jalankanGagasan();
    if (s === 2 && !a.jalan) void jalankanJalan();
    if (s === 4 && !a.lembar) void jalankanLembar();
  }

  if (muat !== "siap") return <LayarMuat gagal={muat === "gagal"} onUlang={() => setUlangMuat((n) => n + 1)} />;

  const s = a.langkah;
  const judul = s === 5 && !untukOrangTua ? T.langkah[5].judulUmum : T.langkah[s].judul;
  const jalanBerubah = Boolean(a.jalan) && a.jalanDari !== sidikJalan(a);
  const saranJalan = <MintaSaran p={minta.jalan} ada={Boolean(a.jalan)} berubah={jalanBerubah} onMinta={jalankanJalan} onCerita={() => buka(1)} teks={T.hidup} />;
  const saranHidup = a.jalan && !a.hidup && !minta.jalan.sibuk
    ? <MintaSaran p={minta.hidup} ada={false} berubah={false} onMinta={() => void jalankanHidup()} teks={{ ...T.hidup, memuat: T.hidup.memuatNafkah, minta: T.hidup.mintaNafkah }} />
    : null;

  return (
    <main className="container mx-auto max-w-2xl px-6 py-8">
      <Penunjuk kini={s} terjauh={a.terjauh} onPilih={buka} />
      {tanyaKembali && (
        <KembaliLagi
          langkah={d.langkah.trim()}
          cerita={a.ceritaDraf}
          onCerita={(x) => ubah({ ceritaDraf: x })}
          onTutup={() => { setTanyaKembali(false); ubah({ dijawab: d.langkah.trim() }); }}
          onBelum={() => { setTanyaKembali(false); buka(4); }}
          onSudah={(cerita) => {
            const langkah = d.langkah.trim();
            setTanyaKembali(false);
            // Tulis dulu ke salinan terbaru, supaya permintaan berikutnya sudah membawa ceritanya.
            const baru = { ...kini.current, alur: { ...kini.current.alur, dicoba: cerita, ceritaDraf: "", dijawab: langkah, langkah: 4 as LangkahAlur, terjauh: Math.max(a.terjauh, 4) as LangkahAlur, riwayat: [...a.riwayat, { langkah, cerita, pada: Date.now() }] } };
            kini.current = baru;
            ubahData(() => baru);
            if (baru.alur.rumusan.trim()) void jalankanJalan();
          }}
        />
      )}
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">{judul}</h1>

      {distress && <div className="mb-8"><RujukanDistress tingkat={distress} onTutup={() => setDistress(null)} /></div>}

      {s === 1 && (
        <LangkahMasalah
          a={a}
          ubah={ubah}
          onSudahPunya={() => { buka(2); setTimeout(() => document.getElementById("alur-rumusan")?.focus(), 50); }}
          kenali={kenali}
          ditandai={sekitar.tantangan}
          contoh={<ContohTantangan medan={medanTerpilih} subPicks={d.subPicks} onMedan={selectMedan} onSub={toggleSub} />}
          siapa={<LensaKepedulian peduli={d.peduliPicks} onPeduli={togglePeduli} />}
          daerah={a.provinsi ? <GambaranDaerah province={a.provinsi} judul={T.masalah.lipatDaerah} /> : null}
          bacaan={<BacaanJalanBakti sdgTags={d.sdgTags} onSdg={toggleSdg} />}
        />
      )}

      {s === 2 && (
        <LangkahGagasan
          a={a}
          ubah={ubah}
          saran={<MintaSaran p={minta.gagasan} ada={Boolean(a.gagasan)} berubah={a.gagasanDari !== sidikCerita(a, sekitar)} onMinta={jalankanGagasan} onCerita={() => buka(1)} teks={{ ...T.gagasan }} />}
          peran={
            <div className="space-y-5">
              {C.gerakan2.tampar.map((p) => <p key={p} className="text-sm leading-relaxed text-foreground/90">{p}</p>)}
              {(medanTerpilih.length ? medanTerpilih : [MEDAN_UMUM]).map((mid) => {
                const k = C.klaster.find((x) => x.id === mid);
                return (
                  <div key={mid} className="space-y-3">
                    {medanTerpilih.length > 1 && <h3 className="font-heading text-base font-semibold text-foreground">{k?.nama}</h3>}
                    <BroadenRoles
                      medan={{ id: mid, nama: k?.nama ?? a.lihat.trim().slice(0, 110) }}
                      subPicks={SEMUA_TANTANGAN.filter((x) => x.medan === mid && d.subPicks.includes(x.id)).map((x) => x.label)}
                      siapa={sekitar.siapa}
                      province={a.provinsi || null}
                      initialPicked={d.rolesByMedan?.[mid] ?? []}
                      onPickedChange={(picked) => setPeranMedan(mid, picked)}
                      initialRumusan={d.rumusanByMedan?.[mid]}
                      onRumusanChange={(r) => ubahData((p) => ({ ...p, rumusanByMedan: { ...(p.rumusanByMedan ?? {}), [mid]: r } }))}
                    />
                  </div>
                );
              })}
            </div>
          }
        />
      )}

      {s === 3 && <LangkahMenghidupi a={a} ubah={ubah} saran={minta.hidup.sibuk ? null : saranJalan} saranHidup={saranHidup} />}

      {s === 4 && (
        <LangkahMinggu
          a={a}
          ubah={ubah}
          langkah={d.langkah}
          onLangkah={ubahLangkah}
          saran={!a.jalan || jalanBerubah || minta.jalan.sibuk || minta.jalan.galat ? saranJalan : null}
          caraLain={
            <div className="space-y-5">
              {C.gerakan3.intro.map((p, i) => (
                <p key={p} className="text-sm leading-relaxed text-foreground/90">{p}{C.gerakan3.introCite[i] && <Cite id={C.gerakan3.introCite[i] as string} />}</p>
              ))}
              {d.roles.length > 1 && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{C.ui.pilihPeranDesain}</p>
                  <div className="flex flex-wrap gap-2">
                    {d.roles.map((r) => <Chip key={r} active={peranAktif(d) === r} onClick={() => pilihPeranDesain(r)}>{r}</Chip>)}
                  </div>
                </div>
              )}
              <DesainLangkah
                key={peranAktif(d) || "tanpa-peran"}
                content={C.gerakan3}
                medanNama={C.klaster.find((k) => k.id === medanPemilik(d, peranAktif(d)))?.nama || a.jalan?.inti.judul || ""}
                role={peranAktif(d) || null}
                siswa={untukOrangTua}
                initialLangkah={d.langkah}
                onLangkahChange={ubahLangkah}
                userId={uid}
                province={a.provinsi || null}
              />
            </div>
          }
        />
      )}

      {s === 5 && (
        <LangkahLembar
          a={a}
          ubah={ubah}
          untukOrangTua={untukOrangTua}
          berubah={a.lembarDari !== sidikLembar(a, d.langkah)}
          saran={
            <MintaSaran
              p={minta.lembar}
              ada={Boolean(a.lembar)}
              berubah={a.lembarDari !== sidikLembar(a, d.langkah)}
              onMinta={() => (lembarBerisi(a.lembar) && !yakinTimpa ? setYakinTimpa(true) : void jalankanLembar())}
              teks={{ ...T.lembar, mintaLain: yakinTimpa ? T.lembar.timpaYa : T.lembar.mintaLain }}
              sebelumMinta={yakinTimpa ? (
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-sm text-foreground/90">{T.lembar.timpa}</p>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setYakinTimpa(false)}>{T.lembar.timpaTidak}</Button>
                </div>
              ) : !a.lembar && minta.lembar.galat ? (
                <Button type="button" onClick={() => ubah({ lembar: lembarDariIsian(a, sekitar), lembarDari: sidikLembar(a, d.langkah) })}>{T.lembar.tulisSendiri}</Button>
              ) : null}
            />
          }
          ringkasan={
            <dl className="space-y-4">
              {([
                [C.tuntaskan.labelMedan, medanTerpilih.map((m) => C.klaster.find((k) => k.id === m)?.nama).filter(Boolean).join(", ")],
                [C.tuntaskan.labelSiapa, [a.bantu, ...sekitar.siapa].filter(Boolean).join(", ")],
                [C.tuntaskan.labelPeran, d.roles.join(", ")],
                [C.tuntaskan.labelLangkah, d.langkah.trim()],
                ...a.riwayat.map((r) => [T.lembar.sudahDicoba, `${r.langkah} ${r.cerita}`]),
              ] as string[][]).map(([l, v], i) => (
                <div key={`${l}-${i}`}>
                  <dt className="text-sm text-muted-foreground">{l}</dt>
                  <dd className={cn("text-[15px] leading-relaxed", v ? "text-foreground" : "text-muted-foreground")}>{v || C.tuntaskan.kosong}</dd>
                </div>
              ))}
            </dl>
          }
        />
      )}

      <div className="space-y-3 pb-4 pt-10">
        {kurang && <p role="alert" className="text-sm text-foreground">{kurang}</p>}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {s > 1 ? (
            <Button variant="outline" onClick={() => buka((s - 1) as LangkahAlur)}><ChevronLeft className="mr-1 h-4 w-4" />{T.kembali}</Button>
          ) : <span />}
          {s < 5 ? (
            <Button size="lg" onClick={lanjut}>{T.lanjut[s]}<ChevronRight className="ml-1 h-4 w-4" /></Button>
          ) : (
            <Button variant="outline" onClick={() => navigate("/sintesis")}>{T.lembar.satukan}<ChevronRight className="ml-1 h-4 w-4" /></Button>
          )}
        </div>
        <TandaSimpan status={simpanan} onUlangi={() => void simpan()} />
      </div>

      {user && <SuluCompanion />}
    </main>
  );
}
