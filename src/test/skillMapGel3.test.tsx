// Uji skill map gelombang 3: Petaku menyala dari isian, kompas OECD, hadis ḥilm.
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) }, rpc: async () => ({ data: false }) } }));
import { NODES } from "@/data/skillMapContent";
import { susunPetaku, MEDAN_KE_PETA, kompasOecd, hadisHilm } from "@/data/skillMapGel3Content";
import { jalanBaktiContent } from "@/data/jalanBaktiContent";
import KompasOecd from "@/components/KompasOecd";

const ada = new Set(NODES.map((n) => n.id));

describe("Petaku", () => {
  it("kosong bila belum ada isian", () => {
    expect(susunPetaku({}, {}).adaIsi).toBe(false);
  });
  it("menyala dari kompetensi, pengalaman, dan medan; pintu tidak mengulang yang sudah menyala", () => {
    const p = susunPetaku(
      { selected: ["komunikasi"], pengalaman: { kepemimpinan: "sering", komunikasi: "sesekali" } },
      { medan: "k4", medanLain: ["k5"] },
    );
    expect(p.adaIsi).toBe(true);
    expect(p.sering).toEqual(["kepemimpinan", "empati"]);
    expect(p.latih).toEqual(["komunikasi-kompleks", "empati"]);
    expect(p.medan).toEqual(["energi-terbarukan", "kepedulian-lingkungan", "keuangan-syariah"]);
    const menyala = new Set([...p.sering, ...p.latih, ...p.medan]);
    expect(p.pintu.length).toBeGreaterThan(0);
    expect(p.pintu.length).toBeLessThanOrEqual(3);
    for (const id of p.pintu) expect(menyala.has(id)).toBe(false);
  });
  it("tiap medan Jalan Bakti punya padanan simpul yang ada", () => {
    for (const k of jalanBaktiContent.klaster) {
      expect(MEDAN_KE_PETA[k.id], k.id).toBeTruthy();
      for (const id of MEDAN_KE_PETA[k.id]) expect(ada.has(id), id).toBe(true);
    }
  });
});

describe("Kompas OECD", () => {
  it("menampilkan padanan Sulu saat bagian dipilih", () => {
    render(<KompasOecd />);
    fireEvent.click(screen.getByRole("button", { name: "Keterampilan" }));
    expect(screen.getByText("Lapis 1 dan 2 Peta Bekal.")).toBeTruthy();
    expect(screen.getByText(kompasOecd.atribusi)).toBeTruthy();
  });
  it("arah kesejahteraan menyebut tambahan Sulu: niat dan amanah", () => {
    expect(kompasOecd.bagian.find((b) => b.id === "arah")?.sulu).toMatch(/niat dan amanah/);
  });
});

describe("hadis ḥilm", () => {
  it("bertakhrij dan copy patuh hukum mekanis", () => {
    expect(hadisHilm.rujukan).toBe("HR. Muslim no. 17");
    for (const t of [hadisHilm.pengantar, hadisHilm.penutup, ...kompasOecd.bagian.flatMap((b) => [b.isi, b.sulu]), kompasOecd.pengantar]) {
      expect(t).not.toMatch(/—/);
      expect(t).not.toMatch(/(^|[.!?]\s+)(Dan|Atau)\s/);
    }
  });
});
