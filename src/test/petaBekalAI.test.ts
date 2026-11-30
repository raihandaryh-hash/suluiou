// Uji mesin Peta Bekal Rancanganku: perapian keluaran model (dari uji perilaku 29 Nov) dan pesan.
import { describe, it, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, rpc: async () => ({ data: false }) } }));
import { rapikanKeluaran, cocokSimpul, susunPesan, bacaSimpanan, simpanDiPerangkat } from "@/lib/petaBekalAI";
import { PETA_BEKAL_AI_TERBUKA } from "@/data/flags";

describe("cocokSimpul", () => {
  it("nama persis, sinonim, dan nama asing", () => {
    expect(cocokSimpul("Empati dan Mendengarkan Aktif")).toBe("empati");
    expect(cocokSimpul("Kreativitas")).toBe("berpikir-kreatif");
    expect(cocokSimpul("Manajemen Proyek dan Sumber Daya")).toBe("manajemen-proyek");
    expect(cocokSimpul("Ilmu Nahwu dan Sharaf")).toBeUndefined();
    expect(cocokSimpul("Berpikir")).toBeUndefined();
    expect(cocokSimpul("Etika AI")).toBeUndefined();
  });
});

describe("rapikanKeluaran", () => {
  it("memindah skill peta yang salah tempat, membuang duplikat, dan menautkan simpul", () => {
    const mentah = "```json\n" + JSON.stringify({
      dariPeta: [{ skill: "Kreativitas", kenapa: "a" }, { skill: "Etika dan Tanggung Jawab", kenapa: "b" }],
      diLuarPeta: [{ skill: "Literasi Teknologi", kenapa: "c" }, { skill: "Pemahaman Kitab Kuning", kenapa: "d", caraMulai: "e" }, { skill: "pemahaman kitab kuning", kenapa: "x" }],
      urutan: ["1", "2", "3"], tanyaSiapa: ["ustaz"], kataKunci: ["LLM pesantren"], cekRealita: "Apa perkembangan AI untuk pesantren?",
    }) + "\n```";
    const p = rapikanKeluaran(mentah)!;
    expect(p.dariPeta.map((b) => b.simpul)).toEqual(["berpikir-kreatif", "etika", "literasi-teknologi"]);
    expect(p.dariPeta[0].skill).toBe("Berpikir Kreatif");
    expect(p.diLuarPeta.map((b) => b.skill)).toEqual(["Pemahaman Kitab Kuning"]);
    expect(p.urutan).toHaveLength(3);
  });
  it("keluaran rusak atau kosong menghasilkan null", () => {
    expect(rapikanKeluaran("maaf, saya tidak bisa")).toBeNull();
    expect(rapikanKeluaran('{"dariPeta": [}')).toBeNull();
    expect(rapikanKeluaran('{"dariPeta": [], "diLuarPeta": []}')).toBeNull();
  });
});

describe("pesan dan sakelar", () => {
  it("pesan memuat rancangan, daftar peta, dan aturan anti-angka", () => {
    const m = susunPesan("LLM untuk pesantren", "santri");
    expect(m).toContain("LLM untuk pesantren");
    expect(m).toContain("Empati dan Mendengarkan Aktif");
    expect(m).toContain("tanpa angka statistik");
    expect(m).toContain("terkenal atau kaya");
    expect(m).toContain("tanpa nama orang nyata");
    expect(m).toContain("jangan menilai rancangan layak atau tidak layak");
  });
  it("fitur AI baru mati sampai Raihan menyalakannya", () => {
    expect(PETA_BEKAL_AI_TERBUKA).toBe(false);
  });
});

describe("simpanan per akun", () => {
  it("hasil satu akun tidak terbaca akun lain atau tamu", () => {
    localStorage.clear();
    const peta = { dariPeta: [{ skill: "Empati", kenapa: "a", simpul: "empati" }], diLuarPeta: [], urutan: [], tanyaSiapa: [], kataKunci: [], cekRealita: "" };
    simpanDiPerangkat("u1", { bangun: "x", untuk: "y", peta, pada: 1 });
    expect(bacaSimpanan("u1")?.bangun).toBe("x");
    expect(bacaSimpanan("u2")).toBeNull();
    expect(bacaSimpanan(null)).toBeNull();
    simpanDiPerangkat(null, { bangun: "tamu", untuk: "", peta, pada: 1 });
    expect(bacaSimpanan(null)).toBeNull();
  });
});

// Gelombang 0 (temuan Neon 3.2) dan KEPUTUSAN 30 Nov butir 2: alasan gagal dibedakan untuk pengguna.
describe("mintaPetaBekal membedakan kuota, laju, dan kunci izin", () => {
  it("429 kuota_harian, 429 laju, dan penanda x-sulu-kunci", async () => {
    const { api } = await import("@/services/api");
    const { mintaPetaBekal } = await import("@/lib/petaBekalAI");
    const jawab = (r: Response) => vi.spyOn(api, "careerChat").mockResolvedValueOnce(r);
    jawab(new Response(JSON.stringify({ kode: "kuota_harian" }), { status: 429, headers: { "Content-Type": "application/json" } }));
    expect(await mintaPetaBekal("a", "b")).toEqual({ jenis: "galat", pesan: "kuota", status: 429 });
    jawab(new Response(JSON.stringify({ error: "Terlalu banyak" }), { status: 429, headers: { "Content-Type": "application/json" } }));
    expect(await mintaPetaBekal("a", "b")).toEqual({ jenis: "galat", pesan: "laju", status: 429 });
    jawab(new Response("data: {}\n\n", { status: 200, headers: { "Content-Type": "text/event-stream", "x-sulu-kunci": "izin_wali" } }));
    expect(await mintaPetaBekal("a", "b")).toEqual({ jenis: "galat", pesan: "izin" });
    vi.restoreAllMocks();
  });
});
