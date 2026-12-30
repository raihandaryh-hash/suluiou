import { beforeEach, describe, expect, it } from "vitest";
import { susunLayar } from "@/components/pendamping/LayarPertemuan";
import { PERTEMUAN } from "@/data/kakakContent";
import { KISAH_KELAS, LANGKAH_KELAS } from "@/data/layarKelasContent";
import { TEBAK, TEKS_TEBAK } from "@/data/tebakContent";
import { WARGA, benangDari } from "@/data/wargaContent";
import { bacaTebak, rataMeleset, tulisTebak } from "@/lib/tebak";
describe("tebak dulu", () => {
  beforeEach(() => localStorage.clear());
  it("tiap angka yang tampil sama dengan yang digambar, dan bersumber", () => { for (const t of TEBAK) { expect(Number(t.angka.replace("%", "").replace(",", "."))).toBe(t.n); expect(t.sumber.length).toBeGreaterThan(3); expect(t.isi).not.toMatch(/undefined/); } });
  it("selisih dihitung dari yang sudah ditebak saja", () => { expect(rataMeleset({})).toBe(0); expect(rataMeleset({ guru: 33.8 + 10 })).toBe(10); });
  it("simpanan rusak atau di luar batas tidak merusak halaman", () => { localStorage.setItem("sulu_tebak", "{rusak"); expect(bacaTebak()).toEqual({}); tulisTebak({ neet: 250, asing: 3 } as never); expect(bacaTebak()).toEqual({ neet: 100 }); });
  it("arah meleset dibaca benar", () => { expect(TEKS_TEBAK.beda(true, 10, 33.8)).toMatch(/lebih banyak/); expect(TEKS_TEBAK.beda(false, 60, 2.6)).toMatch(/Anda.*lebih sedikit/); expect(TEKS_TEBAK.beda(true, 34, 33.8)).toMatch(/Hampir tepat/); });
});
describe("layar kelas", () => { it("tiap pertemuan punya kisah, dan warganya tersambung dengan orang lain", () => { for (const p of PERTEMUAN) { const k = KISAH_KELAS[p.id]; expect(WARGA[k[0]]).toBeTruthy(); expect(benangDari(k[0]).length).toBeGreaterThan(0); expect(susunLayar(p)).toHaveLength(LANGKAH_KELAS[p.id].length + 6); } }); });
