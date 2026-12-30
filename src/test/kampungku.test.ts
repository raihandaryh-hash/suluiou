import { describe, expect, it } from "vitest";
import { RUPA } from "@/kampung/rupa";
import { IDE_LAIN, SKILL_KATA, TANYA_RUMAH } from "@/data/kampungContent";
import { kenaliDirimuContent } from "@/data/kenaliDirimuContent";
import { SUKA } from "@/data/seratusContent";
import { rapikanBangunan, ringkasBangunan } from "@/lib/kampungBersama";
import { hitungSkill, janji, nyata, riwayat, rupaPeduli, SKILL, tebakSuka } from "@/lib/kampungku";
import type { Catatan } from "@/lib/kisah";
import type { Kebaikan } from "@/lib/obor";
import { bacaMasukan, barisJSON, kurangIsi, rapikanJawaban, RUPA_KAMPUNG, susunPesan } from "../../supabase/functions/_shared/susunJalan";

const p = (w: string, s: string, x = {}) => ({ id: `peduli-${w}`, d: "2026-12-29", j: "peduli", w, s, t: "Cibatu", k: "Tanam cabai.", ...x }) as Catatan;
const o = (id: string, hasil: string, berat = "usaha", d = "2026-12-30") => ({ id, d, siapa: "", berat, aksi: "x", hasil }) as Kebaikan;

describe("kampungku", () => {
  it("janji saja tidak membangun apa pun; perbuatan membangun", () => {
    const K = [p("uang", "alam")];
    expect(nyata(K, [])).toEqual([{ w: "uang", rupa: "kebun", tahap: 0 }]); expect(janji(K, [])?.w).toBe("uang"); expect(hitungSkill(K, [])).toEqual({});
    const O = [o("janji-uang-1", "ringan")];
    expect(nyata(K, O)[0].tahap).toBe(1); expect(janji(K, [o("abc", "ringan")])).toBeNull(); expect(hitungSkill(K, O)).toMatchObject({ "kepedulian-lingkungan": 1, "rasa-ingin-tahu": 1, empati: 1 });
    expect(nyata(K, ["1", "2", "3", "4"].map((x) => o(`janji-uang-${x}`, "ringan")))[0].tahap).toBe(2);
  });
  it("yang belum berhasil tidak membangun, tapi menumbuhkan daya bangkit", () => { const K = [p("uang", "alam")], O = [o("janji-uang-1", "belum")]; expect(nyata(K, O)[0].tahap).toBe(0); expect(hitungSkill(K, O)).toEqual({ empati: 1, resiliensi: 1 }); });
  it("kebaikan di Obor sesudah janjinya ikut dihitung; yang untuk orang lain tidak", () => { const K = [p("uang", "alam")]; expect(nyata(K, [o("abc", "ringan")])[0].tahap).toBe(1); expect(nyata(K, [o("abc", "ringan", "usaha", "2026-12-01")])[0].tahap).toBe(0); expect(nyata(K, [o("janji-air-1", "ringan")])[0].tahap).toBe(0); });
  it("tiap skill, pertanyaan rumah, dan kesukaan punya teks dan rumah yang benar", () => {
    expect(SKILL).toHaveLength(17); for (const s of SKILL) expect(SKILL_KATA[s]?.[1]).toBeTruthy(); for (const s of Object.keys(SUKA)) expect(IDE_LAIN[s as keyof typeof IDE_LAIN]).toHaveLength(2);
    const asal = JSON.stringify(kenaliDirimuContent); for (const q of TANYA_RUMAH) expect(asal).toContain(`"id":"${q.id}"`);
  });
  it("tebakan kesukaan dan rupa", () => { expect(tebakSuka("aku suka bongkar motor")).toBe("ngoprek"); expect(tebakSuka("entahlah")).toBe("ngobrol"); expect(rupaPeduli(p("air", "ajar", { r: "sumur" }) as never)).toBe("sumur"); expect(rupaPeduli(p("air", "ajar", { r: "roket" }) as never)).toBe("kelas"); });
});
describe("susun-jalan: kampung", () => {
  it("daftar benda di server sama dengan yang bisa digambar", () => expect([...RUPA_KAMPUNG]).toEqual([...RUPA]));
  it("butuh orangnya dan tulisan siswa; jawabannya dirapikan", () => {
    const m = bacaMasukan({ lihat: "Kakek sendirian", punya: "suka catur", tempat: "Cibatu" }); expect(kurangIsi("kampung", m)).toBe(false); expect(kurangIsi("kampung", bacaMasukan({ lihat: "x" }))).toBe(true);
    const isi = susunPesan("kampung", m, true).pesan[0].parts[0].text; expect(isi).toContain("suka catur"); expect(isi).not.toContain("<RUMUSAN>");
    expect(rapikanJawaban("kampung", barisJSON('{"t":"kampung","minggu":"Main catur.","tahun":"Rutin.","sepuluh":"Jadi.","rupa":"roket"}'))).toEqual({ minggu: "Main catur.", tahun: "Rutin.", sepuluh: "Jadi.", rupa: "" });
    expect(rapikanJawaban("kampung", [{ t: "kampung" }])).toBeNull();
  });
});
describe("kampung bersama dan kisah", () => {
  it("janji kedua untuk orang yang sama tetap muncul sesudah yang pertama selesai", () => { const O = [{ ...o("janji-uang-1", "ringan"), aksi: "Tanam cabai." }]; expect(janji([p("uang", "alam")], O)).toBeNull(); expect(janji([p("uang", "jualan", { k: "Jualkan satu produk." })], O)?.k).toBe("Jualkan satu produk."); });
  it("kisah diputar menurut tanggal, satu perbuatan satu kali, yang belum berhasil tidak ikut", () => { const K = [p("uang", "alam"), p("air", "ngoprek")]; expect(riwayat(K, [o("janji-air-1", "ringan", "rusak", "2027-01-05"), o("janji-uang-1", "ringan"), o("janji-uang-2", "belum")]).map((x) => x.id)).toEqual(["janji-uang-1", "janji-air-1"]); });
  it("orang yang diceritakan sendiri juga mendapat bangunan", () => expect(nyata([p("lain", "kumpul", { o: "tukang parkir" })], [o("janji-lain-1", "ringan", "tanya")])).toEqual([{ w: "lain", rupa: "panggung", tahap: 1 }]));
  it("isi dari server disaring dan digabung per orang", () => { const B = rapikanBangunan([{ orang: "uang", rupa: "lapak", n: "3" }, { orang: "uang", rupa: "kebun", n: 1 }, { orang: "Budi", rupa: "lapak", n: 1 }, { orang: "air", rupa: "roket", n: 1 }]); expect(B).toHaveLength(2); expect(ringkasBangunan(B)).toEqual([{ w: "uang", rupa: "lapak", n: 4 }]); expect(rapikanBangunan(null)).toEqual([]); });
});
