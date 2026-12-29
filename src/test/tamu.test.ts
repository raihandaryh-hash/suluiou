import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) } } }));
import { bacaFase, KUNCI_TAMU, lengkapi, simpanFase, tandaiTamu } from "@/lib/perangkat";
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
describe("isian tamu", () => {
  it("terbawa ke akun, mengisi yang kosong tanpa menimpa isian akun", async () => {
    await simpanFase("phase_2a_inventory", "u1", { a: "akun", b: "" });
    localStorage.setItem(KUNCI_TAMU.phase_2a_inventory, JSON.stringify({ a: "tamu", b: "tamu", c: { d: 1 } })); tandaiTamu("phase_2a_inventory");
    const [x, y] = await Promise.all([bacaFase("phase_2a_inventory", "u1"), bacaFase("phase_2a_inventory", "u1")]);
    expect(x.data?.data).toEqual({ a: "akun", b: "tamu", c: { d: 1 } }); expect(y).toEqual(x);
    expect((await bacaFase("phase_2a_inventory", "u2")).data).toBeNull();
  });
  it("isian orang sebelumnya di perangkat bersama tidak terbawa", async () => {
    localStorage.setItem(KUNCI_TAMU.phase_2a_inventory, JSON.stringify({ a: "orang lain" }));
    expect((await bacaFase("phase_2a_inventory", "u1")).data).toBeNull();
  });
  it("melengkapi sampai ke dalam", () => { expect(lengkapi({ alur: { lihat: "", bekal: ["x"] } }, { alur: { lihat: "sumur", bekal: ["y"] } })).toEqual({ alur: { lihat: "sumur", bekal: ["x"] } }); });
});
