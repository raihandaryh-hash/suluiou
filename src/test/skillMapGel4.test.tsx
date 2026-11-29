// Uji Peta Bekal gelombang 4: jejak "coba minggu ini" (tanpa skor), kelengkapan langkah, dan alur ketuk di peta.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) }, rpc: async () => ({ data: false }) } }));
import { NODES } from "@/data/skillMapContent";
import { aturJejak, bacaJejak, ringkasJejak, intipJejak, kunciJejakCocok, mencobaLama, ulangJejak } from "@/lib/jejakPeta";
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

describe("jejak: antar-tab dan sapaan kembali", () => {
  beforeEach(() => localStorage.clear());
  it("pendengar storage hanya bereaksi pada kunci jejak akun ini", () => {
    expect(kunciJejakCocok("sulu.perangkat.v1.peta_jejak.u1", "u1")).toBe(true);
    expect(kunciJejakCocok("sulu.perangkat.v1.peta_jejak.u2", "u1")).toBe(false);
    expect(kunciJejakCocok("sulu_notes_v1", "u1")).toBe(false);
    expect(kunciJejakCocok(null, "u1")).toBe(true);
  });
  it("intip tidak menulis ulang penyimpanan (tidak memantul antar-tab)", () => {
    aturJejak("u1", "empati", "mencoba", 1);
    const sebelum = localStorage.getItem("sulu.perangkat.v1.peta_jejak.u1");
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    expect(intipJejak("u1").empati.status).toBe("mencoba");
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
    expect(localStorage.getItem("sulu.perangkat.v1.peta_jejak.u1")).toBe(sebelum);
  });
  it("sapaan muncul untuk yang dicoba 7 hari lalu atau lebih; coba lagi memulai dari hari ini", () => {
    const kini = 100 * 86400000;
    aturJejak("u1", "empati", "mencoba", kini - 8 * 86400000);
    aturJejak("u1", "etika", "mencoba", kini - 2 * 86400000);
    expect(mencobaLama(bacaJejak("u1"), 7, kini)).toEqual(["empati"]);
    ulangJejak("u1", "empati", kini);
    expect(mencobaLama(bacaJejak("u1"), 7, kini)).toEqual([]);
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
