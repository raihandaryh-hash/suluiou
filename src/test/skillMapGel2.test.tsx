// Uji skill map gelombang 2: kelengkapan isi per simpul, tautan ke peta, pesan minta masukan, dan tautan dalam.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, rpc: async () => ({ data: false }) } }));
import { NODES, ISTILAH_BRIDGE } from "@/data/skillMapContent";
import { WUJUD_PER_JALUR, KOMPETENSI_KE_PETA, hrefPeta, pesanMasukan, faqSkillMap, jalanBelumBernama, payungPeta, intiManusia, catatanAdaptability } from "@/data/skillMapGel2Content";
import { SkillMapView } from "@/pages/SkillMap";

const idAda = new Set(NODES.map((n) => n.id));

describe("isi gelombang 2", () => {
  it("tiap simpul lapis 0 sampai 2 punya wujud di tiga jalan; lapis 3 tidak", () => {
    for (const n of NODES) {
      const w = WUJUD_PER_JALUR[n.id];
      if (n.layer <= 2) {
        expect(w, n.id).toBeTruthy();
        expect(w.kuliah && w.usaha && w.kerja, n.id).toBeTruthy();
      } else {
        expect(w, n.id).toBeUndefined();
      }
    }
    for (const id of Object.keys(WUJUD_PER_JALUR)) expect(idAda.has(id), id).toBe(true);
  });

  it("pemetaan tujuh kompetensi hanya menunjuk simpul yang ada", () => {
    expect(Object.keys(KOMPETENSI_KE_PETA)).toHaveLength(7);
    for (const ids of Object.values(KOMPETENSI_KE_PETA)) for (const id of ids) expect(idAda.has(id), id).toBe(true);
    expect(hrefPeta(["empati", "kepemimpinan"])).toBe("/skill-map?sorot=empati,kepemimpinan#empati");
  });

  it("Jembatan Istilah memuat Kepemimpinan dan catatan sumber Adaptability", () => {
    expect(ISTILAH_BRIDGE.some((b) => b.primary === "kepemimpinan")).toBe(true);
    expect(ISTILAH_BRIDGE.find((b) => b.popular === "Adaptability")?.note).toBe(catatanAdaptability);
  });

  it("pesan minta masukan menyebut kompetensi pilihan bila ada", () => {
    expect(pesanMasukan([])).not.toContain("ingin melatih");
    const p = pesanMasukan(["Komunikasi", "Kepemimpinan"]);
    expect(p).toContain("Komunikasi, Kepemimpinan");
    expect(p).toMatch(/1\. .*\n2\. .*\n3\. /);
  });

  it("copy patuh hukum mekanis: tanpa tanda pisah panjang, kalimat tidak dibuka Dan atau Atau", () => {
    const semua = [
      ...Object.values(WUJUD_PER_JALUR).flatMap((w) => Object.values(w)),
      ...faqSkillMap.butir.flatMap((b) => [b.q, b.a]),
      jalanBelumBernama.body, jalanBelumBernama.headline, payungPeta.isi, intiManusia.catatan, catatanAdaptability,
    ];
    for (const t of semua) {
      expect(t, t).not.toMatch(/—/);
      expect(t, t).not.toMatch(/(^|[.!?]\s+)(Dan|Atau)\s/);
    }
  });
});

describe("tautan dalam ke peta", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  it("?sorot dan #simpul dibaca saat peta dibuka", () => {
    window.history.replaceState(null, "", "/skill-map?sorot=empati,kepemimpinan#empati");
    render(<MemoryRouter><SkillMapView /></MemoryRouter>);
    // Simpul aktif dari hash memunculkan bilah ringkas simpul itu (mode lembar, layar uji sempit).
    expect(screen.getByText(/keterkaitan di peta/)).toBeTruthy();
  });
  it("tanpa tautan dalam, tidak ada simpul aktif", () => {
    window.history.replaceState(null, "", "/skill-map");
    render(<MemoryRouter><SkillMapView /></MemoryRouter>);
    expect(screen.queryByText(/keterkaitan di peta/)).toBeNull();
  });
});
