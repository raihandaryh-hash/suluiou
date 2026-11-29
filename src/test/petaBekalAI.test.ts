// Uji mesin Peta Bekal Rancanganku: perapian keluaran model (dari uji perilaku 29 Nov) dan pesan.
import { describe, it, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, rpc: async () => ({ data: false }) } }));
import { rapikanKeluaran, cocokSimpul, susunPesan } from "@/lib/petaBekalAI";
import { PETA_BEKAL_AI_TERBUKA } from "@/data/flags";

describe("cocokSimpul", () => {
  it("nama persis, sinonim, dan nama asing", () => {
    expect(cocokSimpul("Empati dan Mendengarkan Aktif")).toBe("empati");
    expect(cocokSimpul("Kreativitas")).toBe("berpikir-kreatif");
    expect(cocokSimpul("Manajemen Proyek dan Sumber Daya")).toBe("manajemen-proyek");
    expect(cocokSimpul("Ilmu Nahwu dan Sharaf")).toBeUndefined();
    expect(cocokSimpul("Berpikir")).toBeUndefined();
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
  });
  it("fitur AI baru mati sampai Raihan menyalakannya", () => {
    expect(PETA_BEKAL_AI_TERBUKA).toBe(false);
  });
});
