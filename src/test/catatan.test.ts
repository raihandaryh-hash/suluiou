// Gelombang 0 (temuan Neon 3.1): catatan-baca per pemilik lewat lapisan perangkat, dan pindahan sekali dari kunci global lama.
import { describe, it, expect, beforeEach, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import {
  getAllNotes, getNote, upsertNote, removeNote, countNotes, pemilikCatatan, kunciCatatan, intipNotes, KUNCI_CATATAN_LAMA,
} from "@/lib/notes";
import { compileSurat } from "@/lib/suratPerjalanan";
import { hapusSemuaDariPerangkat, KEDALUWARSA_MS } from "@/lib/perangkat";

beforeEach(() => localStorage.clear());

describe("catatan per pemilik", () => {
  it("catatan satu akun tidak terbaca akun lain di perangkat yang sama", () => {
    upsertNote("akunA", "insight", "babak-1", "Taruhan", "punya A");
    upsertNote("akunB", "insight", "babak-1", "Taruhan", "punya B");
    expect(getNote("akunA", "insight", "babak-1")?.text).toBe("punya A");
    expect(getNote("akunB", "insight", "babak-1")?.text).toBe("punya B");
    expect(countNotes("akunA")).toBe(1);
    expect(localStorage.getItem(KUNCI_CATATAN_LAMA)).toBeNull();
    expect(localStorage.getItem(kunciCatatan("akunA"))).not.toBeNull();
  });

  it("tamu memakai pemilik 'tamu'", () => {
    expect(pemilikCatatan(null)).toBe("tamu");
    expect(pemilikCatatan(undefined)).toBe("tamu");
    expect(pemilikCatatan("u1")).toBe("u1");
  });

  it("teks kosong menghapus, removeNote menghapus", () => {
    upsertNote("u1", "skillmap", "n1", "Simpul", "isi");
    upsertNote("u1", "skillmap", "n1", "Simpul", "   ");
    expect(getNote("u1", "skillmap", "n1")).toBeNull();
    upsertNote("u1", "skillmap", "n2", "Simpul", "isi");
    removeNote("u1", "skillmap", "n2");
    expect(getAllNotes("u1")).toEqual([]);
  });

  it("catatan lama di kunci global pindah sekali ke pemilik pertama, lalu kunci lama hilang", () => {
    const lama = [
      { id: "insight:babak-1", source: "insight", anchor: "babak-1", label: "T", text: "lama", ts: 1 },
      { id: "rusak" },
    ];
    localStorage.setItem(KUNCI_CATATAN_LAMA, JSON.stringify(lama));
    expect(getAllNotes("u1").map((n) => n.text)).toEqual(["lama"]);
    expect(localStorage.getItem(KUNCI_CATATAN_LAMA)).toBeNull();
    expect(getAllNotes("u2")).toEqual([]);
  });

  it("tamu tidak mengambil catatan lama; catatan lama dan catatan tamu digabung ke akun pertama (pemeriksa, temuan 3)", () => {
    localStorage.setItem(KUNCI_CATATAN_LAMA, JSON.stringify([
      { id: "insight:babak-1", source: "insight", anchor: "babak-1", label: "T", text: "lama", ts: 1 },
    ]));
    expect(getAllNotes("tamu")).toEqual([]);
    expect(localStorage.getItem(KUNCI_CATATAN_LAMA)).not.toBeNull();
    upsertNote("tamu", "skillmap", "n1", "S", "ditulis sebelum masuk");
    expect(getAllNotes("u1").map((n) => n.text).sort()).toEqual(["ditulis sebelum masuk", "lama"]);
    expect(localStorage.getItem(KUNCI_CATATAN_LAMA)).toBeNull();
    expect(localStorage.getItem(kunciCatatan("tamu"))).toBeNull();
  });

  it("saat pindah, catatan yang lebih baru menang untuk id yang sama", () => {
    upsertNote("u1", "insight", "babak-1", "T", "baru");
    localStorage.setItem(KUNCI_CATATAN_LAMA, JSON.stringify([
      { id: "insight:babak-1", source: "insight", anchor: "babak-1", label: "T", text: "lama", ts: 1 },
    ]));
    expect(getNote("u1", "insight", "babak-1")?.text).toBe("baru");
  });

  it("kedaluwarsa 30 hari dan ikut terhapus oleh hapus dari perangkat", () => {
    upsertNote("u1", "insight", "babak-1", "T", "isi");
    const k = kunciCatatan("u1");
    const s = JSON.parse(localStorage.getItem(k)!);
    localStorage.setItem(k, JSON.stringify({ ...s, disentuh: Date.now() - KEDALUWARSA_MS - 1000 }));
    expect(intipNotes("u1")).toEqual([]);
    expect(getAllNotes("u1")).toEqual([]);
    upsertNote("u1", "insight", "babak-2", "T", "isi");
    localStorage.setItem(KUNCI_CATATAN_LAMA, "[]");
    hapusSemuaDariPerangkat();
    expect(localStorage.getItem(kunciCatatan("u1"))).toBeNull();
    expect(localStorage.getItem(KUNCI_CATATAN_LAMA)).toBeNull();
  });

  it("Surat Perjalanan menghimpun catatan milik pemilik saja", () => {
    upsertNote("u1", "insight", "babak-1", "T", "milik u1");
    upsertNote("u2", "skillmap", "n1", "S", "milik u2");
    expect(compileSurat("u1").catatan.map((n) => n.text)).toEqual(["milik u1"]);
    expect(compileSurat(null).catatan).toEqual([]);
  });
});
