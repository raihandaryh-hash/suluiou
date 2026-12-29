import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PPKS, SUKA, URUTAN, WAJAH, type IdSuka } from "@/data/seratusContent";
import { NODES } from "@/data/skillMapContent";
import { jalanBaktiContent as JB } from "@/data/jalanBaktiContent";
import { angka, cari, namaTempat, sampaiKe, sebut, susunLayar, type Data, type Desa } from "@/lib/seratus";
const D = JSON.parse(readFileSync("public/data/seratus/kab.json", "utf8")) as Data;
const J = JSON.parse(readFileSync("public/data/seratus/desa_32.json", "utf8")) as Record<string, Desa[]>;
describe("seratus cahaya", () => {
  it("514 kabupaten dan kota punya angka yang masuk akal", () => {
    const K = Object.values(D.kab); expect(K).toHaveLength(514);
    for (const k of K) { expect(k[1]).toBeGreaterThan(1000); for (const v of k.slice(2, 5).concat(k.slice(7)) as Array<number | null>) if (v !== null) { expect(v, k[0]).toBeGreaterThanOrEqual(0); expect(v, k[0]).toBeLessThanOrEqual(100); } }
    for (const c of Object.keys(D.kab)) expect(D.prov[c.slice(0, 2)], c).toBeTruthy();
  });
  it("layar disusun dari desa, kabupaten, atau Indonesia, dan selalu berakhir pada dirinya", () => {
    const desa = J["3202"][0];
    for (const t of [null, { kode: "3202" }, { kode: "3202", desa }, { kode: "2101" }]) {
      const L = susunLayar(D, t); expect(L.at(-1)?.kamu).toBe(true); expect(L.length).toBeGreaterThan(4);
      for (const x of L) { expect(x.n).toBeGreaterThanOrEqual(0); expect(x.n).toBeLessThanOrEqual(100); expect(`${x.besar} ${x.isi}`).not.toMatch(/undefined|NaN|null/); }
      for (const w of URUTAN) expect(angka(D, t, w)).not.toMatch(/undefined|NaN|null/);
    }
    expect(susunLayar(D, { kode: "3202", desa })[0].besar).toBe(desa[0]); expect(sebut(0.3)).toBe("Belum sampai 1");
  });
  it("titik desa sejalan dengan berkas desanya", () => {
    const U = JSON.parse(readFileSync("public/data/seratus/titik.json", "utf8")) as Array<[string, number]>, b = readFileSync("public/data/seratus/titik.bin");
    expect(b.byteLength).toBe(5 * U.reduce((s, x) => s + x[1], 0)); expect(U).toHaveLength(514);
    for (const [k, n] of U.filter((x) => x[0].startsWith("32"))) expect(J[k]).toHaveLength(n);
    const i = U.slice(0, U.findIndex((x) => x[0] === "3273")).reduce((s, x) => s + x[1], 0), n = b.byteLength / 5;
    expect(94 + (48 * b.readUInt16LE(i * 2)) / 65535).toBeCloseTo(107.6, 0); expect(-12 + (19 * b.readUInt16LE(2 * (n + i))) / 65535).toBeCloseTo(-6.9, 0);
  });
  it("pencarian mendahulukan yang berawalan sama", () => { expect(cari(Object.values(D.kab), (x) => x[0], "karawang")[0][0]).toBe("Kab. Karawang"); expect(namaTempat(D, { kode: "3273" })).toBe("Kota Bandung"); });
  it("ke-26 kelompok PPKS masing-masing punya satu tempat, dan tiap warga baru terjangkau dari sana", () => { const K = PPKS.flatMap((x) => x.isi); expect([...K].sort()).toEqual([...JB.lensaKepedulian.tier2Kategori].sort()); expect(new Set(K).size).toBe(26); for (const w of ["jalanan", "korban", "pulang"] as const) expect(PPKS.some((x) => x.w.includes(w))).toBe(true); });
  it("tiap orang tersambung ke Jalan Bakti dan Peta Keterampilan", () => {
    const sub = new Set<string>(JB.klaster.flatMap((k) => k.subTantangan.map((x) => x.id as string))), id = new Set(NODES.map((n) => n.id)), tag = new Set<string>(JB.sdg.items.map((x) => x.id as string));
    const peduli = new Set<string>([...JB.lensaKepedulian.tier1Items, ...JB.lensaKepedulian.tier2Wajah].map((x) => x.id as string));
    for (const w of Object.values(WAJAH)) { w.sub.forEach((x) => expect(sub.has(x), x).toBe(true)); w.peduli.forEach((x) => expect(peduli.has(x), x).toBe(true)); w.tag.forEach((x) => expect(tag.has(x), x).toBe(true)); expect(Object.keys(w.ide).sort()).toEqual(Object.keys(SUKA).sort()); }
    for (const s of Object.keys(SUKA) as IdSuka[]) SUKA[s].peta.forEach((x) => expect(id.has(x), x).toBe(true));
    expect(sampaiKe("empati")).toHaveLength(3); expect(new Set(sampaiKe("empati").map((x) => x.w)).size).toBe(3); expect(sampaiKe("klerikal")).toEqual([]);
  });
});

describe("kampung 100 orang", () => {
  it("tiap hal punya warga, ucapan, dan jumlahnya masuk akal", async () => {
    const { UCAP, SETAHUN } = await import("@/data/kampungContent"), { hitungWarga } = await import("@/lib/seratus"), { SUKA, URUTAN } = await import("@/data/seratusContent"), { readFileSync } = await import("node:fs");
    const D = JSON.parse(readFileSync("public/data/seratus/kab.json", "utf8"));
    for (const w of URUTAN) expect(UCAP[w]).toBeTruthy();
    for (const s of Object.keys(SUKA)) expect(SETAHUN[s as keyof typeof SETAHUN]).toBeTruthy();
    for (const kode of Object.keys(D.kab)) { const h = hitungWarga(D, { kode }); for (const w of URUTAN) { expect(Number.isFinite(h.warga[w])).toBe(true); expect(h.warga[w]).toBeGreaterThan(0); expect(h.warga[w]).toBeLessThanOrEqual(100); } }
  });
});
