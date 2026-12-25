// "Saya gak bisa apa-apa" ditulis di kolom kelebihan bukan kelebihan. Kalimat seperti itu tidak boleh kembali ke pemiliknya
// sebagai bekal atau sampai ke lembar orang tua; sisanya (mis. "...tapi sering masak buat adik") tetap dipakai.
const TIDAK = String.raw`(?:nggak|ngga|enggak|engga|gak|ga|gk|tidak|tdk|tak|ndak|belum|blm)`;
const PENDEK = String.raw`(?:saya|aku|sy|gw|gue|kayak(?:nya)?|ky(?:k|ak)?nya|mungkin|jujur|sih|kok|emang|memang|deh|ya|juga|apa[-\s]?apa|apa2|apa\s?pun|sama sekali|apa|yang|yg|lagi|rasanya|di diriku|dari diriku)`;
const POLA = [
  // "gak bisa apa-apa", "tidak punya kelebihan apa pun"
  new RegExp(`(?<!\\p{L})${TIDAK}\\s+(?:bisa|punya|ada|jago|pinter|pintar|tau|tahu|paham|berguna|berbakat)(?:\\s+\\p{L}+){0,2}\\s+(?:apa[-\\s]?apa|apa2|apa\\s?pun)(?!\\p{L})`, "iu"),
  new RegExp(`(?<!\\p{L})${TIDAK}\\s+(?:punya|ada|berguna|berbakat|pinter|pintar)\\s*(?:kelebihan|bakat|keahlian|kemampuan|yang istimewa|yg istimewa)?$`, "iu"),
  // Jawaban kosong: "gak ada kyknya", "belum tahu", "bingung", "-"
  new RegExp(`^(?:${PENDEK}\\s+)*(?:${TIDAK}(?:\\s+(?:ada|punya|tau|tahu|pernah|bisa))?|gada|gatau|gaada|bingung|entah(?:lah)?|kosong|nihil|biasa\\s+(?:aja|saja)|(?:orang|anak)\\s+biasa(?:\\s+(?:aja|saja))?)(?:\\s+${PENDEK})*$`, "iu"),
  /^[\p{L}\p{N}]{0,2}$/u,
];
const rapi = (s: string) => s.replace(/^[\s,.;:!?…-]+|[\s,;:…-]+$/g, "");

/** Isi tanpa kalimat yang merendahkan diri; "" bila tidak ada yang tersisa. Tulisan tanpa kalimat seperti itu kembali utuh. */
export function tanpaMerendah(teks: string): string {
  const utuh = teks.trim();
  const klausa = utuh.split(/(?<=[.!?…])\s+|\n+|[,;]?\s+(?=(?:tapi|tetapi|cuma|cuman)(?!\p{L}))/iu);
  const sisa = klausa.filter((k) => {
    const isi = rapi(k).replace(/^(?:tapi|tetapi|cuma|cuman)\s+/iu, "").replace(/[.!?]+$/, "").trim();
    return !POLA.some((p) => p.test(isi));
  });
  if (sisa.length === klausa.length) return utuh;
  return rapi(sisa.join(" ").replace(/^(?:tapi|tetapi|cuma|cuman)\s+/iu, ""));
}
