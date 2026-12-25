// Pengganti klien Supabase untuk halaman percobaan, sebatas yang dipakai layar Sulu.
import type { Akun } from "../supabase/functions/_uji/db_palsu";
import { akunDariToken, db, panggilFungsi, simpanDb } from "./server";
import { baca, tulis } from "./simpanan";

const KUNCI = "percobaan.sesi";
type Sesi = { access_token: string; user: Akun };
type Pendengar = (peristiwa: string, sesi: Sesi | null) => void;
const pendengar = new Set<Pendengar>();

const sesi = (): Sesi | null => {
  const t = baca<string>(KUNCI);
  const user = t ? akunDariToken(t) : null;
  return user ? { access_token: t!, user: structuredClone(user) } : null;
};
const kabari = (peristiwa: string) => { const s = sesi(); pendengar.forEach((f) => f(peristiwa, s)); };
const boleh = () => { const m = sesi()?.user.app_metadata; return m?.masuk_lewat === "kode" || m?.dewasa === true; };

export function masukSebagai(a: Akun) { tulis(KUNCI, `sesi:${a.id}`); kabari("SIGNED_IN"); }

export const supabase = {
  auth: {
    getSession: async () => ({ data: { session: sesi() }, error: null }),
    getUser: async () => ({ data: { user: sesi()?.user ?? null }, error: null }),
    refreshSession: async () => { kabari("TOKEN_REFRESHED"); return { data: { session: sesi() }, error: null }; },
    setSession: async () => ({ data: { session: sesi() }, error: null }),
    onAuthStateChange: (f: Pendengar) => {
      pendengar.add(f);
      queueMicrotask(() => f("INITIAL_SESSION", sesi()));
      return { data: { subscription: { unsubscribe: () => pendengar.delete(f) } } };
    },
    verifyOtp: async ({ token_hash }: { token_hash: string }) => {
      const a = db.akun.find((x) => x.id === db.token[token_hash]);
      if (!a) return { data: { user: null, session: null }, error: { status: 403, message: "tidak sah" } };
      delete db.token[token_hash];
      masukSebagai(a);
      return { data: { user: structuredClone(a), session: sesi() }, error: null };
    },
    updateUser: async ({ data }: { data: Record<string, unknown> }) => {
      const a = db.akun.find((x) => x.id === sesi()?.user.id);
      if (a) { Object.assign(a.user_metadata, data); simpanDb(); kabari("USER_UPDATED"); }
      return { data: { user: a ?? null }, error: null };
    },
    signOut: async () => { tulis(KUNCI, null); kabari("SIGNED_OUT"); return { error: null }; },
  },
  from: (tabel: string) => {
    const k = db.dari(tabel);
    // Disimpan sebelum pemanggil diberi tahu "berhasil", seperti server sungguhan: muat ulang sesudah itu tidak menghilangkannya.
    const jawab = k.then.bind(k);
    k.then = ((ya, tidak) => jawab((r) => { simpanDb(); return r; }).then(ya, tidak)) as typeof k.then;
    return k;
  },
  rpc: async (nama: string) => ({ data: nama.startsWith("boleh_simpan") ? boleh() : null, error: null }),
  functions: {
    invoke: async (nama: string, { body }: { body?: unknown } = {}) => {
      const r = await panggilFungsi(nama, body, sesi()?.access_token);
      if (!r.ok) return { data: null, error: { message: String(r.status), context: r } };
      return { data: await r.json(), error: null };
    },
  },
};
