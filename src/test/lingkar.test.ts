import { beforeEach, describe, expect, it } from "vitest";
import { KAL } from "@/lib/penanggalan";
import { PENANGGALAN } from "@/data/penanggalanData";
import { BUKU_KOSONG, buka, gabungBuku, kataOrang, susunCermin, kabarBerikut, kemas, lembarDari, simpanJawaban, bacaJawaban, susunKiriman, type BukuGuru, type Jawaban, type KirimanLembar } from "@/lib/lingkar";
import { alurKelas, hitungTema, kelasPas, laporKegiatan, laporSemester, layanan, momenKini, programSetahun, rancangan, rancanganProyek, yangDigali } from "@/lib/bahanBK";
import { KASUS, KHAWATIR } from "@/data/pendampingContent";
import { bekalKenali, muatPerjalanan, type ProposalDiri } from "@/lib/proposalDiri";

const P = (x: Partial<ProposalDiri> = {}): ProposalDiri => ({ identitas: "", tanya: "", diri: [], bekal: { kompetensi: [], alasan: "", sering: [] }, arah: { medan: [], peran: [], rumusan: [] }, langkah: [], tangga: [], tanggaInti: [], lembar: null, adaIsi: true, ...x });
const lembar = { kulihat: "Tiap kemarau sumur di kampungku kering 😢", kupunya: "sabar", kubangun: "Rumah air", menghidupi: "", mingguini: "Bicara dengan Bu Ani", khawatir: "biaya", minta: "" };
const jawab = (x: Partial<Jawaban> = {}): Jawaban => ({ v: 1, j: "jawab", id: "j1", ke: "s1", u: "ortu", n: "Ibu", s: "khawatir", w: ["biaya"], d: "2027-01-10", ...x });

describe("tautan lembar dan jawaban", () => {
  it("isinya kembali utuh, termasuk emoji dan tulisan Arab", async () => {
    const k = susunKiriman(P({ lembar: { ...lembar, minta: "دعاء" } }), "Nabila", "ortu", "2027-01-09");
    expect(await buka(await kemas(k))).toMatchObject({ n: "Nabila", u: "ortu", l: { kulihat: lembar.kulihat, minta: "دعاء" } });
    expect(await buka("#" + (await kemas(jawab())))).toMatchObject({ s: "khawatir", w: ["biaya"] });
  });
  it("tautan rusak atau disunting tidak merusak halaman", async () => {
    for (const s of ["", "#", "#1abc", "#0bm90LWpzb24", "#zzz"]) expect(await buka(s)).toBeNull();
    const jahat = await kemas({ v: 1, j: "jawab", id: "x", ke: "", u: "admin", n: 7, s: "?", w: "biaya", q: [1, "ya"], d: "" } as unknown as Jawaban);
    expect(await buka(jahat)).toMatchObject({ u: "lain", n: "", s: "tanya", w: [], q: ["ya"] });
  });
  it("nomor lembar tetap untuk isi yang sama dan berganti saat isinya berubah", () => {
    const a = susunKiriman(P({ lembar }), "N", "ortu", "2027-01-09"), b = susunKiriman(P({ lembar }), "N", "bk", "2027-02-09");
    expect(a.id).toBe(b.id);
    expect(susunKiriman(P({ lembar: { ...lembar, kubangun: "lain" } }), "N", "ortu", "2027-01-09").id).not.toBe(a.id);
  });
  it("siswa tanpa lembar alur tetap punya isi untuk dikirim", () => {
    const l = lembarDari(P({ bekal: { kompetensi: ["Empati"], alasan: "", sering: [] }, arah: { medan: ["Pangan"], peran: [], rumusan: [] } }));
    expect(l).toEqual({ kupunya: "Empati", kubangun: "Pangan" });
  });
});

describe("jawaban yang diterima siswa", () => {
  beforeEach(() => localStorage.clear());
  it("tersimpan sekali walau tautannya dibuka berulang", async () => {
    await simpanJawaban(jawab(), null); await simpanJawaban(jawab(), null); await simpanJawaban(jawab({ id: "j2", d: "2027-01-12" }), null);
    expect((await bacaJawaban(null)).map((x) => x.id)).toEqual(["j2", "j1"]);
  });
});

