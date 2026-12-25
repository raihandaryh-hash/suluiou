// Satu pintu, sisi layar: kode pribadi, kode kelas, dan tautan ?kode= tidak pernah tertukar; antre tidak menggagalkan masuk.
import { beforeEach, describe, expect, it, vi } from "vitest";

const palsu = vi.hoisted(() => ({ invoke: vi.fn(), verifyOtp: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: palsu.invoke }, auth: { verifyOtp: palsu.verifyOtp } } }));

import { jenisKode, masukDenganKode, rapikanKode, sesiDariAkun } from "@/lib/masukKode";
import { ambilKodePribadi, captureClassCodeFromUrl, getPendingClassCode } from "@/lib/pendingClassCode";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); });

describe("satu pintu", () => {
  it("membedakan kode pribadi dan kode kelas dari panjangnya", () => {
    expect(jenisKode(rapikanKode("abcd 2345"))).toBe("pribadi");
    expect([jenisKode("ABCD"), jenisKode("ABCDEF"), jenisKode("ABCDE")]).toEqual(["kelas", "kelas", "belum"]);
  });
  it("tautan ?kode= : 8 karakter jadi kode pribadi (sekali ambil), 4 atau 6 jadi kode kelas, dan alamat dibersihkan", () => {
    window.history.replaceState({}, "", "/?kode=abcd2345");
    captureClassCodeFromUrl();
    expect([getPendingClassCode(), ambilKodePribadi(), ambilKodePribadi(), window.location.search]).toEqual([null, "ABCD2345", null, ""]);
    window.history.replaceState({}, "", "/?kode=ABCDEF");
    captureClassCodeFromUrl();
    expect([getPendingClassCode(), ambilKodePribadi()]).toEqual(["ABCDEF", null]);
  });
  it("satu kelas masuk bersamaan: penukaran yang ditolak karena antre dicoba lagi dengan token yang sama", async () => {
    vi.useFakeTimers();
    palsu.invoke.mockResolvedValue({ data: { token_hash: "t1" }, error: null });
    palsu.verifyOtp.mockResolvedValueOnce({ data: {}, error: { status: 429 } })
      .mockResolvedValueOnce({ data: { user: { id: "u1" }, session: {} }, error: null });
    const antre = vi.fn();
    const janji = masukDenganKode("ABCD2345", antre);
    await vi.runAllTimersAsync();
    expect((await janji).user?.id).toBe("u1");
    expect(antre).toHaveBeenCalledTimes(1);
    expect(palsu.verifyOtp.mock.calls.map((c) => c[0].token_hash)).toEqual(["t1", "t1"]);
    vi.useRealTimers();
  });
  it("alasan dari server diteruskan; surel buatan tidak pernah tampil", async () => {
    palsu.invoke.mockResolvedValue({ data: null, error: { context: new Response(JSON.stringify({ galat: "kode_tidak_dikenal" }), { status: 404 }) } });
    expect(await masukDenganKode("ABCD2345")).toEqual({ user: null, galat: "kode_tidak_dikenal" });
    const s = sesiDariAkun({ id: "u", email: "kode-1@siswa.sulu.invalid", app_metadata: { masuk_lewat: "kode" }, user_metadata: { full_name: "Ani" } } as never);
    expect(s).toMatchObject({ email: "", displayName: "Ani", lewatKode: true });
  });
});
