// Uji Proposal Diri: susunan dari isian fase, teks bagikan, dan simpan tanpa menimpa Rencana Aksi.
import { describe, it, expect, beforeEach, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, rpc: async () => ({ data: false }) } }));
import { susunProposal, teksProposal, simpanIsianProposal, muatPerjalanan, KUNCI_IDENTITAS } from "@/lib/proposalDiri";

beforeEach(() => localStorage.clear());

const mentah = {
  a: { d1_q2: "Jujur dan amanah", d4_q1: "Mengajar di desa", d2_q3: "tidak dipakai" },
  b: { selected: ["komunikasi", "kerja_sama"], why: "Aku suka bekerja dengan orang", pengalaman: { komunikasi: "sering", kerja_sama: "sesekali" } },
  j: { medan: "kesehatan", medanLain: ["pendidikan"], roles: ["Perawat"], rolesByMedan: { pendidikan: ["Guru"] }, langkah: "Ikut relawan posyandu" },
  r: { tujuan1_2: "Masuk kuliah keperawatan", [KUNCI_IDENTITAS]: "seseorang yang suka menolong" },
};

describe("susunProposal", () => {
  it("menyusun bagian dari isian yang ada dan berjamak", () => {
    const p = susunProposal(mentah);
    expect(p.adaIsi).toBe(true);
    expect(p.identitas).toBe("seseorang yang suka menolong");
    expect(p.diri.map((d) => d.isi)).toEqual(["Jujur dan amanah", "Mengajar di desa"]);
    expect(p.bekal.kompetensi).toEqual(["Komunikasi", "Kerja Sama Tim"]);
    expect(p.bekal.sering).toEqual(["Komunikasi"]);
    expect(p.arah.peran).toEqual(["Perawat", "Guru"]);
    expect(p.arah.medan.length).toBe(2);
    // langkah Jalan Bakti dipakai bila Rencana Aksi 30 hari kosong
    expect(p.langkah.some((l) => l.isi === "Ikut relawan posyandu")).toBe(true);
  });
  it("kosong bila belum ada isian", () => {
    expect(susunProposal({ a: {}, b: {}, j: {}, r: {} }).adaIsi).toBe(false);
  });
});

describe("teksProposal", () => {
  it("untuk orang tua memuat ajakan bicara dan arah berjamak", () => {
    const t = teksProposal(susunProposal(mentah), "Ani");
    expect(t).toContain("Ayah, Ibu");
    expect(t).toContain("Dari Ani");
    expect(t).toContain("belum pilihan akhir");
    expect(t).toContain("bukan keputusan final");
  });
  it("untuk peran lain tidak menyebut Ayah dan Ibu", () => {
    const t = teksProposal(susunProposal(mentah), "", false);
    expect(t).not.toContain("Ayah");
  });
});

describe("simpanIsianProposal (tamu)", () => {
  it("menggabung, tidak menimpa isian Rencana Aksi", async () => {
    localStorage.setItem("sulu_phase5_action_plan", JSON.stringify({ aksi30: "Belajar 15 menit tiap malam" }));
    expect(await simpanIsianProposal(null, "aku pembelajar", "Boleh ikut kursus?")).toBe(true);
    const m = await muatPerjalanan(null);
    expect(m.r.aksi30).toBe("Belajar 15 menit tiap malam");
    expect(susunProposal(m).tanya).toBe("Boleh ikut kursus?");
  });
});
