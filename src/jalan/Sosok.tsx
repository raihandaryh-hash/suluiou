// Orang atau tempat dari jalan kampung, dipakai di halaman biasa supaya orangnya sama di mana-mana.
import alamat from "./gambar.png";
import LETAK from "./gambar.json";
const L = LETAK as unknown as Record<string, [number, number, number, number, number, number]>;
export default function Sosok({ g, k = 2, className, nama }: { g: string; k?: number; className?: string; nama?: string }) {
  const q = L[g]; if (!q) return null; const [x, y, w, h] = q;
  return <span role={nama ? "img" : undefined} aria-label={nama} aria-hidden={nama ? undefined : true} className={className} style={{ display: "inline-block", position: "relative", overflow: "hidden", width: w * k, height: h * k, flexShrink: 0 }}><img src={alamat} alt="" draggable={false} style={{ position: "absolute", left: -x * k, top: -y * k, width: 1024 * k, maxWidth: "none", imageRendering: "pixelated" }} /></span>;
}
