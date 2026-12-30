import "@fontsource/young-serif/latin-400.css"; import "@fontsource-variable/figtree/wght.css"; import "./gaya.css";
import { padang } from "./padang";
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!; let henti = padang($("#padang") as unknown as HTMLCanvasElement), buang: (() => void) | null = null, muatan: Promise<typeof import("./papan")> | null = null;
const siapkan = () => (muatan ??= import("./papan")); setTimeout(siapkan, 1200); const tunggu = (n: number) => new Promise((r) => setTimeout(r, n));
async function masuk() { const M = siapkan(); $("#ufuk").classList.add("pergi"); await tunggu(500); $("#kabut").classList.add("ya"); const m = await M; await tunggu(850); $("#ufuk").hidden = true; henti(); $("#papan").hidden = false; buang = await m.mulai($("#layar"), pulang); $("#kabut").classList.remove("ya"); }
async function pulang() { $("#kabut").classList.add("ya"); await tunggu(900); buang?.(); buang = null; $("#papan").hidden = true; const u = $("#ufuk"); u.hidden = false; henti = padang($("#padang") as unknown as HTMLCanvasElement); void u.offsetWidth; u.classList.remove("pergi"); $("#kabut").classList.remove("ya"); }
$("#mulai").addEventListener("click", () => void masuk()); $("#pulang").addEventListener("click", () => void pulang()); (window as unknown as { masuk: () => void }).masuk = masuk;
