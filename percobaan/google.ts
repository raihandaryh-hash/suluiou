// "Masuk dengan Google" di percobaan: akun baru tanpa nama asli, supaya jalur orang yang datang sendiri bisa dicoba.
import { masukSebagai } from "./klien";
import { muatUlangKe } from "./ruter";
import { db, simpanDb } from "./server";

export const lovable = {
  auth: {
    signInWithOAuth: async () => {
      const a = { id: crypto.randomUUID(), email: "contoh@percobaan.invalid", app_metadata: {}, user_metadata: { full_name: "Akun contoh" } };
      db.akun.push(a);
      simpanDb();
      masukSebagai(a);
      setTimeout(() => muatUlangKe("/login"), 300);
      return { redirected: true, error: null };
    },
  },
};
