// Uji Peta Bekal gelombang 4: jejak "coba minggu ini" (tanpa skor), kelengkapan langkah, dan alur ketuk di peta.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) }, rpc: async () => ({ data: false }) } }));
import { NODES } from "@/data/skillMapContent";
import { aturJejak, bacaJejak, ringkasJejak } from "@/lib/jejakPeta";
import { jejakContent } from "@/data/skillMapGel4Content";
import { SkillMapView } from "@/pages/SkillMap";

describe("isi gelombang 4", () => {
  it("tiap simpul punya langkah coba minggu ini, kecuali Literasi AI yang sengaja dikosongkan sampai ilmunya jelas", () => {
    const tanpa = NODES.filter((n) => !n.cobaMingguIni).map((n) => n.id);
    expect(tanpa).toEqual(["literasi-ai"]);
  });
  it("teks jejak tidak memuat skor, poin, lencana, atau peringkat sebagai imbalan", () => {
    const semua = JSON.stringify(jejakContent);
    expect(semua).not.toMatch(/\bpoin\b|lencana|badge|level up|naik level|XP/i);
  });
});

describe("jejak peta", () => {
  beforeEach(() => localStorage.clear());
  it("mencoba lalu sudah, tanggal mulai tetap; batal menghapus", () => {
    aturJejak("u1", "empati", "mencoba", 1000);
    aturJejak("u1", "empati", "sudah", 5000);
    expect(bacaJejak("u1").empati).toEqual({ status: "sudah", sejak: 1000, selesai: 5000 });
    aturJejak("u1", "empati", null);
    expect(bacaJejak("u1").empati).toBeUndefined();
  });
  it("jejak tiap akun terpisah, tamu terpisah dari akun", () => {
    aturJejak("u1", "empati", "mencoba");
    expect(bacaJejak("u2")).toEqual({});
    expect(bacaJejak(null)).toEqual({});
  });
  it("ringkasan memisahkan yang sedang dan sudah dicoba", () => {
    aturJejak("u1", "empati", "mencoba", 1);
    aturJejak("u1", "etika", "sudah", 2);
    expect(ringkasJejak(bacaJejak("u1"))).toEqual({ mencoba: ["empati"], sudah: ["etika"] });
  });
});

describe("alur di peta", () => {
  beforeEach(() => {
    localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    Object.defineProperty(window, "innerWidth", { value: 375, configurable: true });
    window.history.replaceState(null, "", "/skill-map");
  });
  it("ketuk skill → baca penjelasan → aku coba → sudah; tandanya muncul di peta", async () => {
    render(<MemoryRouter><SkillMapView /></MemoryRouter>);
    await act(async () => {});
    fireEvent.click(document.getElementById("node-resiliensi")!);
    fireEvent.click(screen.getByRole("button", { name: /Baca penjelasan/ }));
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolMulai }));
    expect(screen.getByText(/Sedang kamu coba sejak/)).toBeTruthy();
    expect(document.getElementById("node-resiliensi")!.textContent).toContain(jejakContent.srMencoba);
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolSudah }));
    expect(screen.getByText(new RegExp(jejakContent.sudah))).toBeTruthy();
    expect(document.getElementById("node-resiliensi")!.textContent).toContain(jejakContent.srSudah);
    // Catatanku terbuka untuk menulis satu kalimat
    expect(screen.getByRole("dialog").querySelector("textarea")).toBeTruthy();
  });
});
