// Di halaman percobaan, tautan yang dibagikan tidak bisa dibuka orang lain. Tautan terakhir disimpan supaya bilah di atas
// bisa memperagakan penerimanya: orang tua, Guru BK, lalu siswa yang menerima jawabannya.
import { buka } from "@/lib/lingkar";
import { bukaRantai } from "@/lib/obor";
import { bukaPanggilan } from "@/lib/kisah";
import { tulis } from "./simpanan";

export const kunciTautan = (untuk: string) => `percobaan.tautan.${untuk}`;
export const alamatSitus = (jalur = "") => `https://suluiou.lovable.app${jalur}`;
export function alamatBagi(jalur: string, isi: string): string {
  void bukaRantai(isi).then((x) => { if (x) tulis(kunciTautan("obor"), `${jalur}#${isi}`); });
  void bukaPanggilan(isi).then((x) => { if (x) tulis(kunciTautan("panggil"), `${jalur}#${isi}`); });
  void buka(isi).then((x) => { if (x) tulis(kunciTautan(x.j === "jawab" ? "jawaban" : x.m ? "cermin" : x.u), `${jalur}#${isi}`); });
  return `${alamatSitus(jalur)}#${isi}`;
}
