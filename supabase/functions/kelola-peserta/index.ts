// Tonggak 2a · kelola-peserta, khusus admin (manifest v0.6 D). Kode peserta hanya tampil sekali; yang disimpan HMAC-nya.
// Aksi:
//   buat         → { class_id, izin_kelas?: tanggal, baris: [{ nama_panggilan, izin_asesmen_ai?, izin_dihubungi_kuliah?, izin_hasil_untuk_tawaran?, nama_orang_tua?, tanggal_formulir? }] }
//                  → [{ id, nama_panggilan, kode }]
//                  izin_kelas = tanggal tim menyatakan izin satu kelas sudah diurus (KEPUTUSAN 25 Des 17.27: "gate izinnya itu
//                  nanti di tim"); baris yang hanya berisi nama memakai pernyataan itu.
//   reset        → { peserta_id } kode baru, PIN dikosongkan, kode lama mati (D.3) → { kode }. Untuk akun dari kode: akun dan
//                  isinya tetap, semua perangkat yang sedang masuk keluar.
//   cabut        → { peserta_id } izin dicabut, token mati, data server siswa dihapus (D.4)
//   lepas_ikatan → { peserta_id } kode yang diaktifkan di akun salah dilepas; data pindah ke kode baru (D.5) → { kode }
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, jawab, klienLayanan, penggunaPemanggil, adalahAdmin, hmac, kodeAcak, rahasiaVersi, VERSI_KUNCI_AKTIF } from "../_shared/pintu.ts";
import { akunDariKode, sandiAcak } from "../_shared/akunKode.ts";

const TABEL_DATA = ["assessment_progress", "assessment_results", "class_enrollments", "phase_2a_inventory", "phase_2b_skills",
  "phase_3_jalan_bakti", "phase_4_sintesis", "phase_5_action_plan", "bridge_requests"];

