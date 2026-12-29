import { beforeEach, describe, expect, it } from "vitest";
import { bacaObor, bekalObor, benang, bibit, bukaRantai, kemasRantai, sambung, simpanObor, type Kebaikan, sudahDikerjakan } from "@/lib/obor";
import { buka, kemasApa } from "@/lib/lingkar";
import { BERAT } from "@/data/oborContent";
import { bekalKenali, muatPerjalanan, susunProposal } from "@/lib/proposalDiri";

const k = (id: string, x: Partial<Kebaikan> = {}): Kebaikan => ({ id, d: "2026-12-29", siapa: "Nenek", berat: "hp", aksi: "Mengajarinya satu hal sampai ia bisa sendiri", hasil: "ringan", alat: ["Kesabaran"], cerita: "Sekarang ia bisa menelepon sendiri.", ...x });
beforeEach(() => localStorage.clear());

describe("obor", () => {
  it("rantai bertambah panjang, menghitung semua orang, dan hanya membawa dua belas terakhir", async () => {
    let r = sambung(undefined, { n: "Sari", a: "Memasak", p: "Mulai dari bertanya" });
    const id = r.id;
    for (let i = 0; i < 40; i++) r = sambung(r, { n: `T${i}`, a: "Menemani", p: "Pelan-pelan saja" });
    const s = await kemasRantai(r), b = await bukaRantai(`#${s}`);
    expect(b).toMatchObject({ id, t: 41 }); expect(b!.r).toHaveLength(12); expect(b!.r.at(-1)!.n).toBe("T39");
    expect(s.length).toBeLessThan(1200);
  });
  it("tautan rusak atau jenis lain ditolak, dan sebaliknya", async () => {
    expect(await bukaRantai("#1rusak")).toBeNull();
    expect(await bukaRantai(await kemasApa({ v: 1, j: "lembar", id: "x" }))).toBeNull();
    expect(await buka(await kemasRantai(sambung(undefined, { n: "", a: "", p: "" })))).toBeNull();
    const nakal = await bukaRantai(await kemasApa({ v: 1, j: "obor", id: "x", t: "banyak", r: [{ n: 5, a: {}, p: "p".repeat(900) }, null] }));
    expect(nakal!.t).toBe(2); expect(nakal!.r[0].p.length).toBeLessThanOrEqual(240);
  });
  it("orang yang dibantu tidak pernah ikut di tautan", async () => {
    const x = k("a", { siapa: "Bu Ratmi" });
    const s = JSON.stringify(await bukaRantai(await kemasRantai(sambung(x.dari, { n: "Sari", a: x.aksi, p: "Coba" }))));
    expect(s).not.toContain("Ratmi"); expect(s).not.toContain("menelepon");
  });
  it("benang merah hanya menyebut yang benar-benar berulang", () => {
    expect(benang([k("a")])).toEqual([]);
    expect(benang([k("a"), k("b", { berat: "sepi", alat: ["Ide"] })])).toHaveLength(1);
    const b = benang([k("a"), k("b"), k("c", { berat: "tanya", alat: ["Ide"] }), k("d", { hasil: undefined })]).join(" ");
    expect(b).toContain("3 orang"); expect(b).toContain("2 kali"); expect(b).toContain("kesabaran");
  });
  it("yang dikerjakan menjadi bekal, bukti di Proposal Diri, dan awal Jalan Bakti", async () => {
    await simpanObor(k("a"), null); await simpanObor(k("b", { hasil: undefined, d: "2026-12-30" }), null);
    expect(await bacaObor(null)).toHaveLength(2);
    const m = await muatPerjalanan(null), p = susunProposal(m);
    expect(bekalKenali(m)[0]).toContain("Kesabaran: sudah aku pakai");
    expect(p.adaIsi).toBe(true); expect(p.diri).toHaveLength(1); expect(p.diri[0].isi).toContain("menelepon sendiri"); expect(p.diri[0].isi).not.toContain("Nenek");
    expect(bibit(k("a", { banyak: "banyak" }))).toMatch(/^Banyak orang di sekitarku bingung mengurus/);
    expect(bekalObor([k("a", { alat: [] })])).toEqual([]);
  });
  it("tiap keadaan punya tindakan dan terbaca utuh sebagai kalimat", () => {
    for (const x of Object.values(BERAT)) { expect(x.aksi.length).toBeGreaterThan(0); expect(`Banyak orang ${x.masalah}.`).not.toMatch(/undefined| {2}/); }
  });
});

describe("cerita sesudah dikerjakan", () => {
  it("tiap ajakan berubah menjadi cerita", () => {
    for (const a of Object.values(BERAT).flatMap((x) => x.aksi)) if (!/^(Minta|Latihan)/.test(a)) expect(sudahDikerjakan(a), a).not.toBe(a);
    expect(sudahDikerjakan("Ajari satu hal sampai dia bisa sendiri")).toBe("Mengajari satu hal sampai dia bisa sendiri");
  });
});
