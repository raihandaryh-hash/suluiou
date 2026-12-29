import { Ujung } from "@/components/pendamping/Ujung";
import { SKILL_KATA } from "@/data/kampungContent";
import { TEKS_SERATUS, WAJAH } from "@/data/seratusContent";
import { sampaiKe } from "@/lib/seratus";
import SkillHidup, { TEKS_SKILL_HIDUP } from "@/components/SkillHidup";
import { useState, useMemo, useEffect, useRef, createContext, useContext, type ReactNode } from "react";
import SumberTeks from "@/components/SumberTeks";
import { useLocation, Link } from "react-router-dom";
import { ArrowRight, ArrowLeftRight, X, ChevronDown, ArrowLeft, Search, Network, List, Maximize2 } from "lucide-react";
import Logo from "@/components/Logo";
import { cn } from "@/lib/utils";
import { LAYERS, AI_RISK, NODES, ISTILAH_BRIDGE, CONNECTION_MAP, type SkillNode } from "@/data/skillMapContent";
import { skillMapDeklarasi } from "@/data/skillMapNarasiContent";
import { JALUR, WUJUD_PER_JALUR, wujudJudul, wujudCatatan, intiManusia, payungPeta, faqSkillMap } from "@/data/skillMapGel2Content";
import SetelahPeta from "@/components/SetelahPeta";
import { hadisHilm, petakuContent, susunPetaku, type Petaku } from "@/data/skillMapGel3Content";
import { muatPerjalanan } from "@/lib/proposalDiri";
import { useAuth } from "@/hooks/useAuth";
import RancangBekal from "@/components/RancangBekal";
import { PETA_BEKAL_AI_TERBUKA } from "@/data/flags";
import { getNote, upsertNote, pemilikCatatan } from "@/lib/notes";
import { aturJejak, bacaJejak, hapusRencana, intipJejak, kunciJejakCocok, mencobaLama, rencanaBerisi, ringkasJejak, simpanRencana, ulangJejak, PERISTIWA_JEJAK, type Jejak, type RencanaPercobaan, type StatusJejak } from "@/lib/jejakPeta";
import { jejakContent, tanggalPendek } from "@/data/skillMapGel4Content";
import { track } from "@/lib/track";

type NodeType = SkillNode;

// ─────────────────────────────────────────────────────────────
// useIsXl — deteksi viewport ≥1280px (panel samping vs bottom sheet)
// ─────────────────────────────────────────────────────────────
function useIsXl() {
  const [isXl, setIsXl] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1280px)").matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = (e: MediaQueryListEvent) => setIsXl(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isXl;
}

// ─────────────────────────────────────────────────────────────
// useJejak — jejak "coba minggu ini" per akun (atau tamu) di perangkat. Semua komponen di halaman ikut segar
// lewat peristiwa PERISTIWA_JEJAK, termasuk saat akun berganti.
// ─────────────────────────────────────────────────────────────
type JejakApi = { jejak: Jejak; siap: boolean; atur: (simpul: string, status: StatusJejak | null) => void; ulang: (simpul: string) => void; rencanakan: (simpul: string, r: RencanaPercobaan) => boolean; hapusRencanaku: (simpul: string) => void; pemilik: string | null };
const JejakKonteks = createContext<JejakApi | null>(null);

// Satu sumber jejak per halaman (pemeriksa gel. 4): useAuth dipanggil sekali, jadi lembar bawah yang baru terbuka
// tidak sempat menulis ke "tamu" sebelum akun terbaca. Pendengar antar-tab hanya bereaksi pada kunci jejak milik
// akun ini dan membaca tanpa menyentuh masa simpan, supaya dua tab tidak saling menulis tanpa henti.
function JejakProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const uid = user?.id ?? null;
  const [jejak, setJejak] = useState<Jejak>({});
  useEffect(() => {
    if (loading) return;
    setJejak(bacaJejak(uid));
    const segar = () => {
      const b = intipJejak(uid);
      setJejak((p) => (JSON.stringify(p) === JSON.stringify(b) ? p : b));
    };
    const onStorage = (e: StorageEvent) => { if (kunciJejakCocok(e.key, uid)) segar(); };
    window.addEventListener(PERISTIWA_JEJAK, segar);
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener(PERISTIWA_JEJAK, segar); window.removeEventListener("storage", onStorage); };
  }, [uid, loading]);
  const api: JejakApi = {
    jejak,
    siap: !loading,
    atur: (simpul, status) => {
      if (loading) return;
      setJejak(aturJejak(uid, simpul, status));
      track("peta_jejak", { method: status ?? "batal", value: simpul });
    },
    ulang: (simpul) => {
      if (loading) return;
      setJejak(ulangJejak(uid, simpul));
      track("peta_jejak", { method: "ulang", value: simpul });
    },
    // Isi rencana tidak pernah dikirim ke analitik; yang tercatat hanya bahwa rencana dibuat.
    // Memulai dengan rencana tetap tercatat sebagai "mencoba", supaya hitungan percobaan tidak pecah (pemeriksa).
    rencanakan: (simpul, r) => {
      if (loading) return false;
      setJejak(simpanRencana(uid, simpul, r));
      track("peta_jejak", { method: "mencoba", value: simpul });
      track("peta_jejak", { method: "rencana", value: simpul });
      return true;
    },
    hapusRencanaku: (simpul) => {
      if (loading) return;
      setJejak(hapusRencana(uid, simpul));
      track("peta_jejak", { method: "hapus_rencana", value: simpul });
    },
    pemilik: uid,
  };
  return <JejakKonteks.Provider value={api}>{children}</JejakKonteks.Provider>;
}

const JEJAK_KOSONG: JejakApi = { jejak: {}, siap: false, atur: () => {}, ulang: () => {}, rencanakan: () => false, hapusRencanaku: () => {}, pemilik: null };
function useJejak(): JejakApi {
  return useContext(JejakKonteks) ?? JEJAK_KOSONG;
}

