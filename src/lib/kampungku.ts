// Kampungku: kampung siswa mengingat yang sungguh ia kerjakan. Janji menjadi tanda, perbuatan menjadi bangunan, dan skill tumbuh di kebunnya.
import { NODES } from "@/data/skillMapContent";
import { SUKA, WAJAH, type IdSuka, type IdWajah } from "@/data/seratusContent";
import { hadang, lalu, peduli, type Catatan } from "@/lib/kisah";
import { selesai, type Kebaikan } from "@/lib/obor";
import type { Peduli } from "@/lib/seratus";
import { RUPA, type Rupa } from "@/kampung/rupa";

export const SKILL = NODES.filter((n) => n.layer < 3).map((n) => n.id);
export const RUPA_SUKA: Record<IdSuka, Rupa> = { ngobrol: "saung", gambar: "mural", ngoprek: "bengkel", jualan: "lapak", hitung: "papan", ajar: "kelas", alam: "kebun", kumpul: "panggung" };
export const rupaPeduli = (p: Peduli): Rupa => ((RUPA as readonly string[]).includes(p.r ?? "") ? (p.r as Rupa) : RUPA_SUKA[p.s]);

/** Perbuatan yang lahir dari satu janji: yang ditandai dari kampung, atau kebaikan sejenis di Obor sesudah janjinya. */
export const buah = (p: Peduli, O: Kebaikan[]) => selesai(O).filter((k) => k.hasil !== "belum" && (k.id.startsWith("janji-") ? k.id.startsWith(`janji-${p.w}-`) : p.w !== "lain" && k.berat === WAJAH[p.w].berat && k.d >= p.d));
export const tahapDari = (n: number) => (n === 0 ? 0 : n < 4 ? 1 : 2);
export interface Nyata { w: IdWajah | "lain"; rupa: Rupa; tahap: number }
export const nyata = (K: Catatan[], O: Kebaikan[]): Nyata[] => peduli(K).map((p) => ({ w: p.w, rupa: rupaPeduli(p), tahap: tahapDari(buah(p, O).length) }));
/** Janji yang belum dikerjakan; yang terbaru lebih dulu. Janji baru untuk orang yang sama tetap janji baru. */
export const janji = (K: Catatan[], O: Kebaikan[]) => peduli(K).filter((p) => !buah(p, O).some((k) => !k.id.startsWith("janji-") || k.aksi === p.k)).at(-1) ?? null;
/** Yang sudah dikerjakan menurut urutan waktunya, untuk diputar sebagai kisah. */
export const riwayat = (K: Catatan[], O: Kebaikan[]) => peduli(K).flatMap((p) => buah(p, O).map((k) => ({ d: k.selesai ?? k.d, id: k.id, w: p.w, aksi: k.aksi, cerita: k.cerita ?? "" }))).filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).sort((a, b) => a.d.localeCompare(b.d) || a.id.localeCompare(b.id));

/** Berapa kali tiap skill sungguh dipakai. Hanya dihitung dari yang dikerjakan, tanpa penilaian diri. */
export function hitungSkill(K: Catatan[], O: Kebaikan[]): Record<string, number> {
  const n: Record<string, number> = {}, naik = (id: string) => { if (SKILL.includes(id)) n[id] = (n[id] ?? 0) + 1; };
  for (const p of peduli(K)) for (let i = 0; i < buah(p, O).length; i++) SUKA[p.s].peta.forEach(naik);
  for (const k of selesai(O)) { naik("empati"); if (k.hasil !== "ringan") naik("resiliensi"); }
  for (const h of hadang(K)) if (h.hasil) { naik("resiliensi"); if (h.cerita) naik("metakognisi"); }
  if (lalu(K).length) naik("kesadaran-diri");
  return n;
}
export const tinggiSkill = (n = 0) => (n === 0 ? 0 : n === 1 ? 1 : n < 4 ? 2 : 3);

const KATA: Array<[IdSuka, RegExp]> = [
  ["ngoprek", /bongkar|ngoprek|motor|mesin|listrik|servis|coding|koding|program|aplikasi|robot|komputer|elektronik|rakit|bengkel|game/i], ["gambar", /gambar|desain|foto|video|edit|musik|lagu|nyanyi|tulis|cerita|puisi|film|konten|menari|seni|kaligrafi/i],
  ["jualan", /jual|dagang|bisnis|usaha|uang|warung/i], ["hitung", /hitung|matematika|data|catur|teka|angka|sains|kimia|fisika|riset/i], ["ajar", /ajar|ngaji|guru|baca|buku|anak kecil|hafal|bahasa/i],
  ["alam", /masak|kebun|tanam|ikan|mancing|ternak|kucing|hewan|sawah|laut|gunung|kue|jahit/i], ["kumpul", /kumpul|acara|organisasi|osis|futsal|bola|voli|olahraga|lari|silat|pramuka|panitia|tim/i],
];
export const tebakSuka = (s: string): IdSuka => KATA.find(([, r]) => r.test(s))?.[0] ?? "ngobrol";
