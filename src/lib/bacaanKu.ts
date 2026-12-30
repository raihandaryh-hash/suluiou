import { bacaHal } from "@/lib/hal";
import { bacaKakak } from "@/lib/kakak";
import { bacaLangkah, type Bacaan } from "@/lib/langkahku";
import { bacaBuku } from "@/lib/lingkar";
import { hariIni } from "@/lib/penanggalan";
import { muatPerjalanan } from "@/lib/proposalDiri";
import { bacaTempat } from "@/lib/tempat";
/** Mengumpulkan semua catatan, lalu memilih satu langkah. */
export const bacaanKu = async (uid: string | null): Promise<Bacaan | null> => bacaLangkah({ m: await muatPerjalanan(uid), kini: hariIni(), hal: bacaHal(), desa: Boolean(bacaTempat()), guru: bacaBuku(), kakak: bacaKakak() });
