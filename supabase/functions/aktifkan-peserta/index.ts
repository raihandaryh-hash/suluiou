// Tonggak 2a · aktifkan-peserta (manifest v0.6 B.3), diperluas menjadi satu pintu (KEPUTUSAN Raihan 25 Des 2026 18.14).
// Kode pribadi dari tim membuka akun siswa langsung, tanpa Google; siswa yang sudah punya akun Google tetap bisa
// menempelkan kodenya ke akun itu. Sesudah aktif: app_metadata dewasa=false terkunci, baris jalur cadangan (p_<id>)
// dipindah ke akun. Data perangkat diunggah klien sendiri lewat jalur biasa, karena boleh_simpan kini benar.
// Aksi:
//   masuk    → { kode }, tanpa akun → { token_hash, peserta } ; klien menukarnya dengan sesi lewat auth.verifyOtp.
//              Kode yang sama membuka akun yang sama di perangkat mana pun, sampai tim mengganti atau mencabutnya.
//   aktifkan → { kode } → { peserta: { nama_panggilan, class_id } }
//   status   → { } → { aktif: boolean } (untuk cek pemuatan C.7)
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, jawab, klienLayanan, penggunaPemanggil, hmac, normalkanKode, rahasiaVersi, lajuOk, ipDari } from "../_shared/pintu.ts";
import { akunDariKode, KODE_PRIBADI, metaAkunKode, surelAkunKode } from "../_shared/akunKode.ts";

type Layanan = ReturnType<typeof klienLayanan>;
type Peserta = { id: string; class_id: string; nama_panggilan: string; user_id_aktif: string | null; dicabut_pada: string | null; izin_asesmen_ai: boolean };

/** Cari peserta dari kode. Coba tiap versi rahasia yang terpasang (rotasi tanpa membatalkan kode lama, B.5). */
async function pesertaDariKode(layanan: Layanan, kode: string): Promise<Peserta | null> {
  for (let v = 1; v <= 9; v++) {
    const r = rahasiaVersi(v);
    if (!r) continue;
    const { data } = await layanan.from("sulu_peserta").select("id, class_id, nama_panggilan, user_id_aktif, dicabut_pada, izin_asesmen_ai")
      .eq("kode_hmac", await hmac(r, kode)).eq("kunci_versi", v).maybeSingle();
    if (data) return data.dicabut_pada || !data.izin_asesmen_ai ? null : data as Peserta;
  }
  return null;
}

/** Sesudah akun terikat: baris jalur cadangan pindah ke akun (B.4) dan siswa tercatat di kelasnya. */
async function sesudahTerikat(layanan: Layanan, peserta: Peserta, uid: string) {
  await layanan.from("assessment_progress").update({ user_id: uid, guest_identifier: null }).eq("guest_identifier", `p_${peserta.id}`);
  await layanan.from("assessment_results").update({ user_id: uid, guest_identifier: null }).eq("guest_identifier", `p_${peserta.id}`);
  await layanan.from("sulu_token_peserta").delete().eq("peserta_id", peserta.id);
  await layanan.from("class_enrollments").insert({ class_id: peserta.class_id, user_id: uid });
}

