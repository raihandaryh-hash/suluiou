// Rantai tiga puluh hari. Tersimpan sebagai teks datar di isian Rencana Aksi, jadi ikut akun tanpa tabel baru. Terlewat tidak memutus rantai.
export type Isian = Record<string, string>;
export interface Titik { d: string; keadaan: "sudah" | "lewat" | "kini" | "nanti" }
const H = 864e5, U = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)), I = (t: number) => new Date(t).toISOString().slice(0, 10), sah = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const tambahHari = (d: string, n: number) => I(U(d) + n * H);
export const langkahRitme = (f: Isian) => (f.r30_ritme === "pekan" ? 7 : 1);
const rapi = (s = "") => s.trim().replace(/[.!]+$/, "").replace(/\s+/g, " ");
const kecil = (s: string) => (/^[A-Z][a-z]/.test(s) && !/^(Al|Bu|Pak|Kak|Bang|Mang|Kang)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** Satu kalimat dari potongannya; kosong bila belum ada yang dikerjakan. */
export function kalimatRencana(f: Isian): string {
  const kapan = rapi(f.r30_kapan), apa = kecil(rapi(f.r30_apa)).replace(/^aku (akan|mau) /, ""), halang = kecil(rapi(f.r30_halang)), kalau = kecil(rapi(f.r30_kalau)).replace(/^aku (akan|mau) /, "");
  if (!apa) return "";
  return `${kapan ? `Setiap ${kapan.replace(/^(setiap|tiap) /i, "")}, aku akan` : "Aku akan"} ${apa}.${halang && kalau ? ` Kalau ${halang.replace(/^kalau /, "")}, aku akan ${kalau}.` : ""}`;
}
export const hariTandai = (f: Isian): string[] => [...new Set((f.r30_hari ?? "").split(",").filter(sah))].sort();
export function rantai(f: Isian, kini: string): Titik[] {
  if (!sah(f.r30_mulai)) return [];
  const n = langkahRitme(f), S = hariTandai(f);
  return Array.from({ length: n === 7 ? 5 : 30 }, (_, i) => { const d = tambahHari(f.r30_mulai, i * n), z = tambahHari(d, n); return { d, keadaan: S.some((s) => s >= d && s < z) ? "sudah" : kini >= z ? "lewat" : kini >= d ? "kini" : "nanti" }; });
}
/** Menandai atau membatalkan satu titik. Titik yang belum tiba tidak bisa ditandai. */
export function tandai(f: Isian, d: string, kini: string): Isian {
  const R = rantai(f, kini), t = R.find((x) => x.d === d); if (!t || t.keadaan === "nanti") return f;
  const z = tambahHari(d, langkahRitme(f)), S = hariTandai(f);
  return { ...f, r30_hari: (t.keadaan === "sudah" ? S.filter((s) => s < d || s >= z) : [...S, kini >= d && kini < z ? kini : d]).join(",") };
}
export interface Keadaan30 { ke: number; jumlah: number; kini: Titik | null; lewat: number; tamat: boolean }
export function keadaan30(f: Isian, kini: string): Keadaan30 | null {
  const R = rantai(f, kini); if (!R.length) return null;
  const tiba = R.filter((x) => x.d <= kini), n = langkahRitme(f), tamat = kini >= tambahHari(R[R.length - 1].d, n), k = tamat ? null : tiba.at(-1) ?? null;
  let lewat = 0; for (let i = tiba.length - (tamat ? 1 : 2); i >= 0 && tiba[i].keadaan === "lewat"; i--) lewat++;
  return { ke: tiba.length, jumlah: R.filter((x) => x.keadaan === "sudah").length, kini: k, lewat, tamat };
}
/** Satu baris bukti untuk Proposal Diri dan lembar yang dibaca orang tua. Hanya bila sudah pernah dikerjakan. */
export function buktiRantai(f: Isian, kini: string): string {
  const k = keadaan30(f, kini), apa = kecil(rapi(f.r30_apa)); if (!k?.jumlah || !apa) return "";
  return `${apa[0].toUpperCase()}${apa.slice(1)}: sudah ${k.jumlah} kali dalam ${k.ke} ${langkahRitme(f) === 7 ? "pekan" : "hari"}.`;
}
export const ics = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Baris kalender dilipat tiap 73 bita, sesuai RFC 5545. */
export const lipat = (s: string) => { const o: string[] = []; let b = "", n = 0; for (const c of s) { const w = new TextEncoder().encode(c).length; if (n + w > 73) { o.push(b); b = " "; n = 1; } b += c; n += w; } return [...o, b].join("\r\n"); };
export function kalender(f: Isian): string {
  if (!sah(f.r30_mulai) || !rapi(f.r30_apa)) return "";
  const j = /^\d{2}:\d{2}$/.test(f.r30_jam ?? "") ? f.r30_jam.replace(":", "") : "1900", d = f.r30_mulai.replace(/-/g, ""), n = langkahRitme(f), apa = rapi(f.r30_apa), akhir = tambahHari(f.r30_mulai, n === 7 ? 35 : 30).replace(/-/g, "");
  const acara = (id: string, tgl: string, judul: string, isi: string, ulang: string) => ["BEGIN:VEVENT", `UID:${id}-${d}@sulu`, `DTSTAMP:${d}T000000Z`, `DTSTART:${tgl}T${j}00`, "DURATION:PT15M", ...(ulang ? [ulang] : []), `SUMMARY:${ics(judul)}`, `DESCRIPTION:${ics(isi)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${ics(judul)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"];
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sulu//Rencana 30 hari//ID", "CALSCALE:GREGORIAN", ...acara("langkah", d, apa, kalimatRencana(f), n === 7 ? "RRULE:FREQ=WEEKLY;COUNT=5" : "RRULE:FREQ=DAILY;COUNT=30"), ...acara("tinjau", akhir, "Lihat lagi rencana 30 harimu", "Buka Rencana di Sulu, lihat apa yang berubah.", ""), "END:VCALENDAR"].map(lipat).join("\r\n") + "\r\n";
}
