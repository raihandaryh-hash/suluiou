// Satu gambar dari dunia kampung, untuk tombol dan daftar.
import alamat from "./dunia.png";
import LETAK from "./dunia.json";
const L = LETAK as unknown as Record<string, [number, number, number, number, number, number]>;
export default function Gambar({ g, k = 2, className, nama }: { g: string; k?: number; className?: string; nama?: string }) {
  const q = L[g]; if (!q) return null; const [x, y, w, h] = q;
  return <span role={nama ? "img" : undefined} aria-label={nama} aria-hidden={nama ? undefined : true} className={className} style={{ display: "inline-block", position: "relative", overflow: "hidden", width: w * k, height: h * k, flexShrink: 0 }}><img src={alamat} alt="" draggable={false} style={{ position: "absolute", left: -x * k, top: -y * k, width: 1024 * k, maxWidth: "none", imageRendering: "pixelated" }} /></span>;
}
