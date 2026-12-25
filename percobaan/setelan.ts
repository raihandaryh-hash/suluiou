// Setelan server untuk percobaan. Dimuat sebelum fungsi server, karena sebagian membacanya saat dimuat.
const SETELAN: Record<string, string> = {
  SUPABASE_URL: "https://percobaan.invalid", SUPABASE_ANON_KEY: "percobaan", SUPABASE_SERVICE_ROLE_KEY: "percobaan",
  ANTHROPIC_API_KEY: "percobaan", ANTHROPIC_BASE_URL: "https://ai.percobaan.invalid", SULU_KODE_RAHASIA_V1: "percobaan", SULU_AI_CACHE: "0",
  // AI di halaman ini lebih lambat menjawab daripada di server, jadi penilai tanda bahaya diberi waktu lebih panjang.
  SULU_KLASIFIKASI_MS: "25000",
};
Object.assign(globalThis, { Deno: { env: { get: (k: string) => SETELAN[k] } } });

export {};
