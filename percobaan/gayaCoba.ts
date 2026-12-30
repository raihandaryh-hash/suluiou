// Hanya untuk halaman percobaan: mencoba beberapa gaya gambar di kampung yang sama, supaya bisa dibandingkan dengan mata.
import { U } from "@/kampung/cahaya";
export const GAYA_COBA = ["Yang sekarang", "Batik tulis", "Lukisan kaca", "Cat air", "Cetak saring", "Batik pesisir"];
export function pakaiGaya(n: number) { U.uRupa.value = n; U.uGaris.value.setHex([0x22304a, 0x4a2412, 0x141018, 0x22304a, 0x0d3b40, 0x3b1420][n]); }
