// Alat uji: tiruan kecil Supabase di memori (tabel, akun, tautan sekali pakai) untuk menjalankan kode fungsi yang sebenarnya
// tanpa jaringan dan tanpa database. Dipakai uji satu pintu dan halaman percobaan (percobaan/).
export type Baris = Record<string, unknown>;
export type Akun = { id: string; email: string; app_metadata: Baris; user_metadata: Baris; is_anonymous?: boolean };
type Hasil = { data: unknown; error: { message: string; code?: string } | null; count?: number };

export class DbPalsu {
  tabel: Record<string, Baris[]> = {};
  akun: Akun[] = [];
  token: Record<string, string> = {}; // token_hash → user id
  sandiDiganti: string[] = []; // user id yang sesinya diakhiri
  admin: string[] = [];
  /** Kolom yang harus unik, per tabel. */
  unik: Record<string, string[]> = { sulu_peserta: ["kode_hmac", "user_id_aktif"] };

  dari(nama: string) { return new Kueri(this, nama); }
}

class Kueri implements PromiseLike<Hasil> {
  private syarat: ((b: Baris) => boolean)[] = [];
  private mode: "baca" | "sisip" | "ubah" | "hapus" | "tambal" = "baca";
  private isi: Baris[] = [];
  private satu: "tidak" | "boleh_kosong" | "wajib" = "tidak";
  private konflik: string[] = [];
  private batas = Infinity;
  private urut: { kolom: string; naik: boolean } | null = null;
  constructor(private db: DbPalsu, private nama: string) {}
  select() { return this; }
  insert(b: Baris | Baris[]) { this.mode = "sisip"; this.isi = Array.isArray(b) ? b : [b]; return this; }
  update(b: Baris) { this.mode = "ubah"; this.isi = [b]; return this; }
  upsert(b: Baris | Baris[], o?: { onConflict?: string }) { this.mode = "tambal"; this.isi = Array.isArray(b) ? b : [b]; this.konflik = (o?.onConflict ?? "id").split(","); return this; }
  delete() { this.mode = "hapus"; return this; }
  eq(k: string, v: unknown) { this.syarat.push((b) => b[k] === v); return this; }
  neq(k: string, v: unknown) { this.syarat.push((b) => b[k] !== v); return this; }
  is(k: string, v: unknown) { this.syarat.push((b) => (b[k] ?? null) === v); return this; }
  in(k: string, v: unknown[]) { this.syarat.push((b) => v.includes(b[k])); return this; }
  ilike(k: string, v: string) { this.syarat.push((b) => String(b[k] ?? "").toLowerCase() === v.toLowerCase()); return this; }
  not(k: string, op: string, v: unknown) { this.syarat.push((b) => (op === "is" ? (b[k] ?? null) !== v : b[k] !== v)); return this; }
  gte(k: string, v: string | number) { this.syarat.push((b) => (b[k] as string | number) >= v); return this; }
  order(kolom: string, o?: { ascending?: boolean }) { this.urut = { kolom, naik: o?.ascending !== false }; return this; }
  limit(n: number) { this.batas = n; return this; }
  maybeSingle() { this.satu = "boleh_kosong"; return this; }
  single() { this.satu = "wajib"; return this; }

  private jalankan(): Hasil {
    const t = (this.db.tabel[this.nama] ??= []);
    const cocok = (b: Baris) => this.syarat.every((s) => s(b));
    let kena: Baris[] = [];
    if (this.mode === "sisip" || this.mode === "tambal") {
      for (const b of this.isi) {
        const lama = this.mode === "tambal" ? t.find((x) => this.konflik.every((k) => x[k] === b[k])) : undefined;
        if (lama) { Object.assign(lama, b); kena.push(lama); continue; }
        const baru: Baris = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...b };
        if ((this.db.unik[this.nama] ?? []).some((k) => baru[k] != null && t.some((x) => x[k] === baru[k]))) {
          return { data: null, error: { message: "duplicate key value", code: "23505" } };
        }
        t.push(baru); kena.push(baru);
      }
    } else {
      kena = t.filter(cocok);
      if (this.mode === "ubah") kena.forEach((b) => Object.assign(b, this.isi[0]));
      if (this.mode === "hapus") this.db.tabel[this.nama] = t.filter((b) => !cocok(b));
      if (this.urut) { const { kolom, naik } = this.urut; kena = [...kena].sort((a, b) => (String(a[kolom]) < String(b[kolom]) ? -1 : 1) * (naik ? 1 : -1)); }
    }
    kena = kena.slice(0, this.batas).map((b) => structuredClone(b));
    if (this.satu === "tidak") return { data: kena, error: null, count: kena.length };
    if (this.satu === "wajib" && !kena.length) return { data: null, error: { message: "tidak ada baris" } };
    return { data: kena[0] ?? null, error: null };
  }
  then<A = Hasil, B = never>(ok?: ((v: Hasil) => A | PromiseLike<A>) | null, gagal?: ((e: unknown) => B | PromiseLike<B>) | null): Promise<A | B> {
    return Promise.resolve().then(() => this.jalankan()).then(ok, gagal);
  }
}

/** Klien layanan (service role) di atas DbPalsu, sebatas yang dipakai fungsi server Sulu. */
export function klienLayananPalsu(db: DbPalsu, rpc: (n: string, a: Baris) => unknown = () => true) {
  const cari = (id: string) => db.akun.find((a) => a.id === id) ?? null;
  return {
    from: (n: string) => db.dari(n),
    rpc: async (n: string, a: unknown) => {
      const args = (a ?? {}) as Baris;
      if (n === "is_admin") return { data: db.admin.includes(String(args._user_id)), error: null };
      return { data: rpc(n, args), error: null };
    },
    auth: {
      getUser: async (token: string) => {
        const u = cari(token.replace(/^sesi:/, ""));
        return u && token.startsWith("sesi:") ? { data: { user: structuredClone(u) }, error: null } : { data: { user: null }, error: { message: "tidak sah" } };
      },
      admin: {
        createUser: async (p: Partial<Akun>) => {
          if (db.akun.some((a) => a.email === p.email)) return { data: { user: null }, error: { message: "sudah terdaftar", code: "email_exists" } };
          const u: Akun = { id: crypto.randomUUID(), email: p.email!, app_metadata: p.app_metadata ?? {}, user_metadata: p.user_metadata ?? {} };
          db.akun.push(u);
          return { data: { user: structuredClone(u) }, error: null };
        },
        getUserById: async (id: string) => ({ data: { user: structuredClone(cari(id)) }, error: null }),
        updateUserById: async (id: string, p: Baris) => {
          const u = cari(id);
          if (!u) return { data: { user: null }, error: { message: "tidak ada" } };
          if (p.app_metadata) u.app_metadata = p.app_metadata as Baris;
          if (p.password) db.sandiDiganti.push(id);
          return { data: { user: structuredClone(u) }, error: null };
        },
        generateLink: async ({ email }: { email: string }) => {
          const u = db.akun.find((a) => a.email === email);
          if (!u) return { data: { user: null, properties: null }, error: { message: "tidak ada" } };
          const t = crypto.randomUUID();
          db.token[t] = u.id;
          return { data: { user: structuredClone(u), properties: { hashed_token: t } }, error: null };
        },
      },
    },
  };
}
