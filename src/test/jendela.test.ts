import { describe, expect, it } from "vitest";
import { EROH, SUMBER_EROH } from "@/data/jendelaContent";
import { alurBaru, HARI, laku, rapikanAlur, type Alur, type Laku } from "@/jendela/alur";
import { anginBaru, BUTUH, lakuAngin, rapikanAngin, type LakuA } from "@/jendela/angin";
import { barisAngin, barisEroh as barisUntuk } from "@/jendela/baris";
import { ANGIN } from "@/data/jendelaContent";
import { HURUF, lakuRimba, rimbaBaru, sepertiDilihat, type LakuR } from "@/jendela/rimba";
import { SURAT_RIMBA } from "@/data/jendelaContent";
import { LETAK_GAMBAR } from "@/jendela/lukis";
import { datangDari } from "@/pages/Orangku";
const jalankan = (S: Alur, ...L: Laku[]) => L.reduce(laku, S), ulang = (l: Laku, n: number) => Array.from({ length: n }, () => l);
describe("Jendela: kisah Ma Eroh", () => {
  it("bisa dijalani sampai tamat, dan gelangnya hanya sekali diminta", () => {
    let S = jalankan(alurBaru(), "hutan"); expect(S.a).toBe("kampung");
    S = jalankan(S, "tetangga", "rumah", "suami", "keluar", "sawah", "hutan"); expect(S.a).toBe("hutan"); expect(laku(S, "curug").a).toBe("hutan");
    S = jalankan(S, "jamur", "jamur", "jamur", "curug", ...ulang("ketuk", 16)); expect(S.a).toBe("gelang"); expect(laku(S, "berangkat").a).toBe("gelang");
    S = jalankan(S, "gelang", "berangkat"); let n = S.hari; while (S.a === "tebing") { S = laku(S, "ketuk"); n++; } expect([S.a, n]).toEqual(["rt", HARI]);
    S = jalankan(S, ...ulang("tunjuk", 3), ...ulang("bareng", 16)); expect(S.a).toBe("air"); expect(jalankan(S, "rumahAir", "cangkul").a).toBe("akhir");
  });
  it("simpanan rusak tidak menjatuhkan kisah", () => { expect(rapikanAlur({ a: "x" })).toBeNull(); expect(rapikanAlur(null)).toBeNull(); expect(rapikanAlur({ ...alurBaru(), a: "tebing", hari: 900 })?.hari).toBe(HARI); });
  it("kutipan selalu menyebut siapa yang mengatakannya, dan sumbernya terbuka", () => {
    const B = [...Object.values(EROH.tebing), ...Object.values(EROH.rumah), ...Object.values(EROH.kampung)]; for (const b of B) if (b.t.includes("“")) expect("oleh" in b && b.oleh).toBeTruthy(); for (const [, u] of SUMBER_EROH) expect(u).toMatch(/^https:/);
    expect(barisUntuk({ ...alurBaru(), a: "tebing", hari: 21 }, "ketuk")?.t).toBe(EROH.tebing[21].t);
  });
});
describe("Jendela: William Kamkwamba", () => {
  const J = (S = anginBaru(), ...L: LakuA[]) => L.reduce(lakuAngin, S);
  it("dijalani sampai tamat; benda yang salah tidak menghukum dan tidak menghentikan", () => {
    let S = J(anginBaru(), "pustaka"); expect(S.a).toBe("rumah"); S = J(S, "makan", "sekolah", "pustaka", "bawa"); expect(S.a).toBe("rak"); S = J(S, "buku2", "bawa"); expect(S.a).toBe("barang");
    S = J(S, "coba_ban"); expect([S.dapat, S.salah]).toEqual([0, "ban"]); expect(barisAngin(S, "coba_ban")?.t).toBe(ANGIN.salah.ban); S = J(S, ...BUTUH.map((b): LakuA => `coba_${b}`)); expect(S.a).toBe("menara"); expect(lakuAngin(S, "sambung")).toBe(S);
    expect(J(S, "pasang", "pasang", "pasang", "pasang", "pasang", "sambung", "pagi", "hariini", "hp").a).toBe("akhir"); expect(rapikanAngin({ a: 1 })).toBeNull();
  });
  it("tiap tindakan punya nama tombol", () => { for (const b of [...BUTUH, "ban", "panci", "radio"]) expect(ANGIN.aksi[`coba_${b}`] && ANGIN.salah[b]).toBeTruthy(); expect(ANGIN.butuh.length).toBe(BUTUH.length); });
});
describe("Orang-orangku", () => it("satu orang satu kali, dan yang belum berhasil tidak dihitung", () => {
  const k = (id: string, d: string, siapa: string, hasil?: "ringan" | "belum") => ({ id, d, siapa, berat: "tanya" as const, aksi: "tanya kabarnya", hasil });
  expect(datangDari([k("4", "2026-04", "Budi"), k("3", "2026-03", "ibu", "ringan"), k("2", "2026-02", "Raka", "belum"), k("1", "2026-01", "Ibu", "ringan")]).map((x) => x.siapa)).toEqual(["Ibu"]);
}));
describe("Cap jempol", () => {
  it("surat baru terbaca utuh sesudah semua huruf dipelajari, dan baru saat itu ia bisa menolak", () => {
    const J = (S = rimbaBaru(), ...L: LakuR[]) => L.reduce(lakuRimba, S), baca = (n: number) => sepertiDilihat(SURAT_RIMBA, n).filter((x) => x.ya && x.c !== " ").length;
    expect(baca(0)).toBe(0); for (let i = 1; i <= HURUF.length; i++) expect(baca(i)).toBeGreaterThan(baca(i - 1)); expect(sepertiDilihat(SURAT_RIMBA, HURUF.length).map((x) => x.c).join("")).toBe(SURAT_RIMBA);
    let S = J(rimbaBaru(), "timbang", "terima", "tolak"); expect(S.a).toBe("surat"); S = J(S, "cap", "lari", "datang"); expect(S.a).toBe("belajar"); S = J(S, ...HURUF.map((): LakuR => "tulis"), "datang", "tolak"); expect(S.a).toBe("peta"); expect(J(S, "patok", "patok", "patok", "patok", "hariini", "duduk").a).toBe("akhir");
  });
});

describe("Jendela: gambar", () => {
  it("setiap sikap yang dipanggil kisah ada di lembar gambarnya", () => {
    const N: string[] = ["aku", "will_naik", "will_ulur", "rimba_tulis", "anak", "anak_diam", "anak_tanpa", "anak_tunduk", "anak_lambai", "dia_ambil", "dia_ulur", "dia_lelah", "suami", "guru", "guru_pensil", "toke", "toke_kertas", "teman_duduk", "pemuda0", "pemuda1", "ibu", "bapak", "mesin", "lentera", "jagung", "jagung2", "jagung_kering", "kelapa", "kelapa2"];
    for (const t of ["dia", "will", "rimba", "aku"]) for (let i = 0; i < 8; i++) N.push(`${t}_j${i}`); for (let i = 0; i < 6; i++) { N.push(`dia_p${i}`, `w${i}`, `w${i}_silang`); for (let j = 0; j < 6; j++) N.push(`w${i}_p${j}`); for (let j = 0; j < 4; j++) N.push(`w${i}_j${j}`); } for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) N.push(`m${i}_j${j}`); for (let i = 0; i < 3; i++) { N.push(`r${i}_tulis`); for (let j = 0; j < 4; j++) N.push(`r${i}_j${j}`); } for (const b of BUTUH) N.push(`b_${b}`);
    expect(N.filter((n) => !(n in LETAK_GAMBAR))).toEqual([]);
  });
});
