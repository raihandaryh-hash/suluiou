import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { gerbangAsesmen } from "../_shared/gerbang.ts";

const cors = { "Access-Control-Allow-Origin": "*" };
const bukanAdmin = async () => false;
const admin = async () => true;
const env = (m: Record<string, string>) => (k: string) => m[k];

Deno.test("gerbang asesmen: tertutup bawaan untuk semua akun", async () => {
  assertEquals((await gerbangAsesmen("x", cors, { userId: "u" }, env({}), bukanAdmin))?.status, 503);
});
Deno.test("gerbang asesmen: satu sakelar membuka untuk semua akun, siswa maupun dewasa", async () => {
  for (const usia of ["bawah18", "dewasa"]) {
    const siap = { usia, userId: "u" };
    assertEquals(await gerbangAsesmen("x", cors, siap, env({ SULU_ASESMEN_TERBUKA: "1" }), bukanAdmin), null);
  }
});
Deno.test("gerbang asesmen: admin lolos untuk peninjauan", async () => {
  assertEquals(await gerbangAsesmen("x", cors, { userId: "u" }, env({}), admin), null);
});
