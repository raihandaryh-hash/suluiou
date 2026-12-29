/** Gaya rumah per provinsi dan bentang desa. Dipisah dari gambarnya supaya bisa dibaca tanpa memuat mesin 3D. */
export type Gaya = "biasa" | "gonjong" | "joglo" | "julang" | "panggung" | "honai" | "menara";
const PER_PROV: Record<string, Gaya> = { 13: "gonjong", 32: "julang", 36: "julang", 33: "joglo", 34: "joglo", 35: "joglo", 53: "menara", 91: "honai", 92: "honai", 94: "honai", 95: "honai", 96: "honai", 97: "honai", 51: "biasa", 52: "biasa", 31: "biasa" };
export const gayaDari = (kode: string | null): Gaya => (kode ? PER_PROV[kode.slice(0, 2)] ?? "panggung" : "biasa");
export interface Bentang { gaya: Gaya; pesisir: boolean; kota: boolean; balai: boolean }
