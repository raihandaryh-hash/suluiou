import { beforeEach, describe, expect, it } from "vitest";
import { OBROLAN } from "@/data/latihanBicaraContent";
import { HALANG, SAAT } from "@/data/rencana30Content";
import { buka, kemas, susunKiriman, type KirimanLembar } from "@/lib/lingkar";
import { babSelesai } from "@/lib/menara";
import { buktiKerja, susunProposal, teksProposal } from "@/lib/proposalDiri";
import { hariIni } from "@/lib/penanggalan";
import { buktiRantai, kalender, kalimatRencana, keadaan30, rantai, tambahHari, tandai, type Isian } from "@/lib/rencana30";
const F: Isian = { r30_kapan: "habis Subuh", r30_apa: "Baca dua halaman.", r30_halang: "capek", r30_kalau: "kerjakan versi dua menitnya", r30_mulai: "2026-12-30", r30_jam: "05:15", r30_ritme: "hari" };
describe("tiga puluh hari", () => {
  beforeEach(() => localStorage.clear());
  it("kalimatnya utuh dari potongannya, termasuk dari tiap pilihan yang tersedia", () => {
    expect(kalimatRencana(F)).toBe("Setiap habis Subuh, aku akan baca dua halaman. Kalau capek, aku akan kerjakan versi dua menitnya.");
    expect(kalimatRencana({ r30_kapan: "tiap Jumat", r30_apa: "aku mau ke rumah Pak Sastra" })).toBe("Setiap Jumat, aku akan ke rumah Pak Sastra."); expect(kalimatRencana({ r30_kapan: "habis Isya" })).toBe("");
    for (const s of SAAT) for (const [h, k] of HALANG) expect(kalimatRencana({ r30_kapan: s.teks, r30_apa: "membaca", r30_halang: h, r30_kalau: k })).not.toMatch(/undefined|\.\.|  /);
  });
  it("terlewat tidak menghapus yang sudah menyala, dan lewat pergantian tahun pun benar", () => {
    let f = tandai(F, "2026-12-30", "2026-12-30"); f = tandai(f, "2027-01-02", "2027-01-02");
    const k = keadaan30(f, "2027-01-04")!; expect([k.ke, k.jumlah, k.lewat, k.tamat]).toEqual([6, 2, 1, false]); expect(rantai(f, "2027-01-04").map((x) => x.keadaan).slice(0, 7)).toEqual(["sudah", "lewat", "lewat", "sudah", "lewat", "kini", "nanti"]);
    expect(keadaan30(tandai(f, "2027-01-02", "2027-01-04"), "2027-01-04")!.jumlah).toBe(1); expect(tandai(f, "2027-01-20", "2027-01-04")).toBe(f); expect(keadaan30(f, "2027-01-29")!.tamat).toBe(true);
  });
  it("ritme pekanan: satu tanda per pekan", () => { const f = { ...F, r30_ritme: "pekan" }, x = tandai(f, "2027-01-06", "2027-01-09"); expect(rantai(x, "2027-01-09").map((r) => r.keadaan)).toEqual(["lewat", "sudah", "nanti", "nanti", "nanti"]); });
  it("isian rusak tidak merusak halaman", () => { expect(keadaan30({ r30_mulai: "kemarin", r30_hari: "a,b" }, "2027-01-01")).toBeNull(); expect(keadaan30({ ...F, r30_hari: "x,2026-12-30,2026-12-30" }, "2026-12-30")!.jumlah).toBe(1); });
  it("berkas kalender sah: baris paling panjang 75 bita, tanda koma dilindungi, 30 kali", () => {
    const k = kalender({ ...F, r30_apa: "baca, catat; lalu kirim ringkasan yang cukup panjang ke Raka supaya dia ikut membaca 🙂 tiap pagi" }); expect(k).toContain("RRULE:FREQ=DAILY;COUNT=30"); expect(k).toContain("DTSTART:20261230T051500"); expect(k).toContain("baca\\, catat\\;");
    for (const b of k.split("\r\n")) expect(new TextEncoder().encode(b).length).toBeLessThanOrEqual(75); expect(k.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  });
  it("bukti sampai ke proposal, pesan, dan lembar yang dibaca orang tua", async () => {
    const d = hariIni(), r = { ...F, r30_mulai: tambahHari(d, -3), r30_hari: `${tambahHari(d, -3)},${tambahHari(d, -1)}`, aksi30: kalimatRencana(F) }, p = susunProposal({ a: {}, b: {}, j: { alur: { lembar: { kulihat: "Sumur kering", kupunya: "", kubangun: "", menghidupi: "", mingguini: "", khawatir: "", minta: "" } } }, r });
    expect(buktiRantai(r, d)).toBe("Baca dua halaman: sudah 2 kali dalam 4 hari."); expect(buktiKerja(p)).toEqual(["Baca dua halaman: sudah 2 kali dalam 4 hari."]); expect(teksProposal(p, "Raka")).toContain("sudah 2 kali dalam 4 hari");
    const k = (await buka(await kemas(susunKiriman(p, "Raka", "ortu", d, [], buktiKerja(p))))) as KirimanLembar; expect(k.y).toEqual(buktiKerja(p)); expect(k.id).toBe(susunKiriman(p, "Raka", "ortu", d).id);
  });
  it("tujuh kali menjaga api membuka babnya", () => { const isi = (n: number) => localStorage.setItem("sulu_phase5_action_plan", JSON.stringify({ r30_hari: Array.from({ length: n }, (_, i) => tambahHari("2026-12-01", i)).join(",") })), K = { janji: 0, kerja: 0, kelasGerak: 0 }; isi(6); expect(babSelesai(K).has("jaga")).toBe(false); isi(7); expect(babSelesai(K).has("jaga")).toBe(true); });
  it("latihan bicara: dua jawaban dengan akibat berbeda", () => { expect(new Set(OBROLAN.map((o) => o.id)).size).toBe(OBROLAN.length); for (const o of OBROLAN) expect(o.pilih[0][1]).not.toBe(o.pilih[1][1]); });
});