// ─────────────────────────────────────────────────────────────
// CobaMingguIni — satu langkah nyata per skill, lalu jejaknya: mencoba → sudah. Tanpa skor.
// ─────────────────────────────────────────────────────────────
function CobaMingguIni({ node, onSudah }: { node: NodeType; onSudah: () => void }) {
  const { jejak, atur, ulang, rencanakan, hapusRencanaku, siap, pemilik } = useJejak();
  const j = jejak[node.id];
  const T = jejakContent;
  const [kabar, setKabar] = useState("");
  const [merancang, setMerancang] = useState(false);
  const [isi, setIsi] = useState<RencanaPercobaan>({});
  const disentuh = useRef(false);
  const utama = useRef<HTMLButtonElement>(null);
  const isianPertama = useRef<HTMLTextAreaElement>(null);
  // Tombol yang baru diketuk hilang; fokus dipindah ke tombol utama keadaan berikutnya (pemeriksa gel. 4).
  useEffect(() => { if (disentuh.current) utama.current?.focus(); }, [j?.status]);
  useEffect(() => { if (merancang) isianPertama.current?.focus(); }, [merancang]);
  // Akun berganti saat form terbuka: buang isian supaya tidak tersimpan ke pemilik yang salah (pemeriksa).
  useEffect(() => { setMerancang(false); setIsi({}); }, [pemilik]);
  const tombol = "min-h-11 text-sm font-semibold rounded-full px-4 py-2 transition-colors disabled:opacity-50";
  const klik = (f: () => void, k: string) => () => { disentuh.current = true; f(); setKabar(k); };
  const kolom = "mt-1 w-full rounded-lg border border-teal-700/30 bg-background p-2 text-sm text-foreground";
  const mulai = (denganRencana: boolean) => {
    disentuh.current = true;
    if (denganRencana && rencanaBerisi(isi)) rencanakan(node.id, isi);
    else atur(node.id, "mencoba");
    setMerancang(false);
    setIsi({});
    setKabar(T.srStatusMencoba);
  };
  const tutup = () => { setMerancang(false); setIsi({}); requestAnimationFrame(() => utama.current?.focus()); };
  const r = j?.rencana;
  return (
    <DataBox colorKey="teal" label="Coba minggu ini">
      <span className="block">{node.cobaMingguIni}</span>
      <span className="sr-only" role="status">{kabar}</span>
      {!j && merancang && (
        <span className="mt-3 block rounded-lg bg-teal-700/5 p-3" role="group" aria-labelledby={`rancang-${node.id}`} aria-describedby={`rancang-pengantar-${node.id}`}
          onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); tutup(); } }}>
          <span id={`rancang-${node.id}`} className="block text-sm font-semibold">{T.rancangJudul}</span>
          <span id={`rancang-pengantar-${node.id}`} className="block text-xs mt-1">{T.rancangPengantar}</span>
          <label className="mt-3 block text-xs font-medium">{T.tanyaHasil}
            <textarea ref={isianPertama} rows={2} maxLength={280} className={kolom} value={isi.hasil ?? ""} onChange={(e) => setIsi((p) => ({ ...p, hasil: e.target.value }))} />
          </label>
          <label className="mt-2 block text-xs font-medium">{T.tanyaHambatan}
            <textarea rows={2} maxLength={280} className={kolom} value={isi.hambatan ?? ""} onChange={(e) => setIsi((p) => ({ ...p, hambatan: e.target.value }))} />
          </label>
          <label className="mt-2 block text-xs font-medium">{T.tanyaKalau}
            <span className="block font-normal text-muted-foreground">{T.contohKalau}</span>
            <textarea rows={2} maxLength={280} className={kolom} value={isi.kalau ?? ""} onChange={(e) => setIsi((p) => ({ ...p, kalau: e.target.value }))} />
          </label>
          <span className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={cn(tombol, "bg-teal-700 text-white hover:bg-teal-800")} onClick={() => mulai(true)}>{T.tombolSimpanRencana}</button>
            <button type="button" className={cn(tombol, "border border-teal-700/40 hover:bg-teal-700/10")} onClick={() => mulai(false)}>{T.tombolLewati}</button>
            <button type="button" className={cn(tombol, "hover:bg-teal-700/10")} onClick={tutup}>{T.tombolTutupRancang}</button>
          </span>
        </span>
      )}
      <span className="mt-3 flex flex-wrap items-center gap-2">
        {!j && !merancang && (
          <button ref={utama} type="button" disabled={!siap} className={cn(tombol, "bg-teal-700 text-white hover:bg-teal-800")} onClick={() => setMerancang(true)}>
            {siap ? T.tombolMulai : T.menunggu}
          </button>
        )}
        {j?.status === "mencoba" && (
          <>
            <span className="text-xs font-medium w-full">{T.mencobaSejak(tanggalPendek(j.sejak))}</span>
            {r && <RencanaTampil r={r} onHapus={() => { hapusRencanaku(node.id); setKabar(T.srRencanaDihapus); }} />}
            {r && <span className="text-xs w-full">{T.sulitItuWajar}</span>}
            <button ref={utama} type="button" className={cn(tombol, "bg-teal-700 text-white hover:bg-teal-800")} onClick={klik(() => { atur(node.id, "sudah"); onSudah(); }, T.srStatusSudah)}>
              {T.tombolSudah}
            </button>
            <button type="button" className={cn(tombol, "border border-teal-700/40 hover:bg-teal-700/10")} onClick={klik(() => atur(node.id, null), T.srStatusBatal)}>
              {T.tombolBatal}
            </button>
          </>
        )}
        {j?.status === "sudah" && (
          <>
            <span className="text-xs font-medium w-full"><span aria-hidden>✓ </span>{T.sudah} {T.ajakCatat}</span>
            {r && <RencanaTampil r={r} onHapus={() => { hapusRencanaku(node.id); setKabar(T.srRencanaDihapus); }} />}
            <button ref={utama} type="button" className={cn(tombol, "border border-teal-700/40 hover:bg-teal-700/10")} onClick={klik(() => ulang(node.id), T.srStatusMencoba)}>
              {T.tombolUlang}
            </button>
          </>
        )}
      </span>
    </DataBox>
  );
}