/** Pernyataan izin per kelas mengisi kolom bukti yang wajib terisi, sehingga asal izinnya tetap terbaca. */
const IZIN_PER_KELAS = "Izin satu kelas, diurus tim";
const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return jawab(405, { galat: "metode" });
  const layanan = klienLayanan();
  const admin = await penggunaPemanggil(req, layanan);
  if (!admin || !(await adalahAdmin(layanan, admin.id))) return jawab(403, { galat: "hanya_admin" });
  const rahasia = rahasiaVersi(VERSI_KUNCI_AKTIF);
  if (!rahasia) return jawab(503, { galat: "rahasia_belum_dipasang" });

  let isi: Record<string, unknown> = {};
  try { isi = await req.json(); } catch { return jawab(400, { galat: "isi" }); }

  const kodeBaru = async () => {
    const kode = kodeAcak(8);
    return { kode, kode_hmac: await hmac(rahasia, kode), kunci_versi: VERSI_KUNCI_AKTIF };
  };

  const akunPeserta = async (uid: string | null) => uid ? (await layanan.auth.admin.getUserById(uid)).data?.user ?? null : null;
  const akhiriSesi = (uid: string) => layanan.auth.admin.updateUserById(uid, { password: sandiAcak(kodeAcak) });

  switch (isi.aksi) {
    case "buat": {
      const classId = String(isi.class_id || "");
      const baris = Array.isArray(isi.baris) ? (isi.baris as Record<string, unknown>[]) : [];
      if (!classId || baris.length === 0 || baris.length > 200) return jawab(400, { galat: "isi" });
      const izinKelas = TANGGAL.test(String(isi.izin_kelas || "")) ? String(isi.izin_kelas) : null;
      const siap = baris.map((b) => {
        const nama = String(b.nama_panggilan || "").trim().slice(0, 60);
        const ortu = String(b.nama_orang_tua || "").trim().slice(0, 120);
        const tgl = String(b.tanggal_formulir || "");
        const hanyaNama = !ortu && !tgl;
        return hanyaNama && izinKelas
          ? { nama, ortu: IZIN_PER_KELAS, tgl: izinKelas, ai: true, kontak: false, tawaran: false }
          : { nama, ortu, tgl, ai: b.izin_asesmen_ai === true, kontak: b.izin_dihubungi_kuliah === true, tawaran: b.izin_hasil_untuk_tawaran === true };
      });
      // Diperiksa semua sebelum satu pun disimpan, supaya rekap yang salah tidak menyisakan separuh kelas tanpa kode tercetak.
      const kurang = siap.find((b) => !b.nama || !b.ortu || !TANGGAL.test(b.tgl));
      if (kurang) return jawab(400, { galat: "baris_tidak_lengkap", nama: kurang.nama });
      const keluaran: { id: string; nama_panggilan: string; kode: string }[] = [];
      for (const b of siap) {
        const k = await kodeBaru();
        const { data, error } = await layanan.from("sulu_peserta").insert({
          class_id: classId, nama_panggilan: b.nama, kode_hmac: k.kode_hmac, kunci_versi: k.kunci_versi,
          izin_asesmen_ai: b.ai, izin_dihubungi_kuliah: b.kontak,
          izin_hasil_untuk_tawaran: b.tawaran, nama_orang_tua: b.ortu, tanggal_formulir: b.tgl, dicatat_oleh: admin.id,
        }).select("id").single();
        if (error || !data) return jawab(500, { galat: "gagal_simpan", nama: b.nama });
        keluaran.push({ id: data.id, nama_panggilan: b.nama, kode: k.kode });
      }
      return jawab(200, { peserta: keluaran });
    }

    case "reset": {
      const id = String(isi.peserta_id || "");
      const { data: p } = await layanan.from("sulu_peserta").select("id, user_id_aktif").eq("id", id).maybeSingle();
      if (!p) return jawab(404, { galat: "tidak_ada" });
      const akun = await akunPeserta(p.user_id_aktif);
      if (p.user_id_aktif && !akunDariKode(akun)) return jawab(409, { galat: "sudah_aktif_pakai_lepas_ikatan" });
      const k = await kodeBaru();
      const { error } = await layanan.from("sulu_peserta").update({ kode_hmac: k.kode_hmac, kunci_versi: k.kunci_versi, pin_hmac: null, pin_salah: 0 }).eq("id", id);
      if (error) return jawab(500, { galat: "gagal_simpan" });
      if (akun) {
        const { error: eSesi } = await akhiriSesi(akun.id);
        if (eSesi) return jawab(200, { kode: k.kode, sesi_lama_masih_jalan: true });
      }
      return jawab(200, { kode: k.kode });
    }

    case "cabut": {
      const id = String(isi.peserta_id || "");
      const { data: p } = await layanan.from("sulu_peserta").select("id, user_id_aktif").eq("id", id).maybeSingle();
      if (!p) return jawab(404, { galat: "tidak_ada" });
      const { error } = await layanan.from("sulu_peserta").update({ dicabut_pada: new Date().toISOString() }).eq("id", id);
      if (error) return jawab(500, { galat: "gagal_simpan" });
      // hapus data server siswa itu: jalur akun dan jalur cadangan
      for (const t of TABEL_DATA) {
        if (p.user_id_aktif) await layanan.from(t).delete().eq("user_id", p.user_id_aktif);
      }
      await layanan.from("assessment_progress").delete().eq("guest_identifier", `p_${id}`);
      await layanan.from("assessment_results").delete().eq("guest_identifier", `p_${id}`);
      // Akun dari kode kehilangan satu-satunya pintunya; akun Google milik siswa sendiri dibiarkan.
      const akun = await akunPeserta(p.user_id_aktif);
      if (akun && akunDariKode(akun)) await akhiriSesi(akun.id);
      return jawab(200, { dicabut: true });
    }

    case "lepas_ikatan": {
      const id = String(isi.peserta_id || "");
      const { data: p } = await layanan.from("sulu_peserta").select("id, user_id_aktif").eq("id", id).maybeSingle();
      if (!p || !p.user_id_aktif) return jawab(404, { galat: "tidak_aktif" });
      const akunSalah = p.user_id_aktif;
      if (akunDariKode(await akunPeserta(akunSalah))) return jawab(409, { galat: "akun_kode_pakai_reset" });
      // data peserta pindah ke jalur cadangan (pengenal kode) supaya tidak hilang dan tidak tertinggal di akun salah
      await layanan.from("assessment_progress").update({ user_id: null, guest_identifier: `p_${id}` }).eq("user_id", akunSalah);
      await layanan.from("assessment_results").update({ user_id: null, guest_identifier: `p_${id}` }).eq("user_id", akunSalah);
      for (const t of TABEL_DATA.slice(2)) await layanan.from(t).delete().eq("user_id", akunSalah);
      const k = await kodeBaru();
      const { error } = await layanan.from("sulu_peserta").update({ user_id_aktif: null, diaktifkan_pada: null, kode_hmac: k.kode_hmac, kunci_versi: k.kunci_versi, pin_hmac: null, pin_salah: 0 }).eq("id", id);
      if (error) return jawab(500, { galat: "gagal_simpan" });
      const { data: u } = await layanan.auth.admin.getUserById(akunSalah);
      const meta = (u?.user?.app_metadata || {}) as Record<string, unknown>;
      await layanan.auth.admin.updateUserById(akunSalah, { app_metadata: { ...meta, umur_terkunci: false, dewasa: false, umur_sumber: "lepas_ikatan" } });
      return jawab(200, { kode: k.kode });
    }

    default:
      return jawab(400, { galat: "aksi" });
  }
});
