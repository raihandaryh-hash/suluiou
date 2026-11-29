// Uji skill map gelombang 2: kelengkapan isi per simpul, tautan ke peta, pesan minta masukan, dan tautan dalam.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) }, rpc: async () => ({ data: false }) } }));
import { NODES, ISTILAH_BRIDGE } from "@/data/skillMapContent";
import { WUJUD_PER_JALUR, KOMPETENSI_KE_PETA, hrefPeta, pesanMasukan, faqSkillMap, jalanBelumBernama, payungPeta, intiManusia, catatanAdaptability, mintaMasukan, JALUR } from "@/data/skillMapGel2Content";
import { SkillMapView } from "@/pages/SkillMap";

const idAda = new Set(NODES.map((n) => n.id));

describe("isi gelombang 2", () => {
  it("tiap simpul lapis 0 sampai 2 punya wujud di tiap jalan; lapis 3 tidak", () => {
    for (const n of NODES) {
      const w = WUJUD_PER_JALUR[n.id];
      if (n.layer <= 2) {
        expect(w, n.id).toBeTruthy();
        for (const j of JALUR) expect(w[j.id], `${n.id} ${j.id}`).toBeTruthy();
      } else {
        expect(w, n.id).toBeUndefined();
      }
    }
    for (const id of Object.keys(WUJUD_PER_JALUR)) expect(idAda.has(id), id).toBe(true);
  });

  it("pemetaan tujuh kompetensi hanya menunjuk simpul yang ada", () => {
    expect(Object.keys(KOMPETENSI_KE_PETA)).toHaveLength(7);
    for (const ids of Object.values(KOMPETENSI_KE_PETA)) for (const id of ids) expect(idAda.has(id), id).toBe(true);
    expect(hrefPeta(["empati", "kepemimpinan"])).toBe("/skill-map?sorot=empati,kepemimpinan");
  });

  it("Jembatan Istilah memuat Kepemimpinan dan catatan sumber Adaptability", () => {
    expect(ISTILAH_BRIDGE.some((b) => b.primary === "kepemimpinan")).toBe(true);
    expect(ISTILAH_BRIDGE.find((b) => b.popular === "Adaptability")?.note).toBe(catatanAdaptability);
  });

  it("pesan minta masukan sopan untuk orang tua dan guru: tanpa -mu dan kata ganti akrab", () => {
    const p = pesanMasukan(["Komunikasi"]);
    const kata = p.toLowerCase().replace(/assalamu'alaikum/g, "").split(/[^a-z]+/).filter(Boolean);
    expect(kata.filter((k) => k === "kamu" || k === "aku" || k.endsWith("mu") || k.endsWith("ku"))).toEqual([]);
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
      jalanBelumBernama.body, jalanBelumBernama.headline, payungPeta.isi, payungPeta.catatan, intiManusia.catatan, catatanAdaptability,
      mintaMasukan.judul, mintaMasukan.pengantar, mintaMasukan.suntingHint, pesanMasukan(["Komunikasi"]),
    ];
    for (const t of semua) {
      expect(t, t).not.toMatch(/—/);
      expect(t, t).not.toMatch(/(^|[.!?]\s+)(Dan|Atau)\s/);
    }
  });
});

// Simpul di tampilan Peta adalah tombol absolut berid node-<id>; redup = opacity 0.25.
const redup = (id: string) => (document.getElementById(`node-${id}`) as HTMLElement | null)?.style.opacity === "0.25";

describe("tautan dalam ke peta", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Object.defineProperty(window, "innerWidth", { value: 1024, configurable: true });
  });
  it("?sorot menyorot simpulnya tanpa menyalakan keterkaitan lain", () => {
    window.history.replaceState(null, "", "/skill-map?sorot=etika,manajemen-proyek");
    render(<MemoryRouter><SkillMapView /></MemoryRouter>);
    expect(redup("etika")).toBe(false);
    expect(redup("manajemen-proyek")).toBe(false);
    expect(redup("empati")).toBe(true);
    expect(redup("kepedulian-lingkungan")).toBe(true); // keterkaitan etika, tidak ikut menyala
    expect(screen.queryByText(/keterkaitan di peta/)).toBeNull();
  });
  it("#simpul membuka simpul itu", () => {
    window.history.replaceState(null, "", "/skill-map#empati");
    render(<MemoryRouter><SkillMapView /></MemoryRouter>);
    expect(redup("empati")).toBe(false);
    expect(redup("kepemimpinan")).toBe(false); // keterkaitan empati
    expect(redup("klerikal")).toBe(true);
  });
  it("hash rusak tidak membuat peta mogok", () => {
    window.history.replaceState(null, "", "/skill-map#%E0");
    expect(() => render(<MemoryRouter><SkillMapView /></MemoryRouter>)).not.toThrow();
    expect(redup("empati")).toBe(false);
  });
  it("versi tertanam (Insight) mengabaikan alamat halaman", () => {
    window.history.replaceState(null, "", "/insight?sorot=etika#empati");
    render(<MemoryRouter><SkillMapView embedded /></MemoryRouter>);
    expect(redup("klerikal")).toBe(false);
  });
});
