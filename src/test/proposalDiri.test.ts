// Uji Proposal Diri: susunan dari isian fase, teks bagikan, dan simpan tanpa menimpa Rencana Aksi.
import { describe, it, expect, beforeEach, vi } from "vitest";
// Mock yang bisa diatur: tamu (default) atau pengguna berizin dengan baca server yang gagal.
const atur = vi.hoisted(() => ({ masuk: false, galatBaca: false, upsert: 0 }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: atur.masuk ? { user: { id: "u1" } } : null } }) },
    rpc: async () => ({ data: atur.masuk, error: null }),
    from: () => {
      const q = {
        select: () => q,
        eq: () => q,
        maybeSingle: async () => (atur.galatBaca ? { data: null, error: { message: "jaringan" } } : { data: { data: { aksi30: "lama" } }, error: null }),
        upsert: async () => { atur.upsert += 1; return { error: null }; },
      };
      return q;
    },
  },
}));
import { susunProposal, teksProposal, teksProposalWa, simpanIsianProposal, muatPerjalanan, KUNCI_IDENTITAS, BATAS_TOTAL_WA } from "@/lib/proposalDiri";
import { lupakanCacheIzin } from "@/lib/perangkat";

beforeEach(() => {
  localStorage.clear();
  atur.masuk = false;
  atur.galatBaca = false;
  atur.upsert = 0;
  lupakanCacheIzin();
});

const mentah = {
  a: { d1_q2: "Jujur dan amanah", d4_q1: "Mengajar di desa", d2_q3: "tidak dipakai" },
  b: { selected: ["komunikasi", "kerja_sama"], why: "Aku suka bekerja dengan orang", pengalaman: { komunikasi: "sering", kerja_sama: "sesekali" } },
  // id medan asli dari jalanBaktiContent.klaster (k1 = Kesehatan, k2 = Pendidikan)
  j: {
    medan: "k1",
    medanLain: ["k2"],
    roles: ["Perawat"],
    rolesByMedan: { k2: ["Guru"] },
    rumusanByMedan: { k1: { siapa: "Ibu hamil di desa", masalah: "jauh dari puskesmas" } },
    langkah: "Ikut relawan posyandu",
  },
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
    expect(p.arah.medan).toEqual(["Kesehatan & Kesejahteraan", "Pendidikan & Ilmu"]);
    expect(p.arah.rumusan).toEqual([{ label: "Kesehatan & Kesejahteraan", isi: "Ibu hamil di desa · jauh dari puskesmas" }]);
    expect(JSON.stringify(p)).not.toMatch(/"k[0-9]"/);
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

describe("teksProposalWa", () => {
  it("memotong isian panjang dan memberi penanda, salin tetap utuh", () => {
    const panjang = "a".repeat(5000);
    const p = susunProposal({ ...mentah, r: { ...mentah.r, [KUNCI_IDENTITAS]: panjang } });
    const wa = teksProposalWa(p, "Ani");
    expect(wa.length).toBeLessThanOrEqual(BATAS_TOTAL_WA + 120);
    expect(wa).toContain("Versi lengkapnya");
    expect(teksProposal(p, "Ani")).toContain(panjang);
  });
  it("tidak menambah penanda bila tidak ada yang dipotong", () => {
    expect(teksProposalWa(susunProposal(mentah), "Ani")).not.toContain("Versi lengkapnya");
  });
  it("emoji di titik potong tidak terbelah (tautan WA tetap bisa dibuat)", () => {
    const p = susunProposal({ ...mentah, r: { ...mentah.r, [KUNCI_IDENTITAS]: "x".repeat(198) + "😊😊😊" } });
    expect(() => encodeURIComponent(teksProposalWa(p, "Ani"))).not.toThrow();
  });
  it("isian panjang: ajakan bicara dan blok untuk orang tua selalu utuh", () => {
    const isi = (n: number) => `${"Aku ingin bercerita panjang tentang hal ini. ".repeat(6)}${n}`;
    const p = susunProposal({
      a: { d1_q2: isi(1), d2_q1: isi(2), d3_q3: isi(3), d4_q1: isi(4) },
      b: { selected: ["komunikasi"], why: isi(5) },
      j: { medan: "k1", rumusanByMedan: { k1: { siapa: isi(6), masalah: isi(7) } } },
      r: { tujuan1_2: isi(8), tujuan3_5: isi(9), aksi30: isi(10), pendamping: isi(11), niat: isi(12), [KUNCI_IDENTITAS]: isi(13), proposal_tanya: "Boleh aku ikut kemah sains?" },
    });
    const wa = teksProposalWa(p, "Ani");
    expect(wa.length).toBeLessThanOrEqual(BATAS_TOTAL_WA + 120);
    expect(wa).toContain("Boleh aku ikut kemah sains?");
    expect(wa).toContain("Untuk Ayah dan Ibu");
    expect(wa).toContain("bukan keputusan final");
    expect(wa).toContain("bantuan apa yang bisa");
    expect(wa).toContain("belum pilihan akhir");
  });
});

describe("simpanIsianProposal (masuk, berizin)", () => {
  it("baca server gagal: tidak menulis, supaya Rencana Aksi tidak tertimpa", async () => {
    atur.masuk = true;
    atur.galatBaca = true;
    expect(await simpanIsianProposal("u1", "aku", "tanya")).toBe(false);
    expect(atur.upsert).toBe(0);
  });
  it("baca server berhasil: menulis gabungan", async () => {
    atur.masuk = true;
    expect(await simpanIsianProposal("u1", "aku", "tanya")).toBe(true);
    expect(atur.upsert).toBe(1);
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
