// Penyimpanan peramban bisa tidak ada di dalam artifact; pakai pengganti di memori supaya aplikasi tetap jalan.
function pengganti(): Storage {
  const m = new Map<string, string>();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    clear: () => m.clear(),
  };
}
for (const nama of ["localStorage", "sessionStorage"] as const) {
  try { window[nama].setItem("percobaan.cek", "1"); window[nama].removeItem("percobaan.cek"); }
  catch { Object.defineProperty(window, nama, { value: pengganti(), configurable: true }); }
}

export function baca<T>(k: string): T | null {
  try { return JSON.parse(localStorage.getItem(k) ?? "null") as T | null; } catch { return null; }
}
export function tulis(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* penuh */ } }
