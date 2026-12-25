// Satu pintu (KEPUTUSAN Raihan 25 Des 2026 18.14): kode pribadi dari tim langsung menjadi akun siswa, tanpa Google.
import { assert, assertEquals } from "jsr:@std/assert@1";
import { DbPalsu } from "./db_palsu.ts";

Deno.env.set("SUPABASE_URL", "https://uji.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "layanan-uji");
Deno.env.set("SULU_KODE_RAHASIA_V1", "rahasia-uji");
const g = globalThis as { DB_PALSU?: DbPalsu; LAJU_TOLAK?: boolean };

const stub = await import("./stub_serve.ts");
await import("../kelola-peserta/index.ts");
const kelola = stub.handler!;
await import("../aktifkan-peserta/index.ts");
const aktifkan = stub.handler!;

const panggil = async (h: typeof kelola, isi: unknown, uid?: string) => {
  const r = await h(new Request("https://x/f", { method: "POST", body: JSON.stringify(isi), headers: uid ? { authorization: `Bearer sesi:${uid}` } : {} }));
  return { status: r.status, isi: await r.json() };
};
const akun = (id: string, app_metadata = {}) => ({ id, email: `${id}@contoh.id`, app_metadata, user_metadata: {} });

function siapkan() {
  const db = new DbPalsu();
  db.akun.push(akun("tim"), akun("siswa-google"));
  db.admin.push("tim");
  g.DB_PALSU = db;
  g.LAJU_TOLAK = false;
  return db;
}
const buatKode = async (nama = "Ani") =>
  (await panggil(kelola, { aksi: "buat", class_id: "kelas-1", izin_kelas: "2026-12-20", baris: [{ nama_panggilan: nama }] }, "tim")).isi.peserta[0] as { id: string; kode: string };

Deno.test("nama saja ditambah pernyataan izin satu kelas sudah cukup; tanpa pernyataan ditolak dan tidak ada yang tersimpan", async () => {
  const db = siapkan();
  const p = await buatKode();
  assertEquals(p.kode.length, 8);
  assertEquals(db.tabel.sulu_peserta[0].izin_asesmen_ai, true);
  assertEquals(db.tabel.sulu_peserta[0].tanggal_formulir, "2026-12-20");
  assert(!JSON.stringify(db.tabel).includes(p.kode), "kode asli tidak pernah tersimpan");
  const r = await panggil(kelola, { aksi: "buat", class_id: "kelas-1", baris: [{ nama_panggilan: "Budi", nama_orang_tua: "Ibu", tanggal_formulir: "2026-12-20" }, { nama_panggilan: "Cici" }] }, "tim");
  assertEquals([r.status, r.isi.nama, db.tabel.sulu_peserta.length], [400, "Cici", 1]);
});

Deno.test("kode membuka akun siswa tanpa Google; perangkat kedua membuka akun yang sama", async () => {
  const db = siapkan();
  const p = await buatKode();
  const a = await panggil(aktifkan, { aksi: "masuk", kode: p.kode.toLowerCase().replace(/^(.{4})/, "$1 ") });
  assertEquals([a.status, a.isi.peserta.nama_panggilan], [200, "Ani"]);
  const uid = db.token[a.isi.token_hash];
  const u = db.akun.find((x) => x.id === uid)!;
  assertEquals([u.app_metadata.peran, u.app_metadata.dewasa, u.app_metadata.umur_terkunci], ["siswa", false, true]);
  assertEquals(db.tabel.sulu_peserta[0].user_id_aktif, uid);
  assertEquals(db.tabel.class_enrollments.length, 1);
  const b = await panggil(aktifkan, { aksi: "masuk", kode: p.kode });
  assertEquals(db.token[b.isi.token_hash], uid);
  assertEquals([db.akun.length, db.tabel.class_enrollments.length], [3, 1]);
});

Deno.test("dua ketukan bersamaan tetap satu akun", async () => {
  const db = siapkan();
  const p = await buatKode();
  const [a, b] = await Promise.all([1, 2].map(() => panggil(aktifkan, { aksi: "masuk", kode: p.kode })));
  assertEquals([a.status, b.status, db.akun.length], [200, 200, 3]);
  assertEquals(db.token[a.isi.token_hash], db.token[b.isi.token_hash]);
});

Deno.test("kode kelas, kode salah, dan tebakan bertubi-tubi ditolak", async () => {
  siapkan();
  assertEquals((await panggil(aktifkan, { aksi: "masuk", kode: "ABCD" })).isi.galat, "kode_tidak_sah");
  assertEquals((await panggil(aktifkan, { aksi: "masuk", kode: "AAAAAAAA" })).isi.galat, "kode_tidak_dikenal");
  const p = await buatKode();
  g.LAJU_TOLAK = true;
  assertEquals((await panggil(aktifkan, { aksi: "masuk", kode: p.kode })).status, 429);
  g.LAJU_TOLAK = false;
});

Deno.test("kode yang sudah menempel di akun Google tidak membuka akun Google itu", async () => {
  siapkan();
  const p = await buatKode();
  assertEquals((await panggil(aktifkan, { aksi: "aktifkan", kode: p.kode }, "siswa-google")).status, 200);
  const r = await panggil(aktifkan, { aksi: "masuk", kode: p.kode });
  assertEquals([r.status, r.isi.galat, r.isi.token_hash], [409, "kode_di_akun_google", undefined]);
});

Deno.test("ganti kode: kode lama mati, semua perangkat keluar, akun dan isinya tetap", async () => {
  const db = siapkan();
  const p = await buatKode();
  const uid = db.token[(await panggil(aktifkan, { aksi: "masuk", kode: p.kode })).isi.token_hash];
  const r = await panggil(kelola, { aksi: "reset", peserta_id: p.id }, "tim");
  assertEquals(db.sandiDiganti, [uid]);
  assertEquals((await panggil(aktifkan, { aksi: "masuk", kode: p.kode })).status, 404);
  assertEquals(db.token[(await panggil(aktifkan, { aksi: "masuk", kode: r.isi.kode })).isi.token_hash], uid);
});

Deno.test("cabut: kode mati, perangkat keluar, data siswa di server terhapus", async () => {
  const db = siapkan();
  const p = await buatKode();
  const uid = db.token[(await panggil(aktifkan, { aksi: "masuk", kode: p.kode })).isi.token_hash];
  await db.dari("phase_3_jalan_bakti").insert({ user_id: uid, data: {} });
  await panggil(kelola, { aksi: "cabut", peserta_id: p.id }, "tim");
  assertEquals([db.sandiDiganti, db.tabel.phase_3_jalan_bakti.length], [[uid], 0]);
  assertEquals((await panggil(aktifkan, { aksi: "masuk", kode: p.kode })).status, 404);
});

Deno.test("hanya tim yang bisa membuat atau mengganti kode", async () => {
  siapkan();
  assertEquals((await panggil(kelola, { aksi: "buat", class_id: "k", izin_kelas: "2026-12-20", baris: [{ nama_panggilan: "X" }] }, "siswa-google")).status, 403);
  assertEquals((await panggil(kelola, { aksi: "buat" })).status, 403);
});