describe("apa kelebihanku menurutmu", () => {
  beforeEach(() => localStorage.clear());
  it("jawaban orang terdekat terkumpul, menjadi bekal, dan tidak tercampur dengan tanggapan lembar", async () => {
    const c = (id: string, n: string, a: string[], k = "") => jawab({ id, n, m: 1, a, k, s: "dukung", w: [] });
    expect(await buka(await kemas(susunCermin("Rani", "2027-01-05")))).toMatchObject({ m: 1, n: "Rani" });
    for (const x of [c("c1", "Bibi", ["Sabar", "Tekun"], "Ia menjaga neneknya."), c("c2", "Pak Ahmad", ["Sabar"])]) await simpanJawaban((await buka(await kemas(x))) as Jawaban, null);
    expect(kataOrang(await bacaJawaban(null))[0]).toEqual({ apa: "Sabar", oleh: expect.arrayContaining(["Bibi", "Pak Ahmad"]) });
    const m = await muatPerjalanan(null);
    expect(bekalKenali(m).join(" ")).toContain("Menurut Bibi: sabar, tekun. Ia menjaga neneknya.");
  });
});

describe("bahan Guru BK", () => {
  it("setiap hari sampai 2032 punya kelas yang pas dan bahannya", () => {
    for (let d = "2026-12-28"; d < "2032-01-01"; d = KAL.tambah(d, 3)) { const k = kelasPas(d); expect(layanan(momenKini(k, d).id)?.q.length, d).toBeGreaterThan(2); expect(momenKini("bk", d).keadaan).toBeTruthy(); }
  });
  it("waktu layar kelas selalu sama dengan durasi yang dipilih", () => {
    for (const id of Object.keys(PENANGGALAN.layanan)) for (const m of [45, 60, 90]) { const A = alurKelas(layanan(id), m); expect(A.reduce((s, x) => s + x.menit, 0), `${id} ${m}`).toBe(m); expect(Math.min(...A.map((x) => x.menit))).toBeGreaterThan(0); }
  });
  const k: KirimanLembar = susunKiriman(P({ lembar }), "Nabila", "bk", "2027-01-09");
  const b: BukuGuru = { ...BUKU_KOSONG, sekolah: "MA Contoh", kelas: [{ id: "c1", tgl: "2027-01-12", momen: "10c", rombel: "X-1", hadir: 30, menulis: 24, bicara: 3, menit: 60, tema: ["lingkungan"], catatan: "" }], siswa: [{ k, diterima: "2027-01-12", kabar: [] }] };
  it("laporan menjumlah dari catatan, dan rancangan proyek tidak menyebut nama siswa", () => {
    expect(laporKegiatan(b.kelas[0], b)).toContain("24 dari 30 siswa");
    const s = laporSemester(b, "2027-02-01"); expect(s).toContain("Semester genap 2026/2027"); expect(s).toContain("80 dari 100 kehadiran");
    const h = hitungTema(b)[0]; expect(h).toMatchObject({ id: "lingkungan", kelas: 1, siswa: 1 });
    expect(rancanganProyek(h, b)).not.toContain("Nabila");
    for (const t of [s, rancangan(momenKini(10, "2027-02-01"), 60, b), programSetahun("2027-02-01", b), laporSemester(BUKU_KOSONG, "2028-09-01")]) expect(t).not.toMatch(/undefined|NaN|null/);
  });
  it("layar kelas berbicara kepada siswa, tidak memakai petunjuk untuk guru", () => {
    for (const id of Object.keys(PENANGGALAN.layanan)) for (const x of alurKelas(layanan(id), 60)) expect(x.isi, id).not.toMatch(/siswa|mereka/i);
  });
  it("yang digali mengikuti isi lembar", () => {
    expect(yangDigali(k).join(" ")).toMatch(/membayar/); expect(yangDigali(k).join(" ")).toMatch(/biaya/); expect(yangDigali(k).length).toBeLessThanOrEqual(5);
  });
  it("kabar jatuh sepekan lalu sebulan sesudah dijawab, dan cadangan tidak menggandakan", () => {
    const s = { ...b.siswa[0], jawab: jawab({ d: "2027-01-12" }) };
    expect(kabarBerikut(s, KAL.tambah)).toBe("2027-01-19"); expect(kabarBerikut({ ...s, kabar: ["2027-01-19"] }, KAL.tambah)).toBe("2027-02-11"); expect(kabarBerikut({ ...s, kabar: ["a", "b"] }, KAL.tambah)).toBeNull();
    const g = gabungBuku(b, b); expect([g.kelas.length, g.siswa.length]).toEqual([1, 1]);
  });
  it("tautan di isi menuju halaman yang ada", async () => {
    const app = (await import("node:fs")).readFileSync("src/App.tsx", "utf8");
    for (const t of [...KASUS.map((x) => x.sulu), ...Object.values(KHAWATIR).map((x) => x.buka), ...Object.values(PENANGGALAN.layanan).map((x) => x.buka)]) expect(app, t).toContain(`path="${t.split(/[?#]/)[0]}"`);
  });
});
