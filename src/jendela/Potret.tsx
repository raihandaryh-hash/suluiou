// Satu gambar dari atlas kisah, untuk halaman biasa.
import alamat from "./kisah.png";
import LETAK from "./kisah.json";
const L = LETAK as unknown as Record<string, [number, number, number, number, number, number]>;
export default function Potret({ g, k = 2, className }: { g: string; k?: number; className?: string }) { const q = L[g]; if (!q) return null; return <span aria-hidden className={className} style={{ display: "inline-block", position: "relative", overflow: "hidden", width: q[2] * k, height: q[3] * k, flexShrink: 0 }}><img src={alamat} alt="" draggable={false} style={{ position: "absolute", left: -q[0] * k, top: -q[1] * k, width: 512 * k, maxWidth: "none", imageRendering: "pixelated" }} /></span>; }
