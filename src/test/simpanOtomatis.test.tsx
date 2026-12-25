// Tulisan tidak hilang bila halaman tertutup, sinyal putus, atau isian lama gagal dibaca.
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
const s = vi.hoisted(() => ({ baris: null as unknown, galat: false, kirim: [] as unknown[] }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) },
    rpc: async () => ({ data: true, error: null }),
    from: () => {
      const q = {
        select: () => q, eq: () => q,
        maybeSingle: async () => ({ data: s.baris ? { data: s.baris } : null, error: null }),
        upsert: async (x: { data: unknown }) => { if (s.galat) return { error: { message: "jaringan" } }; s.kirim.push(x.data); s.baris = x.data; return { error: null }; },
      };
      return q;
    },
  },
}));
import { JEDA_SIMPAN_MS, useSimpanOtomatis } from "@/hooks/useSimpanOtomatis";
import { bacaFase, lupakanCacheIzin } from "@/lib/perangkat";

const T = "phase_2a_inventory" as const;
const pasang = (data: unknown, siap = true) =>
  renderHook((p: { data: unknown; siap: boolean }) => useSimpanOtomatis({ tabel: T, kunciLokal: "ls", uid: "u1", ...p }), { initialProps: { data, siap } });
const tunggu = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); lupakanCacheIzin(); Object.assign(s, { baris: null, galat: false, kirim: [] }); });
afterEach(() => vi.useRealTimers());

describe("useSimpanOtomatis", () => {
  it("membuka halaman tidak menulis apa pun; mengetik tersimpan sesudah jeda", async () => {
    const h = pasang({ a: "" });
    await tunggu(5000);
    expect(s.kirim).toEqual([]);
    h.rerender({ data: { a: "halo" }, siap: true });
    await tunggu(JEDA_SIMPAN_MS + 50);
    expect([s.kirim, h.result.current.status]).toEqual([[{ a: "halo" }], "sudah"]);
    expect(Object.keys(localStorage).some((k) => k.includes("draf_"))).toBe(false);
  });
  it("halaman mati sebelum jeda habis: ketikan terakhir terbaca lagi", async () => {
    const h = pasang({ a: "" });
    h.rerender({ data: { a: "detik terakhir" }, siap: true });
    expect((await bacaFase(T, "u1")).data?.data).toEqual({ a: "detik terakhir" });
  });
  it("gagal kirim: draf bertahan, lalu terkirim pada kunjungan berikutnya", async () => {
    s.galat = true;
    const h = pasang({ a: "" });
    h.rerender({ data: { a: "tanpa sinyal" }, siap: true });
    await tunggu(JEDA_SIMPAN_MS + 50);
    expect(h.result.current.status).toBe("gagal");
    h.unmount(); await tunggu(10);
    s.galat = false;
    pasang((await bacaFase(T, "u1")).data?.data);
    await tunggu(JEDA_SIMPAN_MS + 50);
    expect(s.kirim).toEqual([{ a: "tanpa sinyal" }]);
  });
  it("isian lama gagal dibaca: tidak ada yang ditulis", async () => {
    const h = pasang({}, false);
    h.rerender({ data: { a: "x" }, siap: false });
    await tunggu(5000); h.unmount(); await tunggu(10);
    expect([s.kirim, localStorage.length]).toEqual([[], 0]);
  });
});
