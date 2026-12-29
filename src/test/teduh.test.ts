import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { EMPAT_BK, KEADAAN, SULIT, type IdKeadaan } from "@/data/teduhContent";
import { arahDari, bacaBekal, hapusBekal, simpanBekal, urutkan } from "@/lib/teduh";
import { barisTangga, sulitDari } from "@/lib/tangga";
describe("tempat teduh", () => {
  beforeEach(() => localStorage.clear());
  it("keselamatan dijawab lebih dulu, apa pun urutan menunjuknya", () => { expect(urutkan(["uang", "takut", "sakiti"])).toEqual(["sakiti", "uang", "takut"]); expect(arahDari(["simpan", "gulir", "capek"]).map((x) => x[1])).toEqual(["/bila-tidak-baik-baik-saja", "/rencana-aksi"]); });
  it("disakiti dan tidak kuat selalu membawa nomor layanan", () => { expect(KEADAAN.sakiti.layanan).toBe("sapa"); expect(KEADAAN.capek.layanan).toBe("jiwa"); });
  it("menyimpan hanya hasil, tanpa keadaan yang ditunjuk", () => { simpanBekal({ p: ["Aku berhak aman."], o: "bk", h: "Kirim satu pesan", t: "2026-12-30", k: ["sakiti"], a: ["x", "/bila-tidak-baik-baik-saja"] } as never); expect(localStorage.getItem("sulu_teduh")).not.toMatch(/sakiti|bila-tidak/); expect(bacaBekal()?.h).toBe("Kirim satu pesan"); hapusBekal(); expect(bacaBekal()).toBeNull(); });
  it("halamannya tidak melacak dan tidak memanggil server", () => { const s = readFileSync("src/pages/Teduh.tsx", "utf8"); expect(s).not.toMatch(/track\(|supabase|fetch\(/); });
  it("semua tujuan ada di rute", () => { const a = readFileSync("src/App.tsx", "utf8"); for (const u of [...(Object.keys(KEADAAN) as IdKeadaan[]).map((k) => KEADAAN[k].arah[1]), ...EMPAT_BK.flatMap((x) => x.ke.map(([y]) => y))]) expect(a).toContain(`path="${u}"`); });
  it("keadaan di tangga dibaca, dan tidak bocor ke Proposal Diri", () => { const f = { t_puncak: "usaha", t_kelas: "11", t_sejak: "2026-12-30", t_bidang: "jual", t_sulit: "hp,ngawur,restu" }; expect(sulitDari(f)).toEqual(["hp", "restu"]); expect(barisTangga(f, "2026-12-30").join(" ")).not.toContain(SULIT.restu.label); });
});
