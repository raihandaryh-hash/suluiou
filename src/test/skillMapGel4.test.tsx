// Uji Peta Bekal gelombang 4: jejak "coba minggu ini" (tanpa skor), kelengkapan langkah, dan alur ketuk di peta.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) }, rpc: async () => ({ data: false }) } }));
import { NODES } from "@/data/skillMapContent";
import { aturJejak, bacaJejak, hapusRencana, ringkasJejak, intipJejak, kunciJejakCocok, mencobaLama, simpanRencana, ulangJejak } from "@/lib/jejakPeta";
import { jejakContent } from "@/data/skillMapGel4Content";
import { SkillMapView } from "@/pages/SkillMap";
import { track } from "@/lib/track";
vi.mock("@/lib/track", () => ({ track: vi.fn(async () => {}) }));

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
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolLewati }));
    expect(screen.getByText(/Sedang kamu coba sejak/)).toBeTruthy();
    expect(document.getElementById("node-resiliensi")!.textContent).toContain(jejakContent.srMencoba);
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolSudah }));
    expect(screen.getByText(new RegExp(jejakContent.sudah))).toBeTruthy();
    expect(document.getElementById("node-resiliensi")!.textContent).toContain(jejakContent.srSudah);
    // Catatanku terbuka untuk menulis satu kalimat
    expect(screen.getByRole("dialog").querySelector("textarea")).toBeTruthy();
  });
});

describe("rancang percobaan (MCII)", () => {
  const HASIL = "aku lebih tenang saat presentasi";
  const HAMBATAN = "aku gampang malu duluan";
  const KALAU = "aku tarik napas dan mulai dari satu kalimat";
  let keluar: string[] = [];
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(track).mockClear();
    keluar = [];
    vi.stubGlobal("fetch", vi.fn(async (...a: unknown[]) => { keluar.push(JSON.stringify(a)); return new Response("{}"); }));
    Element.prototype.scrollIntoView = vi.fn();
    Object.defineProperty(window, "innerWidth", { value: 375, configurable: true });
    window.history.replaceState(null, "", "/skill-map");
  });
  const bukaForm = async () => {
    render(<MemoryRouter><SkillMapView /></MemoryRouter>);
    await act(async () => {});
    fireEvent.click(document.getElementById("node-resiliensi")!);
    fireEvent.click(screen.getByRole("button", { name: /Baca penjelasan/ }));
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolMulai }));
  };
  it("rencana tersimpan, dipangkas 280 huruf, dan bertahan saat status berganti", () => {
    simpanRencana("u1", "resiliensi", { hasil: "a".repeat(400), kalau: "  kerjakan lima menit  " });
    let j = bacaJejak("u1").resiliensi;
    expect(j.status).toBe("mencoba");
    expect(j.rencana?.hasil?.length).toBe(280);
    expect(j.rencana?.kalau).toBe("kerjakan lima menit");
    expect(j.rencana?.hambatan).toBeUndefined();
    aturJejak("u1", "resiliensi", "sudah");
    j = bacaJejak("u1").resiliensi;
    expect(j.status).toBe("sudah");
    expect(j.rencana?.kalau).toBe("kerjakan lima menit");
    ulangJejak("u1", "resiliensi");
    expect(bacaJejak("u1").resiliensi.rencana?.kalau).toBe("kerjakan lima menit");
  });
  it("isian kosong atau spasi saja tidak menyimpan rencana", () => {
    simpanRencana("u1", "resiliensi", { hasil: "   ", kalau: "" });
    expect(bacaJejak("u1").resiliensi.rencana).toBeUndefined();
  });
  it("teks rencana dibuang 30 hari sesudah dibuat, status percobaan tetap", () => {
    const lalu = Date.now() - 31 * 86_400_000;
    simpanRencana("u1", "resiliensi", { kalau: "x" }, lalu);
    const j = bacaJejak("u1").resiliensi;
    expect(j.status).toBe("mencoba");
    expect(j.rencana).toBeUndefined();
    expect(JSON.stringify(Object.fromEntries(Object.entries(localStorage)))).not.toContain('"kalau"');
  });
  it("hapus rencana menghapus teksnya saja", () => {
    simpanRencana("u1", "resiliensi", { kalau: "x" });
    hapusRencana("u1", "resiliensi");
    expect(bacaJejak("u1").resiliensi).toMatchObject({ status: "mencoba" });
    expect(bacaJejak("u1").resiliensi.rencana).toBeUndefined();
  });
  it("tiga isian tersimpan di perangkat, tampil berlabel, dan tidak satu pun keluar ke analitik atau jaringan", async () => {
    await bukaForm();
    fireEvent.change(screen.getByLabelText(new RegExp(jejakContent.tanyaHasil.replace("?", "\\?"))), { target: { value: HASIL } });
    fireEvent.change(screen.getByLabelText(new RegExp(jejakContent.tanyaHambatan.replace("?", "\\?"))), { target: { value: HAMBATAN } });
    fireEvent.change(screen.getByLabelText(new RegExp(jejakContent.tanyaKalau.replace("?", "\\?"))), { target: { value: KALAU } });
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolSimpanRencana }));
    await act(async () => {});
    expect(screen.getByText(/Sedang kamu coba sejak/)).toBeTruthy();
    for (const t of [HASIL, HAMBATAN, KALAU]) expect(screen.getByText(new RegExp(t))).toBeTruthy();
    expect(screen.getByText(jejakContent.sulitItuWajar)).toBeTruthy();
    const peristiwa = vi.mocked(track).mock.calls.filter(([n]) => n === "peta_jejak").map(([, p]) => p);
    expect(peristiwa).toEqual([{ method: "mencoba", value: "resiliensi" }, { method: "rencana", value: "resiliensi" }]);
    const semuaKeluar = JSON.stringify(vi.mocked(track).mock.calls) + keluar.join("");
    for (const t of [HASIL, HAMBATAN, KALAU]) expect(semuaKeluar).not.toContain(t);
    expect(JSON.stringify(Object.fromEntries(Object.entries(localStorage)))).toContain(KALAU);
  });
  it("form bisa ditutup tanpa memulai percobaan, dengan tombol atau Escape", async () => {
    await bukaForm();
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolTutupRancang }));
    expect(screen.queryByText(/Sedang kamu coba sejak/)).toBeNull();
    expect(screen.getByRole("button", { name: jejakContent.tombolMulai })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolMulai }));
    fireEvent.keyDown(screen.getByRole("group", { name: jejakContent.rancangJudul }), { key: "Escape" });
    expect(screen.queryByRole("group", { name: jejakContent.rancangJudul })).toBeNull();
    expect(vi.mocked(track).mock.calls.some(([n]) => n === "peta_jejak")).toBe(false);
  });
  it("tanpa rencana, pengingat sulit tidak tampil", async () => {
    await bukaForm();
    fireEvent.click(screen.getByRole("button", { name: jejakContent.tombolLewati }));
    expect(screen.getByText(/Sedang kamu coba sejak/)).toBeTruthy();
    expect(screen.queryByText(jejakContent.sulitItuWajar)).toBeNull();
  });
});
