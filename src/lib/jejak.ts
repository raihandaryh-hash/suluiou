// Kecil dan tanpa impor, karena dibaca beranda sebelum yang lain.
/** Apakah perangkat ini pernah dipakai mengisi sesuatu; menentukan apakah beranda menunggu bacaan atau langsung menyambut orang baru. */
const JEJAK = ["sulu_phase2a", "sulu_phase2b", "jalan_bakti_v1", "sulu_phase5_action_plan", "sulu_obor_v1", "sulu_kisah_v1", "sulu_hal", "sulu_seratus", "sulu_kakak_v1", "sulu_buku_guru_v1", "sulu_bengkel_v1"];
export const pernahDiSini = () => { try { return JEJAK.some((k) => localStorage.getItem(k)); } catch { return false; } };
