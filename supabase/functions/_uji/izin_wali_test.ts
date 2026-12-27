// Tonggak PW · uji aturan murni izin orang tua/wali.
import { assert, assertEquals, assertFalse } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { periksaSetuju, keadaanTautan, bolehMintaIzin, sahToken, namaPanggilan, TEKS_VERSI, teksKanonik, sha256, TEKS_IZIN } from "../_shared/izinWali.ts";
import { ABJAD, kodeAcak } from "../_shared/pintu.ts";

const sekarang = new Date("2026-11-28T15:00:00Z");

Deno.test("tautan: tidak ada, kedaluwarsa, sudah dipakai, sah", () => {
  assertEquals(keadaanTautan(null, sekarang), "tidak_ada");
  assertEquals(keadaanTautan({ berlaku_sampai: "2026-11-28T14:59:59Z", dipakai_pada: null }, sekarang), "kedaluwarsa");
  assertEquals(keadaanTautan({ berlaku_sampai: "2026-11-28T15:00:00Z", dipakai_pada: null }, sekarang), "kedaluwarsa");
  assertEquals(keadaanTautan({ berlaku_sampai: "2026-12-12T00:00:00Z", dipakai_pada: "2026-11-28T10:00:00Z" }, sekarang), "sudah_dipakai");
  assertEquals(keadaanTautan({ berlaku_sampai: "2026-12-12T00:00:00Z", dipakai_pada: null }, sekarang), "sah");
});

Deno.test("isian orang tua: lima kasus ditolak, satu diterima", () => {
  const dasar = { nama: "Siti Aminah", hubungan: "ibu", centang: true, teks_versi: TEKS_VERSI };
  assertEquals(periksaSetuju({ ...dasar, nama: "  " }), { ok: false, galat: "nama_tidak_sah" });
  assertEquals(periksaSetuju({ ...dasar, nama: "123" }), { ok: false, galat: "nama_tidak_sah" });
  assertEquals(periksaSetuju({ ...dasar, hubungan: "kakak" }), { ok: false, galat: "hubungan_tidak_sah" });
  assertEquals(periksaSetuju({ ...dasar, centang: "true" }), { ok: false, galat: "belum_centang" });
  assertEquals(periksaSetuju({ ...dasar, teks_versi: "pw-0" }), { ok: false, galat: "versi_berubah" });
  assertEquals(periksaSetuju({ ...dasar, nama: "  Siti   Aminah " }), { ok: true, nama: "Siti Aminah", hubungan: "ibu" });
});

Deno.test("hanya akun anak yang meminta izin wali", () => {
  assert(bolehMintaIzin({ umur_terkunci: true, dewasa: false }));
  assertFalse(bolehMintaIzin({ umur_terkunci: true, dewasa: true }));
  assertFalse(bolehMintaIzin({}));
  assertFalse(bolehMintaIzin(undefined));
});

Deno.test("token dari kodeAcak selalu lolos sahToken; huruf mirip ditolak", () => {
  for (let i = 0; i < 50; i++) assert(sahToken(kodeAcak(32)));
  assertFalse(sahToken("I".repeat(32)));
  assertFalse(sahToken("O".repeat(32)));
  assertFalse(sahToken(ABJAD.slice(0, 31)));
  assertFalse(sahToken(123));
});

Deno.test("nama panggilan: kata pertama, paling panjang 30", () => {
  assertEquals(namaPanggilan({ full_name: "Ahmad Fauzi Rahman" }), "Ahmad");
  assertEquals(namaPanggilan({}), "");
  assertEquals(namaPanggilan({ name: "X".repeat(40) }).length, 30);
});

// Sidik teks pw-4 dikunci. Bila uji ini gagal, teks persetujuan berubah: naikkan TEKS_VERSI, lalu ganti sidik di sini.
// Bukti persetujuan lama tetap menunjuk teks yang dibaca orang tua saat itu.
// Riwayat: pw-1 d25a411b8d0dbe3e34af50ba2999c463cf56b9eddc46c98c357bad36a9514f12 (tidak pernah tayang).
// pw-2 05e3ea9e8606fe9378e3a0ad063f60bafb84faa3ebc78b27ceca144291022954.
// pw-3 6acc83f28b8210b31ee79ecdefb72c15bfcb43ec63b2630219be899b4aef4c59.
const SIDIK_PW4 = "ca45c1570776ee79a8ead15389d74e6c1bee97cc0c6dcfec8ae821e3e75d60e1";

Deno.test("sidik teks pw-4 terkunci; teks berubah wajib menaikkan versi", async () => {
  assertEquals(TEKS_VERSI, "pw-4");
  assertEquals(await sha256(teksKanonik()), SIDIK_PW4);
  assert(teksKanonik().startsWith(TEKS_VERSI + "\n"));
  assert(TEKS_IZIN.butir.some((b) => b.includes("tidak dipakai untuk menghubungi")));
  // K1 syarat 1: persetujuan mencakup pengolahan AI dengan samaran, di butir dan di kotak centang.
  assert(TEKS_IZIN.butir.some((b) => b.includes("diolah AI") && b.includes("disamarkan")));
  assert(TEKS_IZIN.centang.includes("diolah AI dengan identitas disamarkan"));
  assert(!teksKanonik().includes("\u2014"), "tanpa tanda pisah panjang");
});

Deno.test("panjang nama dihitung per karakter seperti char_length basis data", () => {
  const dasar = { hubungan: "ibu", centang: true, teks_versi: TEKS_VERSI };
  // dua huruf matematis = 4 satuan UTF-16 tetapi 2 karakter: harus ditolak di sini, bukan di CHECK basis data
  assertEquals(periksaSetuju({ ...dasar, nama: "\u{1D400}\u{1D401}" }), { ok: false, galat: "nama_tidak_sah" });
  assertEquals(periksaSetuju({ ...dasar, nama: "Ani" }).ok, true);
  assertEquals(periksaSetuju({ ...dasar, nama: "A".repeat(121) }), { ok: false, galat: "nama_tidak_sah" });
});
