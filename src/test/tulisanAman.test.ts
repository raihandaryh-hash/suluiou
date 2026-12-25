// Temuan pemeriksa 25 Des 2026: "saya gak bisa apa-apa" tidak boleh kembali sebagai kelebihan, dan cerita tidak boleh rusak oleh samaran.
import { describe, expect, it } from "vitest";
import { tanpaMerendah } from "@/lib/tanpaMerendah";
import { bekalKenali, susunProposal } from "@/lib/proposalDiri";
import { Samaran } from "../../supabase/functions/_shared/samaran";
import { ARAHAN_TETAP, bacaMasukan, rapikanJawaban, susunPesan } from "../../supabase/functions/_shared/susunJalan";

describe("tanpaMerendah", () => {
  it.each(["saya gak bisa apa2", "gak ada kyknya", "Saya tidak punya kelebihan apa-apa.", "nggak tahu", "bingung", "-", "belum ada", "biasa aja", "aku gak punya bakat", "gada", "gak ada", "saya gak bisa apa-apa, bingung"])(
    "%s bukan kelebihan", (t) => expect(tanpaMerendah(t)).toBe(""));
  it.each(["Saya tidak bisa diam kalau lihat orang susah", "Aku gak pernah telat bantu ibu", "sering bantu paman jualan", "Saya tidak minta apa-apa waktu membantu", "bisa masak", "tidak ada tetangga yang tidak kukenal"])(
    "%s tetap utuh", (t) => expect(tanpaMerendah(t)).toBe(t));
  it("sisa yang berisi tetap dipakai", () => {
    expect(tanpaMerendah("saya gak bisa apa2 tapi sering masak buat adik")).toBe("sering masak buat adik");
    expect(tanpaMerendah("Gak ada. Paling jaga warung.")).toBe("Paling jaga warung.");
  });
});

describe("bekal dari Kenali Dirimu", () => {
  const m = { a: { ach_q1: "gak ada kyknya", d2_q1: "saya gak bisa apa2", d2_q2: "katanya aku sabar" }, b: { selected: ["komunikasi"], pengalaman: { literasi_teknologi: "sesekali" } }, j: {}, r: {} };
  it("tidak memuat kalimat merendah maupun kompetensi yang baru ingin dikembangkan", () => expect(bekalKenali(m)).toEqual(["katanya aku sabar"]));
  it("lembar orang tua tidak memuat kalimat merendah", () => expect(JSON.stringify(susunProposal(m).diri)).not.toMatch(/gak bisa/));
});

describe("samaran tidak merusak cerita", () => {
  it.each(["dr kelas 2 smp aku bantu ibu", "kak sy gak pede", "kak kelas berapa boleh ikut", "airnya dr rumah tetangga"])("%s", (t) => expect(new Samaran(t).samarkan(t)).toBe(t));
  it("nama orang tetap tersamar", () => {
    for (const t of ["kata dr Rina aku harus istirahat", "kata dr. rina begitu", "kak bima bilang boleh"]) expect(new Samaran(t).samarkan(t)).not.toMatch(/rina|bima/i);
  });
  it("arahan tetap apa adanya, data di sebelahnya tetap tersamar", () => {
    const { arahan, pesan } = susunPesan("lembar", bacaMasukan({ lihat: "Ibu Takut melihat sumur Bapak Mungkin kering, Bu Ratna juga", rumusan: "aku mau bikin sumur" }), true);
    const isi = pesan[0].parts[0].text, s = new Samaran(isi);
    s.biarkan(...ARAHAN_TETAP);
    expect(s.samarkan(arahan)).toBe(arahan);
    const hasil = s.samarkan(isi);
    expect(hasil).toContain("Ibu dan Bapak mungkin takut sekolahku terganggu");
    expect(hasil).not.toContain("Ratna");
    expect(s.buka(hasil)).toBe(isi);
  });
});

describe("kembali sesudah mencoba", () => {
  const isi = { lihat: "sumur kering", rumusan: "aku mau bikin sumur" };
  it("cerita sampai ke arahan jalan, dan hanya bila memang ada", () => {
    expect(susunPesan("jalan", bacaMasukan({ ...isi, dicoba: "Bu RT menolak" }), true).pesan[0].parts[0].text).toMatch(/tanggapan[\s\S]*Bu RT menolak/);
    expect(susunPesan("jalan", bacaMasukan(isi), true).pesan[0].parts[0].text).not.toContain("tanggapan");
  });
  it("jalan tanpa tanggapan tetap diterima", () => {
    const baris = [{ t: "tahap", waktu: "Minggu ini", jadi: "a" }, { t: "tahap", waktu: "Kelak", jadi: "b" }, { t: "langkah", lakukan: "c" }];
    expect(rapikanJawaban("jalan", baris)?.tanggapan).toBe("");
    expect(rapikanJawaban("jalan", [{ t: "tanggapan", teks: "Wajar." }, ...baris])?.tanggapan).toBe("Wajar.");
  });
});
