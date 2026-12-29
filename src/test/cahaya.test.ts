import { beforeEach, describe, expect, it, vi } from "vitest";
const rpc = vi.fn(); vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
import { dikenal, kalimat, lihat, nyalakan } from "@/lib/cahaya";
beforeEach(() => { localStorage.clear(); rpc.mockReset(); });
describe("peta cahaya", () => {
  it("hanya mengirim daerah dan pilihan dari daftar", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await nyalakan("3215", "obor", "hp")).toBe(true); expect(Object.keys(rpc.mock.calls[0][1]).sort()).toEqual(["p_apa", "p_jenis", "p_kab", "p_sidik"]);
    expect(await nyalakan("3215", "obor", "Budi membantu ibu")).toBe(false); expect(rpc).toHaveBeenCalledTimes(1);
    expect(dikenal("tantangan", "takut")).toBe(true); expect(kalimat({ jenis: "obor", apa: "hp" })).toContain("membantu orang yang");
  });
  it("tetap menyala di perangkat bila server belum siap", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "tidak ada" } });
    expect(await nyalakan("3215", "tantangan", "takut")).toBe(false);
    const r = await lihat(); expect(r.bersama).toBe(false); expect(r.C).toHaveLength(1); expect(r.C[0].aku).toBe(true);
  });
});