async function masuk(layanan: Layanan, kode: string): Promise<Response> {
  const peserta = await pesertaDariKode(layanan, kode);
  if (!peserta) return jawab(404, { galat: "kode_tidak_dikenal" });
  const email = surelAkunKode(peserta.id);

  if (peserta.user_id_aktif) {
    const { data } = await layanan.auth.admin.getUserById(peserta.user_id_aktif);
    // Kode yang sudah ditempelkan ke akun Google tidak membuka akun itu: pemiliknya tetap masuk lewat Google.
    if (!data?.user || !akunDariKode(data.user)) return jawab(409, { galat: "kode_di_akun_google" });
  } else {
    // Surel yang sudah terdaftar berarti percobaan lalu terputus di tengah; akunnya dipakai lagi, bukan digandakan.
    const { error } = await layanan.auth.admin.createUser({
      email, email_confirm: true, app_metadata: metaAkunKode(),
      user_metadata: { full_name: peserta.nama_panggilan, display_name: peserta.nama_panggilan },
    });
    if (error && (error as { code?: string }).code !== "email_exists") return jawab(500, { galat: "gagal_simpan" });
  }

  const { data: tautan, error: eTautan } = await layanan.auth.admin.generateLink({ type: "magiclink", email });
  const uid = tautan?.user?.id;
  const token = tautan?.properties?.hashed_token;
  if (eTautan || !uid || !token || !akunDariKode(tautan.user)) return jawab(500, { galat: "gagal_simpan" });

  if (!peserta.user_id_aktif) {
    const { data: kena, error } = await layanan.from("sulu_peserta").update({ user_id_aktif: uid, diaktifkan_pada: new Date().toISOString() })
      .eq("id", peserta.id).is("user_id_aktif", null).select("id");
    if (error) return jawab(500, { galat: "gagal_simpan" });
    if (kena?.length) await sesudahTerikat(layanan, peserta, uid);
    else {
      // Kalah balapan: aman bila yang menang akun yang sama (dua ketukan), ditolak bila akun Google.
      const { data: kini } = await layanan.from("sulu_peserta").select("user_id_aktif").eq("id", peserta.id).maybeSingle();
      if (kini?.user_id_aktif !== uid) return jawab(409, { galat: "kode_sudah_dipakai" });
    }
  }
  return jawab(200, { token_hash: token, peserta: { nama_panggilan: peserta.nama_panggilan, class_id: peserta.class_id } });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return jawab(405, { galat: "metode" });
  const layanan = klienLayanan();
  let isi: Record<string, unknown> = {};
  try { isi = await req.json(); } catch { return jawab(400, { galat: "isi" }); }
  const { ip } = ipDari(req);

  if (isi.aksi === "masuk") {
    // Batas tebakan per alamat: cukup longgar untuk satu kelas di satu jaringan sekolah. Kodenya 31^8 kemungkinan.
    if (!(await lajuOk(layanan, "masuk_kode", 120, ip))) return jawab(429, { galat: "terlalu_sering" });
    const kode = normalkanKode(String(isi.kode || ""));
    if (!KODE_PRIBADI.test(kode)) return jawab(400, { galat: "kode_tidak_sah" });
    return await masuk(layanan, kode);
  }

  const pengguna = await penggunaPemanggil(req, layanan);
  if (!pengguna) return jawab(401, { galat: "perlu_masuk" });

  if (isi.aksi === "status") {
    if (!(await lajuOk(layanan, "cek_status", 200, ip))) return jawab(429, { galat: "terlalu_sering" });
    const { data } = await layanan.from("sulu_peserta").select("id").eq("user_id_aktif", pengguna.id)
      .eq("izin_asesmen_ai", true).is("dicabut_pada", null).maybeSingle();
    return jawab(200, { aktif: !!data });
  }

  if (isi.aksi !== "aktifkan") return jawab(400, { galat: "aksi" });
  if (!(await lajuOk(layanan, "aktifkan_peserta", 200, ip))) return jawab(429, { galat: "terlalu_sering" });
  const kode = normalkanKode(String(isi.kode || ""));
  if (!KODE_PRIBADI.test(kode)) return jawab(400, { galat: "kode_tidak_sah" });

  const peserta = await pesertaDariKode(layanan, kode);
  if (!peserta) return jawab(404, { galat: "kode_tidak_dikenal" });
  if (peserta.user_id_aktif && peserta.user_id_aktif !== pengguna.id) return jawab(409, { galat: "kode_sudah_dipakai" });

  // Satu akun hanya untuk satu peserta.
  const { data: lain } = await layanan.from("sulu_peserta").select("id").eq("user_id_aktif", pengguna.id).neq("id", peserta.id).maybeSingle();
  if (lain) return jawab(409, { galat: "akun_sudah_terikat_peserta_lain" });

  if (!peserta.user_id_aktif) {
    const { data: kena, error } = await layanan.from("sulu_peserta").update({ user_id_aktif: pengguna.id, diaktifkan_pada: new Date().toISOString() })
      .eq("id", peserta.id).is("user_id_aktif", null).select("id");
    if (error) return jawab(500, { galat: "gagal_simpan" });
    if (!kena || kena.length === 0) return jawab(409, { galat: "kode_sudah_dipakai" }); // kalah balapan (pemeriksa R1)
    const meta = (pengguna.app_metadata || {}) as Record<string, unknown>;
    const { error: eMeta } = await layanan.auth.admin.updateUserById(pengguna.id, { app_metadata: { ...meta, peran: "siswa", dewasa: false, umur_terkunci: true, umur_sumber: "aktivasi_peserta" } });
    if (eMeta) {
      await layanan.from("sulu_peserta").update({ user_id_aktif: null, diaktifkan_pada: null }).eq("id", peserta.id);
      return jawab(500, { galat: "gagal_simpan" });
    }
    await sesudahTerikat(layanan, peserta, pengguna.id);
  }
  return jawab(200, { peserta: { nama_panggilan: peserta.nama_panggilan, class_id: peserta.class_id } });
});