function RencanaTampil({ r, onHapus }: { r: RencanaPercobaan; onHapus: () => void }) {
  const T = jejakContent;
  return (
    <span className="block w-full rounded-lg bg-teal-700/5 p-2 text-xs">
      <span className="block font-semibold">{T.rencanaku}</span>
      {r.hasil && <span className="block mt-1"><span className="font-medium">{T.labelHasil}:</span> {r.hasil}</span>}
      {r.hambatan && <span className="block mt-1"><span className="font-medium">{T.labelHambatan}:</span> {r.hambatan}</span>}
      {r.kalau && <span className="block mt-1"><span className="font-medium">{T.awalanKalau}:</span> {r.kalau}</span>}
      <button type="button" className="mt-1 min-h-11 underline underline-offset-2" onClick={onHapus}>{T.tombolHapusRencana}</button>
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// Catatanku — tangkap catatan-baca per node. Mengalir ke Surat Perjalanan (D).
// ─────────────────────────────────────────────────────────────
function Catatanku({ anchor, label, buka = 0 }: { anchor: string; label: string; buka?: number }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const kotak = useRef<HTMLDivElement>(null);
  const isian = useRef<HTMLTextAreaElement>(null);
  // Catatan per pemilik (Gelombang 0): akun dibaca sekali di JejakProvider; sebelum siap, tidak ada baca-tulis.
  const { siap, pemilik: uid } = useJejak();
  const pemilik = siap ? pemilikCatatan(uid) : null;

  useEffect(() => {
    if (!pemilik) return;
    const n = getNote(pemilik, "skillmap", anchor);
    setText(n?.text ?? "");
    setOpen(!!n?.text);
  }, [anchor, pemilik]);
  useEffect(() => { if (buka > 0) setOpen(true); }, [buka]);
  // Dibuka dari "Sudah kucoba": gulir ke kotak catatan dan fokus ke isian, supaya terlihat di HP.
  useEffect(() => {
    if (buka > 0 && open) {
      kotak.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      isian.current?.focus({ preventScroll: true });
    }
  }, [buka, open]);

  function save() {
    if (!pemilik) return;
    upsertNote(pemilik, "skillmap", anchor, label, text);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <span className="text-base leading-none">+</span> Catatanku tentang skill ini
      </button>
    );
  }

  return (
    <div ref={kotak} className="rounded-xl border border-border bg-muted/40 p-3">
      <p className="text-xs font-bold tracking-widest uppercase mb-2 text-muted-foreground">Catatanku</p>
      <textarea
        ref={isian}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Apa yang menarik buatmu di sini? Tulis sebelum lupa. Catatan ini nanti terkumpul di Surat Perjalananmu."
        disabled={!pemilik}
        className="w-full min-h-[72px] rounded-lg border border-border bg-background p-2 text-sm leading-relaxed outline-none focus:border-primary/60"
      />
      <div className="flex items-center gap-3 mt-2">
        <button
          onClick={save}
          disabled={!pemilik}
          className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          Simpan
        </button>
        {saved && <span className="text-xs text-green-600">Tersimpan ✓</span>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// NodePill — chip di view Daftar
// ─────────────────────────────────────────────────────────────
function NodePill({ node, isActive, isConnected, isJembatanHighlighted, dimmed, onClick, jejak }: { node: NodeType; isActive: boolean; isConnected: boolean; isJembatanHighlighted: boolean; dimmed: boolean; onClick: () => void; jejak?: StatusJejak }) {
  const colors = LAYERS[node.layer].colors;
  let style: React.CSSProperties = { opacity: dimmed ? 0.3 : 1, borderWidth: 1.5 };
  let className = "flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border shrink-0 transition-all bg-background border-border text-muted-foreground";
  if (isActive) {
    style = { backgroundColor: colors.bg, borderColor: colors.dot, color: colors.text, boxShadow: `0 0 0 2px ${colors.ring}`, opacity: 1, borderWidth: 1.5 };
    className = "flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border shrink-0 transition-all";
  } else if (isConnected) {
    style = { backgroundColor: "#FFFBEB", borderColor: "#FCD34D", color: "#78350F", opacity: 1, borderWidth: 1.5 };
    className = "flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border shrink-0 transition-all";
  } else if (isJembatanHighlighted) {
    style = { backgroundColor: "#FFFBEB", borderColor: "#FCD34D", color: "#78350F", boxShadow: "0 0 0 2px #FCD34D", opacity: 1, borderWidth: 1.5 };
    className = "flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border shrink-0 transition-all";
  }
  const sectorDot = node.sectorStatus === "growing" ? "#22C55E" : node.sectorStatus === "vulnerable" ? "#EF4444" : null;
  return (
    <button id={`node-${node.id}`} onClick={onClick} className={className} style={style} aria-pressed={isActive}>
      {sectorDot && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sectorDot }} />}
      <span>{SKILL_KATA[node.id]?.[0] ?? node.name}</span>
      {node.isProvenCausal && <span className="text-violet-500 text-xs font-bold ml-0.5">★</span>}
      <TandaJejak status={jejak} />
    </button>
  );
}

function TandaJejak({ status }: { status?: StatusJejak }) {
  if (!status) return null;
  return status === "sudah"
    ? <span className="ml-0.5 text-[11px] font-bold text-teal-700" title={jejakContent.srSudah}><span aria-hidden>✓</span><span className="sr-only"> {jejakContent.srSudah}</span></span>
    : <span className="ml-0.5 inline-flex items-center" title={jejakContent.srMencoba}><span aria-hidden className="inline-block w-2 h-2 rounded-full border-2 border-teal-600" /><span className="sr-only"> {jejakContent.srMencoba}</span></span>;
}

function DataBox({ colorKey, label, children }: { colorKey: string; label: string; children: React.ReactNode }) {
  const map: Record<string, { bg: string; lc: string; tc: string }> = {
    amber: { bg: "#FFFBEB", lc: "#D97706", tc: "#92400E" },
    blue: { bg: "#EFF6FF", lc: "#2563EB", tc: "#1E3A5F" },
    violet: { bg: "#F5F3FF", lc: "#7C3AED", tc: "#3B0764" },
    green: { bg: "#F0FDF4", lc: "#16A34A", tc: "#14532D" },
    teal: { bg: "#F0FDFA", lc: "#0D9488", tc: "#134E4A" },
    rose: { bg: "#FFF1F2", lc: "#E11D48", tc: "#881337" },
  };
  const c = map[colorKey] || map.amber;
  return (
    <div className="rounded-xl p-3" style={{ backgroundColor: c.bg }}>
      <p className="text-xs font-bold mb-1" style={{ color: c.lc }}>{label}</p>
      <p className="text-sm leading-relaxed" style={{ color: c.tc }}>{children}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// NodeDetail — panel detail (dipakai di Peta & Daftar). Kini + Catatanku.
// ─────────────────────────────────────────────────────────────
function NodeDetail({ node, onClose, onNavigate, chrome = true }: { node: NodeType; onClose: () => void; onNavigate: (n: NodeType) => void; chrome?: boolean }) {
  const [showSrc, setShowSrc] = useState(false);
  const [bukaCatatan, setBukaCatatan] = useState(0);
  const ai = AI_RISK[node.aiRisk];
  const lc = LAYERS[node.layer].colors;
  return (
    <div className={chrome ? "bg-card rounded-2xl border shadow-sm overflow-hidden" : "bg-card overflow-hidden"} style={chrome ? { borderColor: lc.border } : undefined}>
      <div className="px-5 pt-4 pb-3" style={{ backgroundColor: lc.bg }}>
        <div className="flex justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <h3 className="font-bold text-xl leading-tight" style={{ color: lc.text }}>{SKILL_KATA[node.id]?.[0] ?? node.name}</h3>
              {node.isProvenCausal && <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-violet-100 text-violet-700">★ Relasi kausal terbukti secara eksperimental</span>}
            </div>
            <p className="text-sm text-muted-foreground">{SKILL_KATA[node.id] ? `${node.name}, ` : ""}{node.techName}</p>
          </div>
          <button onClick={onClose} aria-label="Tutup"><X className="w-4 h-4 text-muted-foreground" /></button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full" style={{ backgroundColor: ai.bg, color: ai.text }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ai.dot }} />{ai.label}
          </span>
          {node.sectorStatus && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full" style={{ backgroundColor: node.sectorStatus === "growing" ? "#DCFCE7" : "#FEE2E2", color: node.sectorStatus === "growing" ? "#166534" : "#991B1B" }}>
              {node.sectorStatus === "growing" ? "↑ Tumbuh" : "↓ Rentan otomasi"}
            </span>
          )}
        </div>
      </div>
      <div className="px-5 py-4 space-y-3">
        <p className="text-sm leading-relaxed text-foreground/80">{node.description}</p>
        {node.cobaMingguIni && <CobaMingguIni node={node} onSudah={() => setBukaCatatan((n) => n + 1)} />}
        {node.caraMelatih && <DataBox colorKey="green" label={node.layer === 3 ? "Jalan masuknya" : "Cara melatihnya"}>{node.caraMelatih}</DataBox>}
        {WUJUD_PER_JALUR[node.id] && (
          <div className="rounded-xl border border-border bg-secondary/30 p-4">
            <p className="text-xs font-bold tracking-widest uppercase mb-2 text-muted-foreground">{wujudJudul}</p>
            <dl className="space-y-2">
              {JALUR.map((j) => (
                <div key={j.id}>
                  <dt className="text-xs font-semibold text-foreground/80">{j.label}</dt>
                  <dd className="text-sm leading-relaxed text-foreground/80">{WUJUD_PER_JALUR[node.id][j.id]}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground mt-2">{wujudCatatan}</p>
          </div>
        )}
        {sampaiKe(node.id).length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <p className="text-sm font-semibold text-foreground">{TEKS_SERATUS.dariPeta}</p>
            <p className="text-sm text-foreground/80">{TEKS_SERATUS.dariPetaIsi}</p>
            <ul className="mt-2 divide-y divide-border">
              {sampaiKe(node.id).map((x) => (
                <li key={x.w}><Link to={`/seratus?w=${x.w}&s=${x.s}`} className="block py-3 hover:underline underline-offset-4"><span className="block text-sm font-semibold">{WAJAH[x.w].label}</span><span className="block text-sm leading-relaxed text-foreground/80">{x.k}</span></Link></li>
              ))}
            </ul>
          </div>
        )}
        {node.aiNote && <DataBox colorKey="amber" label="Posisi terhadap AI">{node.aiNote}</DataBox>}
        {node.wefData && <DataBox colorKey="blue" label="Data WEF Future of Jobs 2025">{node.wefData}</DataBox>}
        {node.indonesiaData && <DataBox colorKey="violet" label="Data Indonesia">{node.indonesiaData}</DataBox>}
        {node.causal && node.causal.length > 0 && (
          <div className="rounded-xl p-4 border border-violet-200 bg-violet-50">
            <p className="text-xs font-bold text-violet-700 mb-3">Relasi kausal yang terbukti secara eksperimental — bukan hanya korelasi</p>
            {node.causal.map((c, i) => {
              const tgt = NODES.find(n => n.id === c.to);
              return (
                <div key={i} className="mb-2">
                  <div className="flex items-center gap-2 text-violet-800 mb-1">
                    {c.direction === "bidirectional" ? <ArrowLeftRight className="w-4 h-4 shrink-0" /> : c.direction === "to" ? <ArrowRight className="w-4 h-4 shrink-0" /> : <ArrowRight className="w-4 h-4 shrink-0 rotate-180" />}
                    <button onClick={() => tgt && onNavigate(tgt)} className="font-medium text-sm underline underline-offset-2">{tgt?.name}</button>
                  </div>
                  <p className="text-xs text-violet-600 italic ml-6 leading-relaxed">{c.citation}</p>
                </div>
              );
            })}
          </div>
        )}
        {node.connections && node.connections.length > 0 && (
          <div>
            <p className="text-xs font-bold tracking-widest uppercase mb-2 text-muted-foreground">Terhubung ke</p>
            <div className="flex flex-wrap gap-2">
              {node.connections.map(cid => {
                const cn = NODES.find(n => n.id === cid); if (!cn) return null;
                const cl = LAYERS[cn.layer].colors;
                return <button key={cid} onClick={() => onNavigate(cn)} className="text-xs px-3 py-1 rounded-full border hover:opacity-70 transition-opacity" style={{ backgroundColor: cl.pill, borderColor: cl.pillBorder, color: cl.pillText }}>{cn.name}</button>;
              })}
            </div>
          </div>
        )}
        {node.jalurAdaptasi && <DataBox colorKey="rose" label="Jalur adaptasinya">{node.jalurAdaptasi}</DataBox>}
        <Catatanku anchor={node.id} label={node.name} buka={bukaCatatan} />
        <div>
          <button onClick={() => setShowSrc(v => !v)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSrc ? "rotate-180" : ""}`} />
            {showSrc ? "Sembunyikan sumber" : "Lihat sumber"}
          </button>
          {showSrc && <p className="mt-2 text-xs text-muted-foreground leading-relaxed"><SumberTeks teks={node.source} simpul={node.id} /></p>}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PETA VIEW — graph: 4 lane, node berposisi deterministik, garis SVG.
// Strategi anti-spaghetti: garis kausal-terbukti SELALU tampil (khusus);
// garis koneksi biasa hanya tampil untuk node aktif. Posisi DIHITUNG, bukan diukur DOM.
// ─────────────────────────────────────────────────────────────
// Layout grid rapi (ala effective-html): tiap layer = BAND dengan header strip di atas,
// node tersusun grid beberapa kolom yang wrap ke bawah. Posisi DIHITUNG dalam px
// (deterministik) → garis SVG presisi tanpa mengukur DOM, dan tidak ada tumpang tindih.
const CANVAS_W = 820;
const SIDE_GUTTER = 24;
const COLS = 4;
const HEADER_H = 46;
const ROW_H = 96;
const LANE_PAD_B = 20;
const CARD_W = 178;
/** Nama lapis dalam bahasa sehari-hari; nama resminya menyertai. */
const LAPIS_KATA = ["Akarnya", "Yang cuma manusia bisa", "Yang bisa kamu pelajari", "Bidang tempat memakainya"];
const CELL_W = (CANVAS_W - SIDE_GUTTER * 2) / COLS;

interface NodePos { x: number; y: number; }
interface LayerBand { id: number; name: string; top: number; height: number; colors: typeof LAYERS[number]["colors"]; }

const LAYOUT = (() => {
  const pos: Record<string, NodePos> = {};
  const bands: LayerBand[] = [];
  let y = 0;
  LAYERS.forEach((layer) => {
    const inLayer = NODES.filter(n => n.layer === layer.id);
    const rows = Math.max(1, Math.ceil(inLayer.length / COLS));
    const top = y;
    const height = HEADER_H + rows * ROW_H + LANE_PAD_B;
    inLayer.forEach((n, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      pos[n.id] = { x: SIDE_GUTTER + (col + 0.5) * CELL_W, y: top + HEADER_H + (row + 0.5) * ROW_H };
    });
    bands.push({ id: layer.id, name: layer.name, top, height, colors: layer.colors });
    y += height;
  });
  return { pos, bands, canvasH: y };
})();
const POS = LAYOUT.pos;
const BANDS = LAYOUT.bands;
const CANVAS_H = LAYOUT.canvasH;

// daftar pasangan kausal-terbukti (selalu digambar khusus), dedup arah
const CAUSAL_EDGES = (() => {
  const seen = new Set<string>();
  const out: { a: string; b: string; bidir: boolean }[] = [];
  NODES.forEach(n => (n.causal || []).forEach(c => {
    const key = [n.id, c.to].sort().join("|");
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ a: n.id, b: c.to, bidir: c.direction === "bidirectional" });
  }));
  return out;
})();

function PetaView({ activeId, filteredIds, isFiltering, onSelect, sorotIds, jejak = {} }: { activeId: string | null; filteredIds: Set<string>; isFiltering: boolean; onSelect: (n: NodeType) => void; sorotIds: Set<string>; jejak?: Jejak }) {
  const activeConns = activeId ? Array.from(CONNECTION_MAP[activeId] || []) : [];
  // Sorotan banyak simpul (Jembatan Istilah, tautan dari halaman lain): berlaku selama tidak ada simpul aktif
  // di luar himpunan sorotan (#13).
  const adaSorot = sorotIds.size > 0 && (!activeId || sorotIds.has(activeId));

  function dimmed(id: string) {
    if (isFiltering && !filteredIds.has(id)) return true;
    if (adaSorot) return !sorotIds.has(id) && !(activeId && (id === activeId || activeConns.includes(id)));
    if (activeId && id !== activeId && !activeConns.includes(id)) return true;
    return false;
  }
  // Penanda lapis 0 dan 1 (#49): garis di sisi kanan yang merangkul dua lapis teratas.
  const intiAtas = BANDS[0]?.top ?? 0;
  const intiBawah = BANDS[1] ? BANDS[1].top + BANDS[1].height : 0;

  // kurva 'cable' (cubic bezier) — keluar/masuk node secara vertikal, lebih elegan dari garis lurus
  const edgePath = (a: NodePos, b: NodePos) => {
    const my = (a.y + b.y) / 2;
    return `M ${a.x} ${a.y} C ${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
  };

  return (
    <div className="overflow-x-auto pb-2">
      <div className="relative mx-auto" style={{ width: CANVAS_W, height: CANVAS_H }}>
        {/* band backgrounds (selang-seling halus) */}
        {BANDS.map((band, i) => (
          <div key={band.id} className="absolute left-0" style={{ top: band.top, width: CANVAS_W, height: band.height, backgroundColor: i % 2 === 1 ? "#ffffffb3" : "transparent", borderRadius: 22 }} />
        ))}

        {/* header strip per band — di atas node, tidak menabrak */}
        {BANDS.map((band) => (
          <div key={`h-${band.id}`} className="absolute" style={{ top: band.top + 7, left: SIDE_GUTTER - 12, zIndex: 4 }}>
            <span className="text-lg font-bold leading-none text-[#22304a]">{LAPIS_KATA[band.id]}</span> <span className="ml-1 text-sm text-[#22304a]/80">{band.name}</span>
          </div>
        ))}

        {intiBawah > 0 && (
          <div className="absolute" style={{ top: intiAtas + 7, right: 20, zIndex: 2 }}>
            <span className="rounded-full bg-[#ffc22e] px-3 py-1 text-sm font-semibold text-[#22304a]">{intiManusia.label}</span>
          </div>
        )}

        {/* SVG edges (px presisi, di antara band-bg dan node) */}
        <svg className="absolute inset-0 pointer-events-none" width={CANVAS_W} height={CANVAS_H} viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`} style={{ zIndex: 3 }}>
          {activeId && activeConns.map(cid => {
            const a = POS[activeId], b = POS[cid];
            if (!a || !b) return null;
            return <path key={`act-${cid}`} d={edgePath(a, b)} fill="none" stroke="#e0a100" strokeWidth={3.5} strokeOpacity={0.95} strokeLinecap="round" />;
          })}
          {intiBawah > 0 && (
            <path d={`M ${CANVAS_W - 14} ${intiAtas + 10} H ${CANVAS_W - 6} V ${intiBawah - 10} H ${CANVAS_W - 14}`} fill="none" stroke="hsl(var(--torch-gold))" strokeWidth={2} strokeLinecap="round" />
          )}
          {CAUSAL_EDGES.map((e, i) => {
            const a = POS[e.a], b = POS[e.b];
            if (!a || !b) return null;
            const faded = activeId && activeId !== e.a && activeId !== e.b;
            return <path key={`cau-${i}`} d={edgePath(a, b)} fill="none" stroke="#7C3AED" strokeWidth={3} strokeOpacity={faded ? 0.18 : 0.8} strokeLinecap="round" />;
          })}
        </svg>

        {/* nodes (kartu grid) */}
        {NODES.map(node => {
          const p = POS[node.id];
          if (!p) return null;
          const isActive = activeId === node.id;
          const isConn = (activeId ? activeConns.includes(node.id) : false) || (adaSorot && sorotIds.has(node.id) && node.id !== activeId);
          const sectorDot = node.sectorStatus === "growing" ? "#22C55E" : node.sectorStatus === "vulnerable" ? "#EF4444" : null;
          return (
            <button
              key={node.id}
              id={`node-${node.id}`}
              onClick={() => onSelect(node)}
              title={node.name}
              aria-pressed={isActive}
              className="absolute bg-white -translate-x-1/2 -translate-y-1/2 flex items-start gap-1.5 rounded-2xl border transition-all text-left scroll-mt-24 hover:bg-[#fff3cf]"
              style={{
                left: p.x, top: p.y, width: CARD_W, minHeight: 62,
                padding: "9px 12px", borderWidth: 2, borderColor: "#22304a",
                backgroundColor: isActive ? "#22304a" : isConn ? "#ffc22e" : undefined,
                color: isActive ? "#ffffff" : "#22304a",
                opacity: dimmed(node.id) ? 0.4 : 1,
                zIndex: isActive ? 20 : 10,
              }}
            >
              {sectorDot && <span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-[#22304a]" style={{ backgroundColor: sectorDot }} />}
              <span className="flex-1"><span className="block text-[15px] font-bold leading-[1.15]">{SKILL_KATA[node.id]?.[0] ?? node.name}</span>{SKILL_KATA[node.id] && <span className="mt-0.5 block text-[12px] leading-[1.15] opacity-85">{node.name}</span>}</span>
              <TandaJejak status={jejak[node.id]?.status} />
              {node.isProvenCausal && <span className="text-violet-500 text-[11px] font-bold shrink-0 mt-0.5">★</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Jembatan Istilah (sama seperti sebelumnya, dari skillMapContent)
// ─────────────────────────────────────────────────────────────
function JembatanIstilah({ onNavigate }: { onNavigate: (nodeIds: string[]) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [activeChip, setActiveChip] = useState<string | null>(null);
  const visibleItems = expanded ? ISTILAH_BRIDGE : ISTILAH_BRIDGE.slice(0, 5);

  function handleChip(item: typeof ISTILAH_BRIDGE[0]) {
    setActiveChip(item.popular === activeChip ? null : item.popular);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pt-5 md:px-8">
      <div className="bg-secondary/40 border border-border rounded-2xl p-5">
        <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase mb-1">Jembatan Istilah</p>
        <p className="text-sm text-foreground/80 mb-4">Sering dengar kata-kata ini di sekolah atau media? Temukan di mana letaknya di peta.</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {visibleItems.map((item) => (
            <button
              key={item.popular}
              onClick={() => handleChip(item)}
              className={cn(
                "text-sm px-3 py-1.5 rounded-full border transition-all",
                activeChip === item.popular
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border text-foreground/80 hover:border-primary/50"
              )}
            >
              {item.popular}
            </button>
          ))}
          {ISTILAH_BRIDGE.length > 5 && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="text-sm px-3 py-1.5 rounded-full border border-dashed border-border text-muted-foreground hover:border-primary/50 transition-all"
            >
              {expanded ? "Lebih sedikit ↑" : `+ ${ISTILAH_BRIDGE.length - 5} lainnya`}
            </button>
          )}
        </div>
        {activeChip && (() => {
          const item = ISTILAH_BRIDGE.find((i) => i.popular === activeChip);
          if (!item) return null;
          const navigableIds = item.nodes.map((n) => n.id).filter((id): id is string => !!id);
          return (
            <div className="rounded-xl border border-border bg-background/60 p-4 mt-2">
              <p className="text-xs text-muted-foreground mb-2">{item.popular} <span className="opacity-60">· {item.layer}</span></p>
              <div className="flex flex-wrap gap-2 mb-2">
                {item.nodes.map((n) => (
                  <span key={n.label} className="text-xs px-2.5 py-1 rounded-full bg-secondary text-foreground/80">
                    {n.label}{n.note ? ` ${n.note}` : ""}
                  </span>
                ))}
              </div>
              {item.note && <p className="text-xs text-muted-foreground leading-relaxed mb-2">{item.note}</p>}
              {navigableIds.length > 0 && (
                <button onClick={() => onNavigate(navigableIds)} className="text-xs font-medium text-primary underline underline-offset-2">
                  Sorot di peta →
                </button>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

const FILTERS: { id: "all" | "growing" | "safe" | "layer0"; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "safe", label: "Paparan AI rendah" },
  { id: "growing", label: "Sektor tumbuh" },
  { id: "layer0", label: "Fondasi (Lapis 0)" },
];

// ─────────────────────────────────────────────────────────────
// SkillMapView — inti yang bisa dipakai standalone (/skill-map) & embed (Insight Babak 3)
// ─────────────────────────────────────────────────────────────
export function SkillMapView(props: { embedded?: boolean; sorotLuar?: { ids: string[]; n: number } }) {
  const ada = useContext(JejakKonteks);
  return ada ? <SkillMapViewIsi {...props} /> : <JejakProvider><SkillMapViewIsi {...props} /></JejakProvider>;
}

function SkillMapViewIsi({ embedded = false, sorotLuar }: { embedded?: boolean; sorotLuar?: { ids: string[]; n: number } }) {
  const [view, setView] = useState<"peta" | "daftar">(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "daftar" : "peta"
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  // Seleksi (activeId: garis + sorotan node) DIPISAH dari panel bacaan.
  // Di mode sheet (HP/tablet/embed), sheetOpen mengatur apakah kartu bacaan
  // terbuka. Menutup sheet TIDAK menghapus seleksi — garis tetap di peta yang
  // kini tak terhalang. Ini menyelesaikan dua masalah sekaligus: sheet tak lagi
  // memenjara peta (bisa ditutup untuk melihat garis), dan garis tidak lenyap
  // saat bacaan ditutup. Pola dari graph explorer (Obsidian) & peta mobile (Google Maps).
  const [sheetOpen, setSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "growing" | "safe" | "layer0">("all");
  const [expandedLayers, setExpandedLayers] = useState<Set<number>>(new Set([0, 1, 2, 3]));
  const [jembatanHighlightIds, setJembatanHighlightIds] = useState<Set<string>>(new Set());
  const { jejak } = useJejak();

  const activeNode = useMemo(() => NODES.find(n => n.id === activeId) || null, [activeId]);
  const connectedIds = useMemo(() => (activeId ? (CONNECTION_MAP[activeId] || new Set<string>()) : new Set<string>()), [activeId]);

  // Panel samping hanya di halaman penuh + layar lebar; selain itu bottom sheet.
  const isXl = useIsXl();
  const sidePanel = isXl && !embedded;

  // Escape dua-tahap di mode sheet: (1) tutup sheet dulu — seleksi & garis
  // tetap; (2) tekan lagi menghapus seleksi. Di mode panel (desktop), Escape
  // langsung menghapus seleksi seperti semula (panel tak pernah menutupi peta).
  useEffect(() => {
    if (!activeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (!sidePanel && sheetOpen) setSheetOpen(false);
      else setActiveId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, sheetOpen, sidePanel]);

  // Saat sheet terbuka di mode HP/tablet, geser node aktif ke bagian atas
  // (di atas sheet) supaya node + garis atasnya tetap terlihat saat membaca.
  useEffect(() => {
    if (sidePanel || !sheetOpen || !activeId) return;
    const raf = requestAnimationFrame(() => {
      document
        .getElementById(`node-${activeId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start", inline: "center" });
    });
    return () => cancelAnimationFrame(raf);
  }, [activeId, sheetOpen, sidePanel]);

  // Tautan dari halaman lain (#11, #13): /skill-map#simpul membuka simpul itu; ?sorot=a,b menyorot beberapa simpul.
  useEffect(() => {
    if (embedded || typeof window === "undefined") return;
    const ada = (id: string) => NODES.some((n) => n.id === id);
    const sorot = (new URLSearchParams(window.location.search).get("sorot") ?? "").split(",").map((x) => x.trim()).filter(ada);
    let hash = "";
    try {
      hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    } catch {
      hash = ""; // tautan terpotong (mis. #%E0) diabaikan, halaman tetap tampil
    }
    if (sorot.length) {
      setJembatanHighlightIds(new Set(sorot));
      setExpandedLayers(new Set([0, 1, 2, 3]));
    }
    const tuju = ada(hash) ? hash : sorot[0];
    if (ada(hash)) {
      setActiveId(hash);
      if (!sorot.length) setSheetOpen(true);
    }
    if (tuju) {
      // ScrollToTop melewati alamat bertanda ?sorot atau #; jeda kecil menunggu isi peta tergambar.
      const t = window.setTimeout(() => document.getElementById(`node-${tuju}`)?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" }), 150);
      return () => window.clearTimeout(t);
    }
  }, [embedded]);

  // Sorotan dari luar (Petaku): menyalakan himpunan simpul tanpa simpul aktif.
  useEffect(() => {
    if (!sorotLuar) return;
    setActiveId(null);
    setJembatanHighlightIds(new Set(sorotLuar.ids));
    if (sorotLuar.ids.length) {
      setExpandedLayers(new Set([0, 1, 2, 3]));
      requestAnimationFrame(() => document.getElementById(`node-${sorotLuar.ids[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" }));
    }
  }, [sorotLuar]);

  // Escape juga menghapus sorotan banyak simpul bila tidak ada simpul aktif.
  useEffect(() => {
    if (activeId || jembatanHighlightIds.size === 0) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setJembatanHighlightIds(new Set()); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, jembatanHighlightIds]);

  // Ganti antara mode panel/sheet (mis. putar layar): rapikan state sheet.
  useEffect(() => {
    if (sidePanel) setSheetOpen(false);
  }, [sidePanel]);

  const filteredNodes = useMemo(() => {
    return NODES.filter(node => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q || node.name.toLowerCase().includes(q) || (SKILL_KATA[node.id]?.[0].toLowerCase().includes(q) ?? false) || node.techName.toLowerCase().includes(q);
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "growing" && node.sectorStatus === "growing") ||
        (activeFilter === "safe" && node.aiRisk === "safe") ||
        (activeFilter === "layer0" && node.layer === 0);
      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, activeFilter]);
  const filteredIds = useMemo(() => new Set(filteredNodes.map(n => n.id)), [filteredNodes]);
  const isFiltering = searchQuery.trim().length > 0 || activeFilter !== "all";

  function handleSelect(node: NodeType) {
    setJembatanHighlightIds(new Set());
    if (activeId === node.id) {
      // Tap node yang sedang aktif: kalau sedang baca, tutup sheet dulu
      // (kembali ke tampilan garis); kalau sudah di tampilan garis, hapus seleksi.
      if (sheetOpen) setSheetOpen(false);
      else setActiveId(null);
    } else {
      // Node baru = TAHAP 1: nyalakan garis + sorot keterkaitan, peta tetap
      // dominan. Sheet TIDAK dibuka otomatis — membaca detail adalah langkah
      // kedua yang disengaja (progressive disclosure, pola Obsidian/Google Maps).
      // Di mode panel (desktop) sheetOpen diabaikan; panel samping menampilkan
      // detail berdampingan dengan peta, jadi hutan + pohon terlihat sekaligus.
      setActiveId(node.id);
      setSheetOpen(false);
    }
  }
  function handleNavigate(node: NodeType) {
    setActiveId(node.id);
    setSheetOpen(true);
    const el = document.getElementById(`node-${node.id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start", inline: "center" });
  }
  function handleJembatanNavigate(ids: string[]) {
    setJembatanHighlightIds(new Set(ids));
    setActiveFilter("all");
    setSearchQuery("");
    setActiveId(ids.length === 1 ? ids[0] : null);
    requestAnimationFrame(() => document.getElementById(`node-${ids[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" }));
    if (view === "daftar") setExpandedLayers(new Set([0, 1, 2, 3]));
  }
  function toggleLayer(id: number) {
    setExpandedLayers(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  }

  const hasActive = !!activeId;

  return (
    <div>
      {!embedded && (
        <div className="mb-4">
          <JembatanIstilah onNavigate={handleJembatanNavigate} />
        </div>
      )}
      <div className={cn("mx-auto px-4 md:px-8", sidePanel ? "max-w-[1312px]" : "max-w-4xl")}>
        <div className={sidePanel ? "grid grid-cols-[minmax(0,1fr)_360px] gap-6 items-start" : undefined}>
          <div className="min-w-0">
            {/* Toolbar */}
            <div>
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="inline-flex rounded-full border border-border p-0.5 bg-background">
            <button
              onClick={() => setView("peta")}
              className={cn("flex items-center gap-1.5 text-sm px-3 py-1 rounded-full transition-all", view === "peta" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
            >
              <Network className="w-3.5 h-3.5" /> Peta
            </button>
            <button
              onClick={() => setView("daftar")}
              className={cn("flex items-center gap-1.5 text-sm px-3 py-1 rounded-full transition-all", view === "daftar" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
            >
              <List className="w-3.5 h-3.5" /> Daftar
            </button>
          </div>
          <div className="relative flex-1 min-w-[160px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari skill..."
              className="w-full pl-9 pr-3 py-1.5 rounded-full border border-border bg-background text-sm outline-none focus:border-primary/60"
            />
          </div>
          <Link
            to="/glossary?tab=dapurpeta"
            className="text-xs px-3 py-1.5 rounded-full border border-dashed border-border text-muted-foreground hover:border-primary/50 hover:text-foreground transition-all whitespace-nowrap"
          >
            Lihat sumber peta ini →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={cn("text-xs px-3 py-1 rounded-full border transition-all", activeFilter === f.id ? "bg-foreground text-background border-foreground" : "bg-background border-border text-muted-foreground hover:border-primary/50")}
            >
              {f.label}
            </button>
          ))}
        </div>
            </div>

            {/* Body */}
            <div className="mt-4">
        {view === "peta" ? (
          <>
            <PetaView activeId={activeId} filteredIds={filteredIds} isFiltering={isFiltering} onSelect={handleSelect} sorotIds={jembatanHighlightIds} jejak={jejak} />
            <p className="text-xs text-foreground/75 mt-2 leading-relaxed">{intiManusia.catatan}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Ketuk skill untuk melihat keterkaitannya. Garis <span className="text-violet-600 font-semibold">ungu tebal</span> = hubungan sebab-akibat yang sudah terbukti lewat eksperimen.
            </p>
          </>
        ) : (
          <div className="space-y-3">
            {LAYERS.map(layer => {
              const layerNodes = filteredNodes.filter(n => n.layer === layer.id);
              if (isFiltering && layerNodes.length === 0) return null;
              const open = expandedLayers.has(layer.id);
              return (
                <div key={layer.id}>
                <div className="rounded-2xl border" style={{ borderColor: layer.colors.border }}>
                  <button onClick={() => toggleLayer(layer.id)} className="w-full flex items-start justify-between gap-3 px-5 py-3 text-left" style={{ backgroundColor: layer.colors.bg }}>
                    <div>
                      <p className="font-bold text-sm" style={{ color: layer.colors.text }}>{LAPIS_KATA[layer.id]} ({layer.name})</p>
                      <p className="text-xs mt-0.5 leading-relaxed" style={{ color: layer.colors.text, opacity: 0.85 }}>{layer.subtitle}</p>
                    </div>
                    <ChevronDown className={`w-4 h-4 shrink-0 mt-0.5 transition-transform ${open ? "rotate-180" : ""}`} style={{ color: layer.colors.text }} />
                  </button>
                  {open && (
                    <div className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        {layerNodes.map(node => (
                          <NodePill
                            key={node.id}
                            node={node as NodeType}
                            isActive={activeId === node.id}
                            isConnected={connectedIds.has(node.id)}
                            isJembatanHighlighted={jembatanHighlightIds.has(node.id)}
                            jejak={jejak[node.id]?.status}
                            dimmed={hasActive && activeId !== node.id && !connectedIds.has(node.id)}
                            onClick={() => handleSelect(node as NodeType)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {layer.id === 1 && (
                  <p className="mt-3 rounded-xl border-l-4 border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]/10 px-4 py-2 text-xs leading-relaxed text-foreground/80">
                    <span className="font-semibold">{intiManusia.label}.</span> {intiManusia.catatan}
                  </p>
                )}
                </div>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 mt-5">
          {(Object.entries(AI_RISK) as [string, typeof AI_RISK[keyof typeof AI_RISK]][]).map(([key, val]) => (
            <div key={key} className="flex items-start gap-2">
              <span className="w-2.5 h-2.5 rounded-full mt-1 shrink-0" style={{ backgroundColor: val.dot }} />
              <p className="text-xs text-muted-foreground leading-relaxed"><span className="font-semibold text-foreground/80">{val.label}</span> — {val.sublabel}</p>
            </div>
          ))}
        </div>

        {/* Deklarasi V5 (provisional) — kejujuran soal batas peta ini */}
        <p className="text-xs text-muted-foreground/80 leading-relaxed mt-4 italic">{skillMapDeklarasi.text}</p>
        {skillMapDeklarasi.addendum && <p className="text-xs text-muted-foreground/80 leading-relaxed mt-2 italic">{skillMapDeklarasi.addendum}</p>}
            </div>
          </div>

          {/* Panel pendamping (layar lebar): detail berdampingan dengan peta */}
          {sidePanel && (
            <aside className="sticky top-6">
              {activeNode ? (
                <div key={activeNode.id} className="max-h-[calc(100vh-3rem)] overflow-y-auto overscroll-contain rounded-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
                  <NodeDetail node={activeNode} onClose={() => setActiveId(null)} onNavigate={handleNavigate} />
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-secondary/30 px-5 py-10 text-center">
                  <p className="text-sm text-muted-foreground leading-relaxed">Ketuk salah satu skill di peta untuk membaca penjelasannya di sini.</p>
                </div>
              )}
            </aside>
          )}
        </div>
      </div>

      {/* Bottom sheet (mobile/tablet/embed): kartu bacaan muncul dari bawah,
          peta tetap terlihat di atasnya. Menutup sheet mempertahankan seleksi —
          garis tetap di peta. Tinggi nyaman-baca; konten panjang di-scroll di
          dalam. Tombol tutup memakai X bawaan NodeDetail (di pojok judul). */}
      {!sidePanel && activeNode && sheetOpen && (
        <div className="fixed inset-x-0 bottom-0 z-50" role="dialog" aria-label={activeNode.name}>
          <div
            className="mx-auto max-w-2xl rounded-t-2xl border border-b-0 bg-card overflow-hidden shadow-[0_-8px_30px_rgba(0,0,0,0.18)] motion-safe:animate-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-300"
            style={{ borderColor: LAYERS[activeNode.layer].colors.border, paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <div key={activeNode.id} className="max-h-[75vh] overflow-y-auto overscroll-contain">
              <div className="sticky top-0 z-10 flex justify-center pt-2 pb-1" style={{ backgroundColor: LAYERS[activeNode.layer].colors.bg }} aria-hidden>
                <span className="h-1 w-10 rounded-full bg-foreground/20" />
              </div>
              <NodeDetail node={activeNode} onClose={() => setSheetOpen(false)} onNavigate={handleNavigate} chrome={false} />
              {/* Ruang di bawah supaya isi terakhir tidak tertutup lencana hosting di pojok kanan bawah. */}
              <div className="h-12" aria-hidden />
            </div>
          </div>
        </div>
      )}

      {/* Bar Tahap 1 (mode sheet): node terpilih, garis menyala di peta yang
          tetap dominan. Ini status default setelah tap — bukan hanya setelah
          menutup sheet. Membaca detail adalah aksi kedua yang disengaja lewat
          tombol "Baca penjelasan", supaya user melihat keterkaitannya dulu
          (hutan) sebelum tenggelam ke detail satu node (pohon). */}
      {!sidePanel && activeNode && !sheetOpen && (
        <div className="fixed inset-x-0 bottom-16 z-40 flex justify-center px-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-200">
          <div
            className="flex items-center gap-2 rounded-3xl border-2 bg-card/95 backdrop-blur pl-3.5 pr-1.5 py-1.5 shadow-lg max-w-[calc(100vw-2rem)]"
            style={{ borderColor: LAYERS[activeNode.layer].colors.border }}
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: LAYERS[activeNode.layer].colors.dot }} />
              <span className="flex flex-col min-w-0 leading-tight">
                <span className="font-bold text-base leading-tight text-foreground">{SKILL_KATA[activeNode.id]?.[0] ?? activeNode.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {connectedIds.size > 0 ? `${connectedIds.size} keterkaitan di peta` : "Tidak ada keterkaitan tercatat"}
                </span>
              </span>
            </span>
            <button
              onClick={() => setSheetOpen(true)}
              className="shrink-0 inline-flex items-center gap-1 text-sm font-medium rounded-full px-3 py-1.5"
              style={{ backgroundColor: LAYERS[activeNode.layer].colors.bg, color: LAYERS[activeNode.layer].colors.text }}
            >
              Baca penjelasan <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setActiveId(null)}
              aria-label="Hapus sorotan dari peta"
              title="Hapus sorotan"
              className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-foreground/50 hover:text-foreground hover:bg-foreground/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* CTA ke peta penuh (hanya saat embedded) */}
      {embedded && (
        <div className="max-w-4xl mx-auto px-4 md:px-8 mt-5">
          <Link to="/skill-map" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-2">
            <Maximize2 className="w-4 h-4" /> Telusuri peta ini lebih dalam
          </Link>
        </div>
      )}
    </div>
  );
}

// Payung peta (#19, #26, #27): kuat dan amanah, dari ayat yang sudah tayang di Rencana Aksi.
function PayungPeta() {
  return (
    <section className="mt-6 rounded-2xl border border-[hsl(var(--torch-gold))]/40 bg-[hsl(var(--torch-gold))]/5 px-5 py-4">
      <p className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">{payungPeta.kicker}</p>
      <p dir="rtl" lang="ar" className="font-['Amiri',serif] text-xl leading-loose text-foreground mt-2 text-right">{payungPeta.ayatArab}</p>
      <p className="text-sm italic text-foreground/85 mt-1">{payungPeta.ayatTerjemah} <span className="not-italic text-muted-foreground">({payungPeta.ayatRujukan})</span></p>
      <p className="text-sm leading-relaxed text-foreground/80 mt-3">{payungPeta.isi}</p>
      <p className="text-xs text-muted-foreground mt-2">{payungPeta.catatan}</p>
    </section>
  );
}

// Hadis ḥilm dan anāh (#29), tampil di jawaban FAQ soal sifat bawaan. Tinjau akhir Raihan.
function HadisHilm() {
  return (
    <div className="mt-3 rounded-xl border-l-4 border-[hsl(var(--torch-gold))] bg-secondary/40 px-4 py-3">
      <p className="text-sm text-foreground/80">{hadisHilm.pengantar}</p>
      <p dir="rtl" lang="ar" className="font-['Amiri',serif] text-lg leading-loose text-foreground mt-1 text-right">{hadisHilm.arab}</p>
      <p className="text-sm italic text-foreground/85">{hadisHilm.terjemah} <span className="not-italic text-muted-foreground">({hadisHilm.rujukan})</span></p>
      <p className="text-sm text-foreground/80 mt-2">{hadisHilm.penutup}</p>
    </div>
  );
}

// Petaku (#77, #107, #36): peta yang menyala dari isian Kenali Kompetensimu dan Jalan Bakti.
function JejakmuBlok({ onSorot }: { onSorot: (s: { ids: string[]; n: number } | undefined) => void }) {
  const { jejak, atur, ulang } = useJejak();
  const r = ringkasJejak(jejak);
  const lama = mencobaLama(jejak)[0];
  const T = jejakContent;
  const nama = (id: string) => NODES.find((n) => n.id === id)?.name ?? id;
  const Daftar = ({ label, ids }: { label: string; ids: string[] }) =>
    ids.length ? (
      <p className="text-sm leading-relaxed text-foreground/80">
        <span className="font-semibold text-foreground/85">{label}: </span>
        {ids.map((id, i) => (
          <span key={id}>
            {i > 0 && ", "}
            <a href={`#node-${id}`} onClick={(e) => { e.preventDefault(); onSorot({ ids: [id], n: Date.now() }); }} className="text-primary underline underline-offset-2">{nama(id)}</a>
          </span>
        ))}
      </p>
    ) : null;
  return (
    <div className="mt-4 border-t border-border pt-3">
      <p className="text-sm font-semibold text-foreground/85">{T.judul}</p>
      {lama && (
        <div className="mt-2 rounded-xl bg-teal-50 border border-teal-200 px-3 py-2">
          <p className="text-sm text-teal-900">{T.sapa(nama(lama))}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => atur(lama, "sudah")} className="min-h-11 text-sm font-semibold rounded-full px-4 py-2 bg-teal-700 text-white">{T.tombolSudah}</button>
            <button type="button" onClick={() => ulang(lama)} className="min-h-11 text-sm font-semibold rounded-full px-4 py-2 border border-teal-700/40">{T.tombolUlang}</button>
          </div>
        </div>
      )}
      {r.mencoba.length + r.sudah.length === 0 ? (
        <p className="text-xs text-muted-foreground mt-1">{T.kosong}</p>
      ) : (
        <div className="mt-1 space-y-1">
          <Daftar label={T.mencoba} ids={r.mencoba} />
          <Daftar label={T.sudahDicoba} ids={r.sudah} />
          <p className="text-xs text-muted-foreground">{T.catatan}</p>
        </div>
      )}
    </div>
  );
}

function PetakuPanel({ onSorot }: { onSorot: (s: { ids: string[]; n: number } | undefined) => void }) {
  const { user, loading } = useAuth();
  const [p, setP] = useState<Petaku | null>(null);
  const [gagal, setGagal] = useState(false);
  useEffect(() => {
    if (loading) return;
    let batal = false;
    muatPerjalanan(user?.id ?? null)
      .then((m) => { if (!batal) setP(susunPetaku(m.b, m.j)); })
      .catch(() => { if (!batal) setGagal(true); });
    return () => { batal = true; };
  }, [user, loading]);
  if (gagal) {
    return <p className="mt-4 text-sm text-muted-foreground">{petakuContent.gagal}</p>;
  }
  if (!p) return null;
  const nama = (id: string) => NODES.find((n) => n.id === id)?.name ?? id;
  const T = petakuContent;
  const semua = [...new Set([...p.sering, ...p.latih, ...p.medan])];
  const Baris = ({ label, ids }: { label: string; ids: string[] }) =>
    ids.length ? (
      <p className="text-sm leading-relaxed text-foreground/80">
        <span className="font-semibold text-foreground/85">{label}: </span>
        {ids.map(nama).join(", ")}
      </p>
    ) : null;
  return (
    <section aria-labelledby="judul-petaku" className="mt-4 rounded-2xl border border-border bg-card px-5 py-4">
      <h2 id="judul-petaku" className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">{T.judul}</h2>
      {!p.adaIsi ? (
        <>
          <p className="text-sm text-foreground/80 mt-2">{T.kosong}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-medium">
            <Link to="/kenali-dirimu/skill" className="text-primary underline underline-offset-2">{T.kosongTombol1}</Link>
            <Link to="/jalan-bakti" className="text-primary underline underline-offset-2">{T.kosongTombol2}</Link>
          </div>
          <JejakmuBlok onSorot={onSorot} />
        </>
      ) : (
        <>
          <p className="text-sm text-foreground/75 mt-1">{T.pengantar}</p>
          <div className="mt-3 space-y-1.5">
            <Baris label={T.sering} ids={p.sering} />
            <Baris label={T.latih} ids={p.latih} />
            <Baris label={T.medan} ids={p.medan} />
          </div>
          {p.pintu.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-semibold text-foreground/85">{T.pintu}</p>
              <p className="text-xs text-muted-foreground">{T.pintuHint}</p>
              <ul className="mt-2 space-y-1.5">
                {p.pintu.map((id) => {
                  const n = NODES.find((x) => x.id === id);
                  return (
                    <li key={id} className="text-sm text-foreground/80">
                      <a href={`#node-${id}`} onClick={(e) => { e.preventDefault(); onSorot({ ids: [id], n: Date.now() }); }} className="font-medium text-primary underline underline-offset-2">{n?.name}</a>
                      {n?.cobaMingguIni ? <span className="block text-xs text-muted-foreground mt-0.5">{n.cobaMingguIni}</span> : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={() => onSorot({ ids: semua, n: Date.now() })}
            className="mt-3 text-sm font-semibold rounded-full px-4 py-1.5 bg-primary text-primary-foreground"
          >
            {T.sorot}
          </button>
          <p className="text-xs text-muted-foreground mt-2">{T.catatan}</p>
          <JejakmuBlok onSorot={onSorot} />
        </>
      )}
    </section>
  );
}

// Pertanyaan yang mungkin muncul (#114), khusus halaman peta.
function FaqSkillMap() {
  return (
    <section>
      <h2 className="font-heading font-semibold text-xl text-foreground tracking-tight mb-4">{faqSkillMap.judul}</h2>
      <div className="divide-y divide-border rounded-2xl border border-border">
        {faqSkillMap.butir.map((b) => (
          <details key={b.q} className="group px-5 py-3">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-start justify-between gap-3 text-sm font-medium text-foreground">
              <span>{b.q}</span>
              <ChevronDown className="w-4 h-4 shrink-0 mt-0.5 transition-transform group-open:rotate-180 text-muted-foreground" aria-hidden />
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">{b.a}</p>
            {b.hadis && <HadisHilm />}
            {b.tautan && (
              <Link to={b.tautan.href} className="mt-2 inline-block text-sm font-medium text-primary underline underline-offset-2">{b.tautan.label}</Link>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// Halaman penuh /skill-map
// ─────────────────────────────────────────────────────────────
export default function SkillMap() {
  const { hash } = useLocation();
  const [sorot, setSorot] = useState<{ ids: string[]; n: number } | undefined>(undefined);
  return (
    <JejakProvider>
    <div className="min-h-screen bg-background pb-16">
      <header className="border-b border-border">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
          <Link to={hash === "#bekalku" ? "/jalan-bakti" : "/insight"} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </Link>
          <Logo />
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 md:px-8 pt-8 pb-2">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Peta Bekal</h1>
        <SkillHidup onBuka={(id) => { setSorot({ ids: [id], n: Date.now() }); const e = document.getElementById("peta"); e?.scrollIntoView({ behavior: "smooth", block: "start" }); e?.focus({ preventScroll: true }); }} />
        <div className="mt-10" />
        <PayungPeta />
        <details open={hash === "#bekalku" || undefined} className="mt-6 rounded-2xl border border-border bg-white px-5 py-2">
          <summary className="min-h-11 cursor-pointer py-2 text-lg font-semibold">{TEKS_SKILL_HIDUP.sendiri}</summary>
          <PetakuPanel onSorot={setSorot} />
          {PETA_BEKAL_AI_TERBUKA && <RancangBekal onSorot={setSorot} />}
        </details>
        <h2 className="mt-12 text-2xl font-bold">{TEKS_SKILL_HIDUP.lengkap}</h2>
      </div>

      <div id="peta" tabIndex={-1} className="scroll-mt-4 outline-none">
        <SkillMapView sorotLuar={sorot} />
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 mt-12 space-y-12">
        <section aria-labelledby="judul-setelah-peta">
          <h2 id="judul-setelah-peta" className="sr-only">Setelah membaca peta</h2>
          <details className="rounded-2xl border border-border bg-white px-5 py-2"><summary className="min-h-11 cursor-pointer py-2 text-lg font-semibold">{TEKS_SKILL_HIDUP.tumbuhkan}</summary><SetelahPeta tanpaJembatan /></details>
        </section>
        <FaqSkillMap />
        <Ujung di="skill" className="my-10" />
        <Link to="/kenali-dirimu/skill" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-2">
          Kenali kompetensimu sendiri <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
    </JejakProvider>
  );
}
