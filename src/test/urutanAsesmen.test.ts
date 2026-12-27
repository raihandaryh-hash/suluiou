// INTENT_KANON butir 4: asesmen tidak pernah menjadi pintu pertama, juga saat semua sakelarnya menyala.
import { describe, it, expect, vi } from "vitest";

const isi = vi.hoisted(() => ({ progres: null as unknown }));
vi.mock("@/lib/aksesAsesmen", () => ({ asesmenTerbukaAsync: async () => true, asesmenTerbuka: () => true }));
vi.mock("@/lib/perangkat", async (asli) => ({ ...(await asli<object>()), bolehSimpan: async () => true, unggahPerangkatKeAkun: async () => {} }));
vi.mock("@/integrations/supabase/client", () => {
  const rantai = (tabel: string) => {
    const r: Record<string, unknown> = {};
    for (const m of ["select", "not", "is", "eq", "limit", "order", "or", "in"]) r[m] = () => r;
    r.maybeSingle = async () => ({ data: tabel === "assessment_progress" ? isi.progres : null, error: null });
    r.single = r.maybeSingle;
    return r;
  };
  return { supabase: { from: rantai, rpc: async () => ({ data: true, error: null }), auth: { getSession: async () => ({ data: { session: null } }), getUser: async () => ({ data: { user: null } }) } } };
});

import { routeAfterAuth } from "@/lib/authRouter";
import { SPINE_B_AWAL } from "@/data/flags";

const sesi = { kind: "google", userId: "u1", email: "a@b.c", displayName: null, classId: "k1", className: null } as const;

describe("urutan asesmen", () => {
  it("orang yang baru masuk mendarat di penjelajahan, bukan asesmen", async () => {
    isi.progres = null;
    expect(await routeAfterAuth({ ...sesi })).toBe(SPINE_B_AWAL);
  });
  it("yang sudah memulai asesmen bisa melanjutkan", async () => {
    isi.progres = { consent_given: false, class_id: null, student_profile: { province: "a", familyBackground: "a", learningStyle: "a", careerCertainty: "a", contributionGoal: "a", educationPlan: "a" } };
    expect(await routeAfterAuth({ ...sesi })).toBe("/consent");
  });
});
