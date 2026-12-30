// Satu hal yang diambil dari halaman bacaan. Hanya satu, hanya di perangkat ini; mengambil yang baru mengganti yang lama.
export interface Hal { h: string; t: string }
const LS = "sulu_hal";
export const ambilHal = (h: string, t: string) => { try { localStorage.setItem(LS, JSON.stringify({ h, t })); return true; } catch { return false; } };
export const lepasHal = () => { try { localStorage.removeItem(LS); } catch { /* abaikan */ } };
export function bacaHal(): Hal | null { try { const x = JSON.parse(localStorage.getItem(LS) ?? "null") as Hal | null; return x && typeof x.h === "string" && x.h ? { h: x.h, t: String(x.t ?? "") } : null; } catch { return null; } }
