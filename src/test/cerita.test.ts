import { describe, expect, it } from "vitest";
import { DASAR_CERITA, SETENGAH, SUNTIK, TOKOH, TOKOH_PUNCAK } from "@/data/ceritaContent";
import { BIDANG, PUNCAK } from "@/data/tanggaContent";
import { SULIT } from "@/data/teduhContent";
import { susunCerita } from "@/lib/cerita";
import { barisTangga } from "@/lib/tangga";
const F = { t_puncak: "kampus", t_kelas: "10", t_sejak: "2026-12-30", t_bidang: "kode", t_suntik: "kaya", t_sulit: "hp" }, D = "2026-12-30";
const kosong = { j: {}, r: {} }, isi = { j: {}, r: { kisah: [{ id: "1", d: D, j: "lalu", r: "uang", c: ["akal"] }, { id: "untuk", d: D, j: "untuk", t: "Ayah dan Ibu" }] } };
const bab = (f: object, m = kosong) => Object.fromEntries(susunCerita(f as never, m as never, D).map((x) => [x.id, x]));
describe("cerita", () => {
  it("tanpa tangga belum ada cerita", () => expect(susunCerita({}, kosong, D)).toEqual([]));
  it("lalu dan untuk siapa diambil dari Kisahku; yang kosong mengajak", () => { const a = bab(F), b = bab(F, isi); expect(a.lalu.isi).toEqual([]); expect(a.lalu.kosong?.ke).toBe("/kisah"); expect(b.lalu.isi[0]).toContain("uang di rumah nggak cukup"); expect(b.aku.isi.join(" ")).toContain("banyak akal"); expect(b.wariskan.isi.at(-1)).toBe("Ini buat Ayah dan Ibu."); });
  it("besar ceritanya berubah, langkah semester ini tidak", () => { const a = bab(F), b = bab({ ...F, t_ukuran: "setengah" }), c = bab({ ...F, t_ukuran: "selangkah" }); expect(new Set([a, b, c].map((x) => x.cari.isi[0])).size).toBe(3); expect(a.kini.isi).toEqual(b.kini.isi); expect(b.kini.isi).toEqual(c.kini.isi); });
  it("puncak tulisan sendiri tetap dipakai", () => expect(bab({ ...F, t_lain: "Bikin pabrik sensor", t_ukuran: "setengah" }).cari.isi[0]).toContain("bikin pabrik sensor"));
  it("kalimat suntikan dan keadaan tidak ikut ke orang tua", () => { const x = barisTangga({ ...F, t_teman: "Bu Rina" }, D).join(" "); expect(x).not.toContain(SUNTIK.kaya.kata); expect(x).not.toContain(SULIT.hp.label); expect(x).not.toContain("Bu Rina"); });
  it("cerita berbicara sebagai aku di semua bidang", () => { for (const k of Object.keys(BIDANG)) for (const b of susunCerita({ ...F, t_bidang: k, t_ukuran: "selangkah" }, kosong, D)) if (b.id !== "dengar") expect(b.isi.join(" ")).not.toMatch(/\bkamu\b|\b(?!(?:ber|ke)?temu\b|ilmu\b|tamu\b)\w{2,}mu\b/i); });
  it("tiap puncak punya tokoh bersumber dan ukuran setengah; tiap suntikan mengakui bagian benarnya", () => { for (const k of Object.keys(PUNCAK) as Array<keyof typeof PUNCAK>) { expect(SETENGAH[k]).toBeTruthy(); expect(TOKOH_PUNCAK[k].length).toBe(2); } for (const x of [...Object.values(TOKOH), ...DASAR_CERITA]) expect(x.u).toMatch(/^https:/); for (const x of Object.values(SUNTIK)) expect(x.benar && x.luput && x.ganti).toBeTruthy(); });
});
