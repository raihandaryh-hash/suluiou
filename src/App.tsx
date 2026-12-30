import { Toaster } from "@/components/ui/toaster";
import { PulangKeKampung } from "@/components/pendamping/PulangKeKampung";
import { KepalaJalan } from "@/jalan/KepalaJalan";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Component, lazy, Suspense, useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { keselamatanContent } from "@/data/keselamatanContent";
import ScrollToTop from "@/components/ScrollToTop";
import { AssessmentProvider } from "@/context/AssessmentContext";
import { captureClassCodeFromUrl } from "@/lib/pendingClassCode";
import Index from "./pages/Index";
import BilaTidakBaikBaikSaja from "./pages/BilaTidakBaikBaikSaja";
import AppLayout from "./components/AppLayout";
// /join route is legacy and now redirects to /profile — JoinClass page is no longer rendered.
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import RequireAuth from "@/components/RequireAuth";
import SpineBLayout from "@/components/SpineBLayout";
import NotFound from "./pages/NotFound";
import Footer from "./components/Footer";
import {HASIL_PUBLIK_TERBUKA, SPINE_B_AWAL} from "@/data/flags";
import { asesmenTerbuka } from "@/lib/aksesAsesmen";
import { useAuth } from "@/hooks/useAuth";

// Pengaman: bila berkas halaman gagal diunduh (mis. tab lama setelah Publish versi baru),
// muat ulang halaman sekali. Penanda di sessionStorage mencegah muat ulang berulang.
const KUNCI_MUAT_ULANG = "sulu-muat-ulang-halaman";
const lazyAman = <T extends React.ComponentType<unknown>>(muat: () => Promise<{ default: T }>) =>
  lazy(async () => {
    try {
      const m = await muat();
      try { sessionStorage.removeItem(KUNCI_MUAT_ULANG); } catch { /* abaikan */ }
      return m;
    } catch (err) {
      let sudah = false;
      try { sudah = sessionStorage.getItem(KUNCI_MUAT_ULANG) === "1"; } catch { /* abaikan */ }
      if (!sudah) {
        try { sessionStorage.setItem(KUNCI_MUAT_ULANG, "1"); } catch { /* abaikan */ }
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });

// Pecah per halaman (24 Nov 2026): halaman awal, krisis, dan 404 tetap dimuat langsung;
// halaman lain diunduh saat pertama dibuka, supaya unduhan awal lebih kecil.
const Assessment = lazyAman(() => import("./pages/Assessment"));
const Profile = lazyAman(() => import("./pages/Profile"));
const Consent = lazyAman(() => import("./pages/Consent"));
const Results = lazyAman(() => import("./pages/Results"));
const PublicResult = lazyAman(() => import("./pages/PublicResult"));
const Suar = lazyAman(() => import("./pages/Suar"));
const Insight = lazyAman(() => import("./pages/Insight"));
const SkillMap = lazyAman(() => import("./pages/SkillMap"));
const Glossary = lazyAman(() => import("./pages/Glossary"));
const Compass = lazyAman(() => import("./pages/Compass"));
const Programs = lazyAman(() => import("./pages/Programs"));
const KenaliDirimu = lazyAman(() => import("./pages/KenaliDirimu"));
const KenaliDirimuSkill = lazyAman(() => import("./pages/KenaliDirimuSkill"));
const JalanBakti = lazyAman(() => import("./pages/JalanBakti"));
const Sintesis = lazyAman(() => import("./pages/Sintesis"));
const RencanaAksi = lazyAman(() => import("./pages/RencanaAksi"));
const Ringkasan = lazyAman(() => import("./pages/Ringkasan"));
const ProposalDiri = lazyAman(() => import("./pages/ProposalDiri"));
const AdminLogin = lazyAman(() => import("./pages/AdminLogin"));
const AdminDashboard = lazyAman(() => import("./pages/AdminDashboard"));
const AdminResultView = lazyAman(() => import("./pages/AdminResultView"));
const AdminClasses = lazyAman(() => import("./pages/AdminClasses"));
const AdminClassSession = lazyAman(() => import("./pages/AdminClassSession"));
const AdminSuar = lazyAman(() => import("./pages/AdminSuar"));
const AdminInsight = lazyAman(() => import("./pages/AdminInsight"));
const AdminBridge = lazyAman(() => import("./pages/AdminBridge"));
const LembarDibaca = lazyAman(() => import("./pages/LembarDibaca"));
const Jawaban = lazyAman(() => import("./pages/Jawaban"));
const GuruBK = lazyAman(() => import("./pages/GuruBK"));
const Mukadimah = lazyAman(() => import("./pages/Mukadimah"));
const IzinOrangTua = lazyAman(() => import("./pages/IzinOrangTua"));
const Obor = lazyAman(() => import("./pages/Obor"));
const Kisah = lazyAman(() => import("./pages/Kisah"));
const Seratus = lazyAman(() => import("./pages/Seratus"));
const PetaCahaya = lazyAman(() => import("./pages/PetaCahaya"));
const Bangun = lazyAman(() => import("./pages/Bangun"));
const Panggil = lazyAman(() => import("./pages/Panggil"));
const Baca = lazyAman(() => import("./pages/Baca"));
const Jendela = lazyAman(() => import("./pages/Jendela"));
const Bengkel = lazyAman(() => import("./pages/Bengkel"));
const Orangku = lazyAman(() => import("./pages/Orangku"));
const Berkas = lazyAman(() => import("./pages/Berkas"));
const Teduh = lazyAman(() => import("./pages/Teduh"));
const Tangga = lazyAman(() => import("./pages/Tangga"));
const Tumbuh = lazyAman(() => import("./pages/Tumbuh"));
const Kakak = lazyAman(() => import("./pages/Kakak"));
const Tirai = lazyAman(() => import("./pages/Tirai"));
const OrangTua = lazyAman(() => import("./pages/OrangTua"));
const Login = lazyAman(() => import("./pages/Login"));

const MemuatHalaman = () => (
  <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
    <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
    {keselamatanContent.memuatHalaman}
  </div>
);

// Bila halaman tetap gagal diunduh sesudah muat ulang otomatis, tampilkan pesan dan tombol,
// bukan layar kosong. Hanya menangkap galat pengunduhan berkas halaman.
class PenjagaGagalMuat extends Component<{ children: ReactNode }, { gagal: boolean; galatLain: unknown }> {
  state = { gagal: false, galatLain: null as unknown };
  static getDerivedStateFromError(err: unknown) {
    const pesan = err instanceof Error ? err.message : String(err);
    if (/dynamically imported module|Importing a module script failed|Failed to fetch|ChunkLoadError|Loading chunk/i.test(pesan)) {
      return { gagal: true, galatLain: null };
    }
    return { gagal: false, galatLain: err };
  }
  render() {
    if (this.state.galatLain) throw this.state.galatLain;
    if (!this.state.gagal) return this.props.children;
    return (
      <div role="alert" className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-base font-medium">{keselamatanContent.gagalMuatJudul}</p>
        <p className="text-sm text-muted-foreground">{keselamatanContent.gagalMuatIsi}</p>
        <button
          type="button"
          className="mt-2 rounded-md border px-4 py-2 text-sm"
          onClick={() => {
            try { sessionStorage.removeItem(KUNCI_MUAT_ULANG); } catch { /* abaikan */ }
            window.location.reload();
          }}
        >
          {keselamatanContent.gagalMuatTombol}
        </button>
      </div>
    );
  }
}

// A7: guard tingkat rute untuk pintu asesmen. Flag mati = dialihkan ke awal Spine B.
// Tunggu pemeriksaan akun (termasuk admin) selesai sebelum memutus, supaya admin peninjau tidak terlempar.
const AsesmenGuard = ({ children }: { children: JSX.Element }) => {
  const { loading } = useAuth();
  if (loading) return null;
  return asesmenTerbuka() ? children : <Navigate to={SPINE_B_AWAL} replace />;
};

const queryClient = new QueryClient();

const App = () => {
  // Capture ?kode=ABCD from any landing URL before routes mount.
  useEffect(() => {
    captureClassCodeFromUrl();
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AssessmentProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <PulangKeKampung />
          <KepalaJalan />
          <PenjagaGagalMuat>
          <Suspense fallback={<MemuatHalaman />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/mukadimah" element={<Mukadimah />} />
            <Route path="/login" element={<Login />} />
            {/* Legacy /join route — kept as a redirect into the new Step 0 flow. */}
            <Route path="/join" element={<AsesmenGuard><Navigate to="/profile" replace /></AsesmenGuard>} />
            <Route path="/profile" element={<AsesmenGuard><Profile /></AsesmenGuard>} />
            <Route path="/consent" element={<AsesmenGuard><Consent /></AsesmenGuard>} />
            <Route path="/assessment" element={<AsesmenGuard><Assessment /></AsesmenGuard>} />
            <Route path="/results" element={<Results />} />
            <Route path="/hasil/:resultId" element={<PublicResult />} />
            <Route path="/suar" element={<Suar />} />
            {/* B10: halaman publik penjelasan cabang distress */}
            <Route path="/bila-tidak-baik-baik-saja" element={<BilaTidakBaikBaikSaja />} />
            {/* Tonggak PW: laman orang tua/wali tanpa akun */}
            <Route path="/izin-orang-tua/kelola/:kode" element={<IzinOrangTua />} />
            <Route path="/izin-orang-tua/:token" element={<IzinOrangTua />} />
            {/* Lingkar pendamping: siswa, orang tua, dan Guru BK. Penerima lembar tidak butuh akun. */}
            <Route path="/lembar" element={<LembarDibaca />} />
            <Route path="/jawaban" element={<Jawaban />} />
            <Route path="/guru-bk" element={<GuruBK />} />
            <Route path="/obor" element={<Obor />} />
            <Route path="/bangun" element={<Bangun />} />
            <Route path="/seratus" element={<Seratus />} />
            <Route path="/cahaya" element={<PetaCahaya />} />
            <Route path="/kisah" element={<Kisah />} />
            <Route path="/jendela" element={<Jendela />} />
            <Route path="/jendela/:id" element={<Jendela />} />
            <Route path="/bengkel" element={<Bengkel />} />
            <Route path="/orangku" element={<Orangku />} />
            <Route path="/baca" element={<Baca />} />
            <Route path="/baca/:w" element={<Berkas />} />
            <Route path="/tirai" element={<Tirai />} />
            <Route path="/tirai/:id" element={<Tirai />} />
            <Route path="/teduh" element={<Teduh />} />
            <Route path="/tangga" element={<Tangga />} />
            <Route path="/tumbuh" element={<Tumbuh />} />
            <Route path="/kakak" element={<Kakak />} />
            <Route path="/panggil" element={<Panggil />} />
            <Route path="/orang-tua" element={<OrangTua />} />
            <Route element={<AppLayout />}>
              <Route path="/insight" element={<Insight />} />
              <Route path="/skill-map" element={<SkillMap />} />
              <Route path="/glossary" element={<Glossary />} />
              <Route path="/data" element={<Navigate to="/glossary?tab=data" replace />} />
              <Route path="/compass" element={<Compass />} />
            </Route>
            <Route path="/programs" element={<Programs />} />
            <Route element={<SpineBLayout />}>
              <Route path="/kenali-dirimu" element={<KenaliDirimu />} />
              <Route path="/kenali-dirimu/skill" element={<KenaliDirimuSkill />} />
              <Route path="/jalan-bakti" element={<JalanBakti />} />
              <Route path="/sintesis" element={<Sintesis />} />
              <Route path="/rencana-aksi" element={<RencanaAksi />} />
              <Route path="/ringkasan" element={<Ringkasan />} />
              <Route path="/proposal-diri" element={<ProposalDiri />} />
            </Route>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/classes"
              element={
                <ProtectedRoute>
                  <AdminClasses />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/class/:classId/session"
              element={
                <ProtectedRoute>
                  <AdminClassSession />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/results/:id"
              element={
                <ProtectedRoute>
                  <AdminResultView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/suar"
              element={
                <ProtectedRoute>
                  <AdminSuar />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/insight"
              element={
                <ProtectedRoute>
                  <AdminInsight />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bridge"
              element={
                <ProtectedRoute>
                  <AdminBridge />
                </ProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </PenjagaGagalMuat>
          <Footer />
        </BrowserRouter>
      </AssessmentProvider>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
