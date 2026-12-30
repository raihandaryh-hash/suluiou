// Adegan kampung: 100 warga, sembilan orang yang memanggil, kamera, dan perubahan yang dibawa siswa.
// Sosok tanpa wajah, kepala terpisah dari badan (Raihan 30 Nov 2026).
import * as THREE from "three";
import { Jaring, type Untai } from "./benang";
import { Api, MENARA, menara } from "./menara";
import { bahan, Matahari, U } from "./cahaya";
import { airMengalir, bumi, bungaan, daunan, kejauhan, LUAR, rumputan, type Titik, tinggi, Udara } from "./sekitar";
import { HAL, type IdHal, URUTAN_HAL } from "@/data/terlewatContent";
import { bendaHal, LETAK_HAL } from "./terlewat";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { IdWajah } from "@/data/seratusContent";
import { balai, dermaga, kota, pasir, perahu, rumahDaerah, rupa, tambak, tanaman } from "./daerah";
import type { Bentang } from "./gaya";
import type { Rupa } from "./rupa";
import { miring, taruh, TINTA, Tukang } from "./tukang";
import { alas, angkot, ANGKOT, hasil as ubahan, jamban, jemuran, JALAN, JALAN2, kelapa, layangan, masjid, papan, type Papan, pisang, pita, posRonda, posyandu, rindang, rumah, sawah, sekolah, SUNGAI, warung } from "./benda";

type Tutup = "kerudung" | "peci" | "caping" | "rambut";
export type IdTokoh = IdWajah | "lain";
interface Warga { x: number; z: number; r: number; s: number; baju: number; kulit: number; tutup: Tutup; atas: number; w?: IdTokoh; tokoh?: boolean; jalan?: number; laju?: number; bungkuk?: number; lompat: number; pudar: number; aku?: boolean; penjaga?: boolean; ke?: [number, number]; asal: [number, number] }
export interface Tokoh { x: number; z: number; r: number; s: number; tutup: Tutup; baju: number; atas: number; kam: number }
/** Letak tiap orang di kampungnya: di tempat hal itu biasanya terjadi. */
export const TOKOH: Record<IdTokoh, Tokoh> = {
  lain: { x: -0.7, z: 2.9, r: 0.2, s: 0.96, tutup: "rambut", baju: 0x7fb7e6, atas: 0x3a2c28, kam: 0.1 },
  uang: { x: 4.4, z: -2.3, r: 0, s: 1, tutup: "kerudung", baju: 0xe8794f, atas: 0xf6d27a, kam: 0.25 },
  lansia: { x: -3.1, z: 3.95, r: 0.3, s: 0.94, tutup: "peci", baju: 0xf3f0e4, atas: 0x2c3550, kam: 0.2 },
  berhenti: { x: 9.6, z: 3.5, r: -0.5, s: 0.98, tutup: "rambut", baju: 0x5a6b8c, atas: 0x2b2b33, kam: -0.3 },
  gizi: { x: 9.1, z: -3.2, r: -0.35, s: 0.44, tutup: "rambut", baju: 0xf6e27a, atas: 0x3a2c28, kam: -0.25 },
  air: { x: -9.4, z: 5, r: 0.5, s: 0.74, tutup: "kerudung", baju: 0x5ab0c4, atas: 0xffffff, kam: 0.35 },
  difabel: { x: -2.1, z: -2.4, r: 0.2, s: 0.9, tutup: "peci", baju: 0x7a8fd6, atas: 0x2c3550, kam: 0.15 },
  nikah: { x: 0.35, z: 4.9, r: 0.3, s: 0.94, tutup: "kerudung", baju: 0xc77dba, atas: 0xf0b6d8, kam: 0.3 },
  kerja: { x: 7.2, z: 0.55, r: 0.2, s: 0.68, tutup: "rambut", baju: 0xd94a3d, atas: 0x3a2c28, kam: 0.1 },
  judol: { x: 10.3, z: -0.75, r: -0.7, s: 1, tutup: "rambut", baju: 0x6b6f7d, atas: 0x2b2830, kam: 0.05 },
  pinjol: { x: 3.1, z: 5.15, r: 0.25, s: 0.98, tutup: "kerudung", baju: 0xf0b6a0, atas: 0x9fd6d0, kam: 0.2 },
  jalanan: { x: 3.7, z: -0.75, r: 0.1, s: 0.98, tutup: "caping", baju: 0x8a7a5c, atas: 0xd8b070, kam: 0.1 },
  korban: { x: -5.5, z: 8.3, r: 0.2, s: 0.97, tutup: "kerudung", baju: 0x6d7fb0, atas: 0xd9c7ef, kam: 0.2 },
  pulang: { x: 12.4, z: 1.5, r: -0.9, s: 1, tutup: "rambut", baju: 0xe9e4d6, atas: 0x2b2830, kam: -0.2 },
  bencana: { x: 6.2, z: 7.7, r: -0.4, s: 1, tutup: "caping", baju: 0x7aa05a, atas: 0xe3b96b, kam: -0.35 },
};
const BAJU = [0xe8794f, 0xf2b93b, 0x5ab0c4, 0x7a8fd6, 0xf3f0e4, 0xc77dba, 0x66b48a, 0xd94a3d, 0xf0b6a0, 0x486a9c], KERUDUNG = [0xf6d27a, 0xffffff, 0xf0b6d8, 0x9fd6d0, 0xb9a6e6, 0xf5a86a, 0x35475f], KULIT = [0xc98d62, 0xb87a50, 0xdca57a, 0xa86b46];
/** Rumah siswa dan kebun skillnya. */
export const RUMAHKU: [number, number] = [-7.6, 4.7], KEBUN: [number, number] = [-6.3, -1.95];
export const petakKebun = (i: number): [number, number] => [KEBUN[0] - 2 + (i % 6) * 0.8, KEBUN[1] - 0.8 + Math.floor(i / 6) * 0.8];
export type Waktu = "pagi" | "siang" | "sore" | "malam";
const WARNA: Record<Waktu, [number, number]> = { pagi: [0xfff0dc, 0x3b4a6b], siang: [0xffffff, 0x22304a], sore: [0xffd9b8, 0x3a2b4e], malam: [0x8c98dc, 0x121a40] };
/** Bangunan yang menjadi pintu ke bagian Sulu yang lain. */
export type IdLokasi = "masjid" | "sekolah" | "ronda" | "posyandu" | "penunjuk" | "menara" | "baca" | "angkot";
export const LOKASI: Record<IdLokasi, [number, number, number]> = { masjid: [-2.6, -5.3, 2.6], sekolah: [7.2, -8.4, 1.6], ronda: [11, 3.4, 1.6], posyandu: [9.2, -5.1, 1.5], penunjuk: [1.7, -0.9, 1.5], menara: [MENARA[0], MENARA[1], 1.9], baca: [2.6, 3, 1.9], angkot: [ANGKOT[0], ANGKOT[1], 1.5] };
export interface Nyata { w: IdTokoh; rupa: Rupa; tahap: number }
const tinta = (o: THREE.MeshBasicMaterialParameters = {}) => { const m = bahan({ color: TINTA, ...o }, { garis: true }); m.userData.garis = true; return m; };
const EMAS = new THREE.Color(0xffc22e), PUTIH = new THREE.Color(0xe9ecef);

export interface Pilihan { warga: Partial<Record<IdWajah, number>>; anak: number; lansia: number; benih: string; diam: boolean; bentang: Bentang; waktu: Waktu; nyata: Nyata[]; skill: number[]; suar: number; onSiap?: () => void; onSapa?: (x: number, y: number) => void }
export class Kampung {
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private k = new THREE.PerspectiveCamera(26, 1, 1, 260); private o: OrbitControls;
  private W: Warga[] = []; private bagian: Array<{ badan: THREE.InstancedMesh; garis: THREE.InstancedMesh; milik: number[]; warna: (w: Warga) => number; m: (w: Warga) => THREE.Matrix4 }> = [];
  private bayang!: THREE.InstancedMesh; private air!: THREE.ShaderMaterial; private benda!: THREE.Mesh; private sungai!: THREE.CatmullRomCurve3; private jalur: THREE.CatmullRomCurve3[] = []; private layang: THREE.Object3D[] = [];
  /** Tempat yang sudah ditolong: di gaya batik, warnanya hidup di sana. */
  private hidup: Array<[number, number, number] | null> = [null];
  private jaring = new Jaring(); private api!: Api; private raf = 0; private tujuan: { p: THREE.Vector3; t: THREE.Vector3 } | null = null; private sorot: Set<IdWajah> | null = null; private kini: IdTokoh | null = null; private perubahan = new THREE.Group(); private nyata = new THREE.Group(); private tanam = new THREE.Group(); private lampu = new THREE.Group(); private waktu: Waktu = "siang"; private laut: THREE.ShaderMaterial | null = null; private kapal: THREE.Object3D[] = []; private tahap = 0; private tumbuh = 1; private lepas: Array<() => void> = []; private tadi = 0; private lebar = 1; private tinggi = 1; private bawah = 0; private berat = 16; private tanda!: THREE.Mesh; private tandaMs = 0; private hewan: Array<{ g: THREE.Object3D; x: number; z: number; ke: [number, number]; t: number }> = []; private burung: THREE.Object3D[] = []; private turun = 0; private kanan = 0; private hemat = false; private matahari!: Matahari; private udara!: Udara; private awalMs = 0; /** Yang boleh hilang lebih dulu di HP yang berat. */ private hiasan: THREE.Object3D[] = []; private sisa = 0;
  constructor(private c: HTMLCanvasElement, private p: Pilihan, private tiap: (letak: Partial<Record<IdTokoh | "rumahku" | "kebun" | IdLokasi, { x: number; y: number; depan: boolean }>>, aku: { x: number; y: number } | null) => void) {
    this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: "high-performance" }); this.hemat = Math.min(window.innerWidth, window.innerHeight) < 600; U.uHemat.value = this.hemat ? 1 : 0; U.uBuka.value = 999; U.uRupa.value = 5; U.uGaris.value.setHex(0x3b1420); this.matahari = new Matahari(this.hemat ? 1024 : 2048); this.r.setPixelRatio(Math.min(this.hemat ? 1.6 : 2, window.devicePixelRatio || 1)); this.r.setClearColor(0, 0);
    this.o = new OrbitControls(this.k, c); Object.assign(this.o, { enableDamping: true, dampingFactor: 0.07, minPolarAngle: 0.5, maxPolarAngle: 1.28, minDistance: 13, maxDistance: 92, zoomSpeed: 0.8, rotateSpeed: 0.55, enablePan: true, screenSpacePanning: false });
    this.o.addEventListener("start", () => { this.tujuan = null; });
    this.bangun(); this.warga(); this.terlewat(); this.hijaukan(); this.isiNyata(p.nyata, p.skill); this.gantiWaktu(p.waktu); this.ukur(); this.pulang(true);
    const ro = new ResizeObserver(() => this.ukur()); ro.observe(c.parentElement ?? c);
    const lihat = () => { cancelAnimationFrame(this.raf); if (!document.hidden) this.raf = requestAnimationFrame(this.gerak); }; document.addEventListener("visibilitychange", lihat);
    let tx = 0, ty = 0; const turun = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; }, naik = (e: PointerEvent) => { if (Math.hypot(e.clientX - tx, e.clientY - ty) < 7) this.ketuk(e); }; c.addEventListener("pointerdown", turun); c.addEventListener("pointerup", naik);
    this.lepas.push(() => ro.disconnect(), () => document.removeEventListener("visibilitychange", lihat), () => c.removeEventListener("pointerdown", turun), () => c.removeEventListener("pointerup", naik));
    lihat();
  }
  private pasang(T: Tukang, ke: THREE.Object3D = this.s) { const { badan, garis } = T.jadi(), a = new THREE.Mesh(badan, bahan({ vertexColors: true })), b = new THREE.Mesh(garis, bahan({ color: TINTA, side: THREE.BackSide }, { garis: true })); a.layers.enable(1); ke.add(a, b); return a; }
  private bangun() {
    const B = this.p.bentang, A = new Tukang(); U.uKota.value = B.kota ? 1 : 0; if (B.pesisir) { pasir(A); alas(A, true); this.pasang(A); } else this.s.add(bumi(), kejauhan(B.kota, this.hemat));
    const T = new Tukang(), P: Papan[] = [], jendela: Array<[number, number, number]> = [];
    const R: Array<[number, number, number, number, number, boolean?]> = [[-4.6, 2.5, 0.3, 0, 0], [-10.9, 2.2, 0.35, 2, 3, true], [2.6, 3.0, 0.2, 3, 1], [5.5, 4.6, -0.2, 4, 0], [4, -5.6, 0.1, 6, 2], [-3.6, -6.2, 0.3, 3, 4], [11.4, -4.9, -0.6, 2, 0], [12, -2.3, -0.9, 0, 3], [8.3, 6.3, -0.35, 6, 1, true], [10.6, 9.0, -0.6, 1, 0], [-11.2, 10.2, 2.6, 4, 2, true], [-6, 10.4, 2.9, 0, 1], [-1.2, 11.2, 3.1, 5, 0], [2.6, 12.6, 2.9, 2, 3], [7.4, -12, 0, 3, 0], [1.9, -10.9, 0.2, 4, 1]];
    const khas = new Set(B.kota ? [2] : B.gaya === "biasa" ? [] : B.gaya === "panggung" || B.gaya === "honai" ? [0, 1, 2, 8, 11] : [2, 8, 11]);
    R.forEach(([x, z, r, cat, atap, bilik], i) => { if (i === 5 && !B.balai) return; if (khas.has(i) && i !== 2) rumahDaerah(T, B.gaya, x, z, r, [0xd9b77e, 0xf3e3c0, 0xc9a06a][i % 3]); else rumah(T, { x, z, r, cat, atap, bilik: bilik && !B.kota, w: bilik ? 2.2 : 2.6 }); jendela.push([x + Math.sin(r) * 1.35 + 0.5, 0.95, z + Math.cos(r) * 1.35]); });
    rumah(T, { x: -7.6, z: 2.6, r: 0.15, cat: 2, atap: 0, w: 2.8 }); jendela.push([-6.8, 1, 4], [-7.9, 1, 4]); P.push({ teks: "RUMAHKU", latar: "#ffc22e", huruf: "#22304a", w: 1.5, h: 0.36, m: taruh(-7.6, 0, 2.6, 0.15).multiply(miring(0, 1.5, 2.02, -0.1, 0, 0)) });
    menara(T); P.push({ teks: "RUMAH BACA", latar: "#74cfc4", huruf: "#22304a", w: 1.7, h: 0.36, m: taruh(2.6, 0, 3, 0.2).multiply(miring(0, 1.5, 2.02, -0.1, 0, 0)) });
    if (B.balai) balai(T, P, B.gaya, -2.6, -5.3, 0.12); else masjid(T, P, -2.6, -5.3, 0.12);
    sekolah(T, P, 7.2, -8.4, -0.12); warung(T, P, 4.4, -3.4, 0); posyandu(T, P, 9.2, -5.1, -0.28); posRonda(T, P, 11, 3.4, -0.7); angkot(T); jamban(T, -9.2, 7, 0.1); jemuran(T, -9.9, 4.4, 0.5); jemuran(T, 3.0, 6.9, -0.2);
    if (B.kota) kota(T, P); else if (B.pesisir) tambak(T); else sawah(T); if (B.pesisir) dermaga(T);
    jendela.push([-3.6, 1.1, -3.1], [-1.4, 1.1, -3.1], [4.4, 1.3, -2.4], [9.2, 1, -3.7], [11, 1.4, 3.6], [6, 1.2, -7], [8.4, 1.2, -7]);
    for (const [x, z, s, r] of [[-13.2, -4.4, 1, 0], [-12.6, 3.6, 0.85, 2], [7.6, 11.6, 0.9, 1], [13, 5.2, 1, 3], [12.8, -8, 1.05, 4], [4.4, 11.3, 0.95, 5], [0.4, 13.1, 1, 2.5], [5.6, -12.6, 0.9, 1], [-12.4, -7.2, 0.8, 0]] as const) if (!B.kota || x > 5 || z > 10) kelapa(T, x, z, s, r);
    if (B.pesisir) for (const [x, z, s, r] of [[-8.6, 14.4, 1, 1], [9.4, 13, 1.05, 4], [2.6, 15.6, 0.9, 2]] as const) kelapa(T, x, z, s, r);
    for (const [x, z, s] of [[0.9, -3.6, 0.9], [13.1, -1, 0.8], [-13, 7.6, 0.9], [10.8, -11.2, 1], [5.1, -11.6, 0.75], [-3.7, 12.8, 1], [9.2, 11.9, 0.9], [-1.6, -8.9, 0.7]] as const) { const w = x > 5 ? 0x3f8f6a : 0x4f9d55, c = Math.cos(x), n = Math.sin(x); rindang(T, x, z, s, w); for (const [a, b, d, r, q] of [[0, 1.75, 0, 0.95, w], [0.62, 1.45, 0.25, 0.62, 0x66b45c], [-0.55, 1.5, -0.2, 0.66, w], [0.05, 2.35, -0.05, 0.6, 0x79c266]] as const) this.tajuk.push({ x: x + (a * c + d * n) * s, y: b * s, z: z + (-a * n + d * c) * s, r: r * s, w: q }); }
    for (const [x, z] of [[-5.9, 5.0], [6.9, 4.9], [2.9, 1.9], [12.6, 7.4], [-3, 9]] as const) pisang(T, x, z, 0.95);
    this.benda = this.pasang(T);
    for (const q of P) { const m = new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), new THREE.MeshBasicMaterial({ map: papan(q.teks, q.latar, q.huruf, 512, Math.round((512 * q.h) / q.w)) })); m.applyMatrix4(q.m); this.s.add(m); }
    const j1 = pita(JALAN, 1.75, 0.03), j2 = pita(JALAN2, 1.45, 0.031), tepi = (t: Array<[number, number]>, l: number) => new THREE.Mesh(pita(t, l, 0.022).g, tinta());
    for (const j of [j1, j2]) { this.s.add(new THREE.Mesh(j.g, bahan({ color: B.kota ? 0xb4b9bf : 0xeac68a }))); this.jalur.push(j.k); } this.s.add(tepi(JALAN, 1.9), tepi(JALAN2, 1.6));
    const s = pita(SUNGAI, 2.5, 0.034); this.sungai = s.k; this.s.add(tepi(SUNGAI, 2.72)); this.air = airMengalir(); this.s.add(new THREE.Mesh(s.g, this.air));
    if (!B.pesisir) { // Sungai dan jalannya diteruskan sampai ke kaki gunung.
      for (const t of LUAR.sungai) { const q = pita(t, 2.5, 0.034), a = q.g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * 3.2); this.s.add(new THREE.Mesh(q.g, this.air), tepi(t, 2.72)); }
      for (const [L, l, y] of [[LUAR.jalan, 1.75, 0.03], [LUAR.setapak, 1.45, 0.031]] as const) for (const t of L) this.s.add(new THREE.Mesh(pita(t, l, y).g, bahan({ color: B.kota ? 0xb4b9bf : 0xeac68a })), tepi(t, l + 0.15)); }
    if (B.pesisir) {
      this.laut = new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, gelap: { value: new THREE.Color(0xffffff) } }, vertexShader: "varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 p;uniform float t;uniform vec3 gelap;void main(){float r=length(p)+sin(atan(p.y,p.x)*7.+t*.6)*.35;vec3 c=mix(vec3(.42,.83,.80),vec3(.13,.50,.66),smoothstep(16.,27.,r));float b=step(.93,sin(p.x*1.1+sin(p.y*.8+t*.7)*1.6)*sin(p.y*1.7-t*.5+sin(p.x*.6)));float u=smoothstep(.10,.0,abs(r-17.6-sin(t*.7)*.5));c=mix(c,vec3(1.),max(b*.75,u*.85));gl_FragColor=vec4(c*gelap,1.-smoothstep(31.,36.,length(p)));\n#include <colorspace_fragment>\n}" });
      const l = new THREE.Mesh(new THREE.CircleGeometry(37, 64).rotateX(-Math.PI / 2), this.laut); l.position.y = -0.62; l.renderOrder = -1; this.s.add(l);
      for (const [w, x, z, r] of [[0x5a8fd6, 1.5, 19.6, 0.4], [0xe8513a, -9.6, 18, -0.5], [0x2f9c8f, 17.4, 12.5, 1.2], [0xf2b93b, 19.6, -4, 2]] as const) { const q = new THREE.Group(); this.pasang(perahu(w), q); q.position.set(x, -0.62, z); q.rotation.y = r; this.s.add(q); this.kapal.push(q); }
    }
    this.tanda = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.48, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc22e, transparent: true, depthWrite: false })); this.tanda.visible = false; this.s.add(this.tanda);
    { const U = new Tukang(); U.kotak(0.14, 2.1, 0.14, 0x9a6d43, 1.7, 0, -0.9); for (const [y, r, w, k] of [[1.62, 0.35, 0xffc22e, 0.12], [1.18, -0.5, 0xffffff, -0.12], [0.76, 0.15, 0x74cfc4, 0.16]] as const) U.tambah(new THREE.BoxGeometry(1.15, 0.3, 0.09), w, taruh(1.7 + k, y + 0.15, -0.9, r), 0.035); this.pasang(U); }
    for (const [x, z, w] of [[2.2, 5.6, 0xffffff], [2.9, 5.9, 0xb8553f], [-9.9, 5.6, 0xf2b93b], [6.6, 2.6, 0xffffff], [-2.2, 9.6, 0xb8553f]] as const) { const t = new Tukang(); t.tambah(new THREE.SphereGeometry(0.17, 7, 5), w, miring(0, 0.24, 0, 0, 0, 0, 0.85, 0.9, 1.25), 0.024, true, 0); t.tambah(new THREE.SphereGeometry(0.09, 6, 5), w, taruh(0, 0.45, 0.17), 0.02, true, 0); t.kotak(0.03, 0.07, 0.1, 0xe03c32, 0, 0.5, 0.17, 0, 0.012); t.tambah(new THREE.ConeGeometry(0.03, 0.09, 4), 0xf2b93b, miring(0, 0.44, 0.28, Math.PI / 2, 0, 0), 0.01); t.tambah(new THREE.ConeGeometry(0.09, 0.24, 4), w === 0xffffff ? 0x35475f : 0x7a4a34, miring(0, 0.36, -0.22, -0.9, 0, 0), 0.018); for (const s of [-0.06, 0.06]) t.kotak(0.02, 0.12, 0.02, 0xf08a3c, s, 0, 0, 0, 0); const g = new THREE.Group(); this.pasang(t, g); g.position.set(x, 0.03, z); this.s.add(g); this.hewan.push({ g, x, z, ke: [x, z], t: 0 }); }
    for (let i = 0; i < 5; i++) { const g = new THREE.Group(); for (const s of [-1, 1]) { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.12, s * 0.5, 0.06, -0.08], 3)); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); m.userData.s = s; g.add(m); } this.s.add(g); this.burung.push(g); }
    { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const c2 = cv.getContext("2d")!, gr = c2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,226,150,1)"); gr.addColorStop(0.25, "rgba(255,196,90,.55)"); gr.addColorStop(1, "rgba(255,170,60,0)"); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 64); const tx = new THREE.CanvasTexture(cv);
      const pt = new THREE.BufferGeometry(); pt.setAttribute("position", new THREE.Float32BufferAttribute(jendela.flat(), 3)); this.api = new Api(tx, (f, ke) => { const t = new Tukang(); f(t); this.pasang(t, ke); }); this.s.add(this.api.g, ...this.api.pulau()); if (!B.pesisir) for (const g of this.api.pulau()) g.position.y = tinggi(g.position.x, g.position.z) - 0.5; this.api.atur(this.p.suar); this.lampu.add(new THREE.Points(pt, new THREE.PointsMaterial({ map: tx, size: 2.1, opacity: 0.8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })));
      const kl = new THREE.InstancedMesh(new THREE.PlaneGeometry(5.4, 5.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, color: 0xffb765, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending }), jendela.length); jendela.forEach(([x, , z], i) => kl.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.06, z + 0.5))); this.lampu.add(kl); this.udara = new Udara([[-10.6, 2.3, 1.8], [2.9, 2.2, 2.4], [4.6, 2.5, -5.9], [10.4, 2.3, 7.2]], tx, this.hemat); this.s.add(this.udara.g); }
    const J = new Tukang(); for (let i = 0; i < 9; i++) J.kotak(0.42, 0.1, 1.5, i % 2 ? 0xc99a62 : 0xb98654, -1.7 + i * 0.43, 0.34 + Math.sin((i / 8) * Math.PI) * 0.28, 0, 0, 0.03); for (const q of [-0.7, 0.7]) for (let i = 0; i < 4; i++) J.kotak(0.08, 0.6, 0.08, 0x9a6d43, -1.6 + i * 1.07, 0.42 + Math.sin((i / 3) * Math.PI) * 0.26, q, 0, 0.025);
    const jb = new THREE.Group(); this.pasang(J, jb); jb.position.set(-1.9, 0, 6.5); jb.rotation.y = Math.PI / 2 - 0.12; this.s.add(jb);
    for (const [w, x, y, z] of [[0xe8513a, 9, 12.2, -9], [0xf2b93b, -11, 9.4, -9], [0x5a8fd6, 2, 14.6, 5]] as const) { const q = new THREE.Group(); this.pasang(layangan(w), q).layers.disable(1); q.position.set(x, y, z); q.rotation.z = 0.3; this.s.add(q); this.layang.push(q); }
    this.s.add(this.perubahan, this.nyata, this.tanam, this.lampu);
  }
  /** Kampung mula-mula hanya garis tinta di kertas, lalu warnanya menyebar dari rumah siswa. */
  private warnaiPeta(ms: number, diam: boolean) { if (diam) { U.uBuka.value = 999; return; } if (this.sisa > 1) return; this.awalMs ||= ms; this.sisa = (ms - this.awalMs - 500) / 3600; const u = Math.max(0, Math.min(1, this.sisa)); U.uBuka.value = this.sisa > 1 ? 999 : u * u * u * 96 + u * 7; }
  private hal = new Map<IdHal, [number, number]>();
  /** Hal kecil tanpa tanda, di tanah kosong terdekat dari tempat yang wajar. */
  private terlewat() {
    const T = new Tukang(), J = this.jalur.flatMap((k) => k.getPoints(60)), arah = new THREE.Vector3(Math.sin(0.42) * 0.72, 0.62, Math.cos(0.42) * 0.72).normalize();
    // Tidak tertutup atap atau daun dari sudut pandang biasa: kecil boleh, tersembunyi jangan.
    const terlihat = (x: number, z: number) => [[0, 0], [0.35, 0], [-0.35, 0]].every(([a, b]) => { this.sinar.set(new THREE.Vector3(x + a, 0.3, z + b), arah); this.sinar.far = 40; return !this.sinar.intersectObject(this.benda, false).length; });
    for (const id of URUTAN_HAL) {
      let x = 0, z = 0; if (id === "sampah") { const p = this.sungai.getPoint(0.4); x = p.x + 0.35; z = p.z + 0.35; }
      else { const [a, b] = LETAK_HAL[id]; for (let i = 0; i < 420; i++) { const s = i * 2.399, r = Math.sqrt(i) * 0.26; x = a + Math.cos(s) * r; z = b + Math.sin(s) * r; if (this.lapang(x, z) && (id === "jemur" ? [[0.95, 0], [-0.95, 0], [0, 0.7], [0, -0.7]] : [[0.45, 0], [-0.45, 0]]).every(([p, q]) => this.lapang(x + p, z + q)) && J.every((p) => Math.hypot(p.x - x, p.z - z) > 1.2) && this.W.every((q) => Math.hypot(q.x - x, q.z - z) > (id === "jemur" ? 1.15 : 0.85)) && [...this.hal.values()].every(([p, q]) => Math.hypot(p - x, q - z) > 2) && Math.hypot(x - ANGKOT[0], z - ANGKOT[1]) > 3 && terlihat(x, z)) break; } }
      this.hal.set(id, [x, z]); const t = new Tukang(); bendaHal(t, id); T.gabung(t, taruh(x, id === "sampah" ? 0.04 : 0, z, id === "jemur" ? 0.3 : 0.1));
    }
    this.pasang(T);
  }
  /** Mendekat ke satu hal; `samar` berarti hanya ke sekitarnya, supaya siswa tetap mencarinya sendiri. */
  keHal(id: IdHal, samar = false) { const [x, z] = this.hal.get(id)!; this.kini = null; if (samar) this.sudut(x + 0.8, z - 0.5, 0.15, 0.8, 15); else this.sudut(x, z, 0.15, HAL[id] && id === "lampu" ? 1.6 : 0.4, id === "lampu" ? 13 : 9.5); }
  /** Duduk di tepi sungai, menghadap gunung. */
  duduk(ya: boolean) { this.kini = null; if (!ya) { this.o.maxPolarAngle = 1.28; this.pulang(); return; } this.o.maxPolarAngle = 1.5; const l = this.lebar < this.tinggi; this.tujuan = { t: new THREE.Vector3(l ? -7 : -3, l ? 6.5 : 5.2, -10), p: new THREE.Vector3(l ? -1.5 : 1, l ? 13 : 9.5, l ? 33 : 27) }; }
  /** Rumput dan bunga di tanah kosong, daun di tajuk pohon. */
  private hijaukan() {
    U.uPusat.value.set(RUMAHKU[0], RUMAHKU[1]); let h = 41; const a = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }, J = this.jalur.flatMap((k) => k.getPoints(60)), G = 0.5, petak = new Map<string, boolean>(), bebas = (x: number, z: number) => { const k = `${Math.round(x / G)},${Math.round(z / G)}`; let v = petak.get(k); if (v === undefined) petak.set(k, (v = this.lapang(Math.round(x / G) * G, Math.round(z / G) * G) && J.every((p) => Math.hypot(p.x - x, p.z - z) > 1.25))); return v; };
    const R: Titik = [], L: Titik = [], n = this.hemat ? 2600 : 6200; for (let i = 0; i < n * 4 && R.length < n; i++) { const r = Math.sqrt(a()) * 13.5, s = a() * 6.283, x = Math.cos(s) * r, z = Math.sin(s) * r; if (!bebas(x, z)) continue; R.push([x, z]); if (L.length < 150 && a() < 0.05) for (let k = 0; k < 4; k++) { const p = x + (a() - 0.5) * 0.9, q = z + (a() - 0.5) * 0.9; if (bebas(p, q)) L.push([p, q]); } }
    if (!this.p.bentang.pesisir) for (let i = 0; i < (this.hemat ? 700 : 1800); i++) { const r = 14 + a() * 3.4, s = a() * 6.283, x = Math.cos(s) * r, z = Math.sin(s) * r; if ([...LUAR.sungai, ...LUAR.jalan, ...LUAR.setapak].flat().every(([p, q]) => Math.hypot(p - x, q - z) > 2.6)) R.push([x, z]); }
    const rp = rumputan(R, this.hemat), bg = bungaan(L); this.hiasan = [rp, bg]; this.s.add(rp, bg); const D = daunan(this.tajuk, this.hemat ? 62 : 105); D.layers.enable(1); this.s.add(D);
  }
  private tajuk: Array<{ x: number; y: number; z: number; r: number; w: number }> = [];
  private sinar = new THREE.Raycaster();
  /** Tanah kosong: di dalam pulau, tidak di sungai, tidak di bawah atap atau pohon. */
  private lapang(x: number, z: number) { if (Math.hypot(x, z) > 13.6 || Math.hypot(x - ANGKOT[0] + 0.3, z - ANGKOT[1] - 1.1) < 1.5 || Math.hypot(x - 1.7, z + 0.9) < 0.9 || (Math.abs(x - KEBUN[0]) < 2.9 && Math.abs(z - KEBUN[1]) < 1.8)) return false; for (let i = 0; i <= 40; i++) { const p = this.sungai.getPoint(i / 40); if (Math.hypot(p.x - x, p.z - z) < 1.6) return false; } for (const [a, b] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) { this.sinar.set(new THREE.Vector3(x + a, 12, z + b), new THREE.Vector3(0, -1, 0)); if (this.sinar.intersectObject(this.benda, false).length) return false; } return true; }
  private warga() {
    let h = 7; for (const x of this.p.benih) h = (h * 31 + x.charCodeAt(0)) >>> 0; const a = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }, ambil = <X,>(d: X[]) => d[Math.floor(a() * d.length)];
    const balai = this.p.bentang.balai, buat = (x: number, z: number, o: Partial<Warga> = {}): Warga => { if (balai && (o.tutup === "kerudung" || o.tutup === "peci")) o = { ...o, tutup: "rambut", atas: 0x2b2830 }; const tutup = o.tutup ?? (a() < (balai ? 0.05 : 0.46) ? "kerudung" : a() < (balai ? 0.04 : 0.35) ? "peci" : a() < 0.12 ? "caping" : "rambut"); return { x, z, r: a() * 6.28, s: 0.92 + a() * 0.14, baju: ambil(BAJU), kulit: ambil(KULIT), tutup, atas: tutup === "kerudung" ? ambil(KERUDUNG) : tutup === "peci" ? 0x2c3550 : tutup === "caping" ? 0xe3b96b : 0x2b2830, lompat: 0, pudar: 0, asal: [x, z], ...o }; };
    (Object.keys(TOKOH) as IdTokoh[]).forEach((w) => { const t = TOKOH[w]; this.W.push(buat(t.x, t.z, { r: t.r, s: t.s, tutup: t.tutup, baju: t.baju, atas: t.atas, w, tokoh: true, bungkuk: w === "lansia" ? 0.32 : 0 })); if (w === "lain") this.W[this.W.length - 1].s = 0; });
    // Teman tokoh: ibu di sebelah balita, dua anak muda di pos ronda.
    this.W.push(buat(9.85, -3.05, { r: -0.6, s: 1, tutup: "kerudung", baju: 0x66b48a, atas: 0xffffff }), buat(10.9, 3.2, { r: -0.9, s: 0.98, tutup: "rambut", baju: 0xf2b93b }), buat(11.4, 4.4, { r: -1.2, s: 1, tutup: "peci", baju: 0x5ab0c4 }));
    this.W.push(buat(MENARA[0] + 1.75, MENARA[1] + 2.15, { r: 0.25, s: 0.95, tutup: "peci", baju: 0xf3f0e4, atas: 0x7a4a34, bungkuk: 0.22, penjaga: true }));
    const sisa: IdWajah[] = []; for (const [w, n] of Object.entries(this.p.warga) as Array<[IdWajah, number]>) for (let i = 1; i < Math.min(45, n); i++) sisa.push(w);
    const depan: Array<[number, number]> = [[-8.8, 0.2], [-10.6, 0.4], [2, -1.7], [6, 1.9], [6.5, -6.2], [9, -6.6], [-1, -8.4], [4.7, 6.2], [-6.4, 8.8], [-0.8, 9.4], [3.6, 10.8], [-9, 9.2], [12.2, 0.2], [0.6, 1.6], [-0.6, -2.2], [8.6, -10.2], [-12.3, -1.8], [-5.6, -4], [0.2, 5.6], [5, 8.6]];
    for (let i = this.W.length, u = 0; i < 100; i++) { const w = sisa.shift(), anak = w === "gizi" || w === "kerja" || (!w && u < this.p.anak), tua = w === "lansia"; if (!w) u++; const d = depan[i % depan.length], jalan = !tua && a() < 0.42 ? (a() < 0.72 ? 0 : 1) : undefined; let px = d[0], pz = d[1]; for (let j = 0; j < 9; j++) { px = d[0] + (a() - 0.5) * (2.4 + j * 0.4); pz = d[1] + (a() - 0.5) * (1.8 + j * 0.4); if (this.lapang(px, pz) && this.W.every((q) => Math.hypot(q.x - px, q.z - pz) > 0.55)) break; if (j === 8) for (let n = 0; n < 60; n++) { const t = a() * 6.28, r = 3 + a() * 10; px = Math.cos(t) * r; pz = Math.sin(t) * r; if (this.lapang(px, pz)) break; } } this.W.push(buat(px, pz, { w, s: w === "gizi" ? 0.46 : anak ? 0.6 + a() * 0.12 : undefined as unknown as number, bungkuk: tua ? 0.3 : 0, jalan, laju: (a() < 0.5 ? 1 : -1) * (0.55 + a() * 0.35) })); const q = this.W[this.W.length - 1]; q.s ??= 0.92 + a() * 0.14; if (jalan !== undefined) q.asal = [a(), (a() - 0.5) * 1.1]; }
    this.W.push(buat(-2.9, -0.8, { aku: true, baju: 0xffc22e, tutup: "rambut", atas: 0x22304a, s: 1.04, r: 0 }));
    const T = (f: (t: Tukang) => void) => { const t = new Tukang(); f(t); return t.jadi(); };
    const badan = T((t) => t.tambah(new THREE.CylinderGeometry(0.17, 0.3, 0.78, 9), 0xffffff, taruh(0, 0.41, 0), 0.035, true, 0).tambah(new THREE.SphereGeometry(0.17, 9, 4, 0, 6.3, 0, 1.57), 0xffffff, taruh(0, 0.8, 0), 0.035, true, 0)), kepala = T((t) => t.tambah(new THREE.SphereGeometry(0.2, 10, 8), 0xffffff, taruh(0, 1.24, 0), 0.032, true, 0));
    const kerudung = T((t) => t.tambah(new THREE.SphereGeometry(0.255, 12, 9), 0xffffff, taruh(0, 1.25, -0.02), 0.03, true, 0).tambah(new THREE.ConeGeometry(0.31, 0.42, 10, 1, true), 0xffffff, taruh(0, 1.0, -0.02), 0.03, true, 0)), peci = T((t) => t.tabung(0.18, 0.2, 0.17, 0xffffff, 0, 1.35, 0, 9, 0.028)), caping = T((t) => t.tambah(new THREE.ConeGeometry(0.42, 0.26, 10), 0xffffff, taruh(0, 1.46, 0), 0.03)), rambut = T((t) => t.tambah(new THREE.SphereGeometry(0.225, 9, 5, 0, 6.3, 0, 1.45), 0xffffff, taruh(0, 1.26, -0.025), 0.028, true, 0));
    const muka = T((t) => { const q = new THREE.SphereGeometry(0.17, 12, 8); q.scale(0.95, 1.12, 0.62); t.tambah(q, 0xffffff, taruh(0, 1.25, 0.155), 0, true, 0); });
    const tambah = (g: { badan: THREE.BufferGeometry; garis: THREE.BufferGeometry }, milik: number[], warna: (w: Warga) => number, naik = false) => { if (!milik.length) return; const x = new THREE.InstancedMesh(g.badan, bahan({ vertexColors: true }), milik.length), y = new THREE.InstancedMesh(g.garis, bahan({ color: TINTA, side: THREE.BackSide }, { garis: true }), milik.length); x.frustumCulled = y.frustumCulled = false; this.s.add(x, y); this.bagian.push({ badan: x, garis: y, milik, warna, m: (w) => this.letak(w, naik) }); };
    const semua = this.W.map((_, i) => i); tambah(badan, semua, (w) => w.baju); tambah(kepala, semua, (w) => w.kulit, true); tambah(muka, semua.filter((i) => this.W[i].tutup === "kerudung"), (w) => w.kulit, true); for (const [t, g] of [["kerudung", kerudung], ["peci", peci], ["caping", caping], ["rambut", rambut]] as const) tambah(g, semua.filter((i) => this.W[i].tutup === t), (w) => w.atas, true);
    this.bayang = new THREE.InstancedMesh(new THREE.CircleGeometry(0.34, 12).rotateX(-Math.PI / 2), tinta({ transparent: true, opacity: 0.22, depthWrite: false }), this.W.length); this.bayang.frustumCulled = false; this.s.add(this.bayang);
    // Benda yang dibawa: kursi roda, tongkat, jeriken, bayi, keranjang.
    const B = new Tukang(), kr = TOKOH.difabel; for (const s of [-0.34, 0.34]) B.tambah(new THREE.TorusGeometry(0.33, 0.045, 5, 14), 0x35475f, taruh(kr.x + Math.cos(kr.r) * s, 0.36, kr.z - Math.sin(kr.r) * s, kr.r + Math.PI / 2), 0.02); B.kotak(0.55, 0.1, 0.5, 0xe8513a, kr.x, 0.34, kr.z, kr.r, 0.03).kotak(0.55, 0.62, 0.08, 0xe8513a, kr.x - Math.sin(kr.r) * 0.27, 0.36, kr.z - Math.cos(kr.r) * 0.27, kr.r, 0.03);
    B.kotak(0.05, 0.85, 0.05, 0x7a4a34, TOKOH.lansia.x + 0.42, 0, TOKOH.lansia.z + 0.25, 0, 0.02); for (const s of [-0.4, 0.4]) B.kotak(0.24, 0.32, 0.18, 0xf2b93b, TOKOH.air.x + s, 0.16, TOKOH.air.z + 0.05, 0.4, 0.028); const n = TOKOH.nikah; B.tambah(new THREE.SphereGeometry(0.17, 7, 5), 0xffffff, taruh(n.x + 0.16, 0.72, n.z + 0.3), 0.03, true, 0).tambah(new THREE.SphereGeometry(0.11, 7, 5), 0xc98d62, taruh(n.x + 0.32, 0.86, n.z + 0.32), 0.025, true, 0); for (const h of [TOKOH.judol, TOKOH.pinjol]) B.kotak(0.17, 0.27, 0.04, 0x22304a, h.x + Math.sin(h.r) * 0.33, 0.74, h.z + Math.cos(h.r) * 0.33, h.r, 0.02).kotak(0.13, 0.22, 0.02, 0xbff3ff, h.x + Math.sin(h.r) * 0.3, 0.765, h.z + Math.cos(h.r) * 0.3, h.r, 0); const gb = TOKOH.jalanan; B.kotak(1.5, 0.6, 0.85, 0x5a8fd6, gb.x + 1.35, 0.3, gb.z - 0.15, 0.12, 0.035).kotak(1.36, 0.1, 0.72, 0xd8b070, gb.x + 1.35, 0.92, gb.z - 0.15, 0.12, 0.02).kotak(0.9, 0.05, 0.05, 0x8a6547, gb.x + 0.35, 0.62, gb.z - 0.02, 0.12, 0.015); for (const s of [-0.46, 0.46]) B.tambah(new THREE.CylinderGeometry(0.3, 0.3, 0.09, 12), 0x2b2b33, miring(gb.x + 1.35, 0.3, gb.z - 0.15 + s, Math.PI / 2, 0, 0), 0.025); for (let i = 0; i < 5; i++) B.tambah(new THREE.IcosahedronGeometry(0.2, 0), [0xffffff, 0xbfe6f5, 0xf2b93b][i % 3], taruh(gb.x + 0.85 + i * 0.25, 1.05 + (i % 2) * 0.1, gb.z - 0.2), 0.022); const tp = TOKOH.pulang; B.kotak(0.5, 0.32, 0.24, 0x35475f, tp.x + 0.45, 0, tp.z + 0.2, 0.3, 0.03).kotak(0.26, 0.06, 0.05, 0x35475f, tp.x + 0.45, 0.32, tp.z + 0.2, 0.3, 0.015); const q = TOKOH.kerja; B.kotak(0.55, 0.22, 0.36, 0xc99a62, q.x, 0.42, q.z + 0.32, 0, 0.03); for (let i = 0; i < 4; i++) B.kotak(0.1, 0.24, 0.24, [0xffffff, 0xf6d27a][i % 2], q.x - 0.18 + i * 0.12, 0.6, q.z + 0.32, 0, 0.02); this.pasang(B);
  }
  private e = new THREE.Euler(); private v = new THREE.Vector3(); private q = new THREE.Quaternion(); private sk = new THREE.Vector3(); private mm = new THREE.Matrix4();
  private letak(w: Warga, kepala: boolean) { const y = w.lompat + (w.tokoh && w.w === "difabel" ? 0.12 : 0), g = w.jalan !== undefined || w.ke ? Math.sin(this.tadi / 95 + w.asal[0] * 40) * 0.05 : Math.sin(this.tadi / 640 + w.x * 3) * 0.018; const b = w.bungkuk ?? 0; this.e.set(b, w.r, g, "YXZ"); this.sk.setScalar(w.s); this.v.set(w.x, y + (kepala ? Math.abs(Math.sin(this.tadi / 640 + w.z * 2)) * 0.03 : 0), w.z); return this.mm.compose(this.v, this.q.setFromEuler(this.e), this.sk); }
  private ukur() { const e = this.c.parentElement ?? this.c; this.lebar = e.clientWidth || 1; this.tinggi = e.clientHeight || 1; this.r.setSize(this.lebar, this.tinggi, false); this.k.aspect = this.lebar / this.tinggi; this.geser(this.bawah, this.kanan); }
  /** Lembar di bawah menutupi sebagian layar; pusat pandang digeser ke bagian yang masih terlihat. */
  geser(bawah: number, kanan = 0) { this.bawah = bawah; this.kanan = kanan; if (bawah || kanan) this.k.setViewOffset(this.lebar, this.tinggi, kanan / 2, bawah / 2, this.lebar, this.tinggi); else this.k.clearViewOffset(); this.k.updateProjectionMatrix(); }
  /** Kamera mendekat ke siswa sendiri. */
  keAku() { const w = this.W[this.W.length - 1]; this.kini = null; const d = this.lebar < this.tinggi ? 24 : 21; this.tujuan = { t: new THREE.Vector3(w.x, 0.8, w.z), p: new THREE.Vector3(w.x + 3, d * 0.8, w.z + d * 0.6) }; w.lompat = 0.001; (w as Warga & { v?: number }).v = 0.09; }
  pulang(langsung = false) { const tegak = this.lebar < this.tinggi, d = tegak ? 84 : this.p.bentang.pesisir ? 55 : 52; this.kini = null; const t = new THREE.Vector3(tegak ? 0.5 : 0, 0, tegak ? 0 : -0.7), p = new THREE.Vector3(Math.sin(0.42) * d * 0.72, d * 0.62, Math.cos(0.42) * d * 0.72); if (langsung) { this.k.position.copy(p).multiplyScalar(this.p.diam ? 1 : 1.9); this.o.target.copy(t); } this.tujuan = { p, t }; }
  /** Sudut kamera dicari sendiri: arah terdekat dari yang sekarang yang tidak terhalang atap atau pohon. */
  dekati(w: IdTokoh) { const t = TOKOH[w]; this.kini = w; this.sudut(t.x, t.z, t.kam, t.s); }
  keRumah() { this.kini = null; this.sudut(RUMAHKU[0], RUMAHKU[1], 0.15, 1, 15); }
  keKebun() { this.kini = null; const j = this.lebar < this.tinggi ? 1.95 : 1; this.tujuan = { t: new THREE.Vector3(KEBUN[0], 0.3, KEBUN[1]), p: new THREE.Vector3(KEBUN[0] + 0.8, 14 * j, KEBUN[1] + 5.2 * j) }; }
  /** Dari bawah menara, menghadap suar-suar jauh. */
  keMenara() { this.kini = null; const [x, z] = MENARA, d = this.lebar < this.tinggi ? 2.05 : 1.3; this.tujuan = { t: new THREE.Vector3(x, 4.7, z), p: new THREE.Vector3(x + 2.6 * d, 4.7 + 5 * d, z + 12.5 * d) }; }
  /** Benang antarwarga; kosong menyembunyikannya. */
  benang(L: Untai[], tebal = 1) { if (!this.jaring.g.parent) this.s.add(this.jaring.g); this.jaring.pasang(L, (w) => [TOKOH[w].x, 1.72 * TOKOH[w].s, TOKOH[w].z], tebal); }
  suar(n: number, langsung = false) { this.api.atur(n, langsung); }
  /** Kayu baru masuk ke api: baranya naik, dan orang sekampung menoleh kegirangan. */
  letup() { this.api.letup(); if (!this.p.diam) for (const w of this.W) if (Math.random() < 0.7) { w.lompat = 0.001; (w as Warga & { v?: number }).v = 0.06 + Math.random() * 0.05; } }
  keLokasi(l: IdLokasi) { if (l === "menara") { this.keMenara(); return; } this.kini = null; const [x, z] = LOKASI[l]; if (l === "angkot") { const d = this.lebar < this.tinggi ? 1.35 : 1.05; this.tujuan = { t: new THREE.Vector3(x + 0.05, 0.7, z + 0.6), p: new THREE.Vector3(x + 0.9 * d, 5.6 * d, z + 5.4 * d) }; return; } this.sudut(x, z + (l === "penunjuk" ? 0 : 2), l === "sekolah" ? -0.1 : 0.1, 1, l === "penunjuk" ? 15 : 20); }
  /** Berputar pelan mengelilingi kampung, untuk kisah yang diputar. */
  kelilingi(ya: boolean) { this.o.autoRotate = ya && !this.p.diam; this.o.autoRotateSpeed = 0.9; }
  /** Gambar kampung saat ini dengan judulnya, siap dikirim. Tidak memuat cerita atau nama siswa. */
  potret(judul: string, isi: string, langit: [string, string]): Promise<Blob | null> {
    const w = 1080, h = 1350, l = this.lebar, t = this.tinggi, pr = this.r.getPixelRatio(), pos = this.k.position.clone(), tar = this.o.target.clone(), cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d")!;
    this.layang.forEach((x) => { x.visible = false; }); this.burung.forEach((x) => { x.visible = false; }); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.k.clearViewOffset(); this.k.aspect = w / h; this.k.position.set(23, 47, 53); this.k.lookAt(0, -3.5, 0.5); this.k.updateProjectionMatrix(); this.r.render(this.s, this.k);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, langit[0]); gr.addColorStop(0.8, langit[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.drawImage(this.c, 0, 0, w, h); for (const [y0, y1] of [[0, 330], [h, h - 170]]) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, langit[0]); q.addColorStop(0.45, `${langit[0]}cc`); q.addColorStop(1, `${langit[0]}00`); g.fillStyle = q; g.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0)); }
    this.r.setPixelRatio(pr); this.r.setSize(l, t, false); this.k.position.copy(pos); this.o.target.copy(tar); this.k.aspect = l / t; this.geser(this.bawah, this.kanan); this.gantiWaktu(this.waktu);
    g.fillStyle = this.waktu === "malam" ? "#ffffff" : "#22304a"; g.textAlign = "center"; g.font = "900 78px Archivo, sans-serif"; g.fillText(judul, w / 2, 130, w - 100); g.font = "500 38px Archivo, sans-serif"; const baris: string[] = []; let b = ""; for (const k of isi.split(" ")) { if (g.measureText(`${b} ${k}`).width > w - 160) { baris.push(b); b = k; } else b = b ? `${b} ${k}` : k; } baris.push(b); baris.forEach((x, i) => g.fillText(x, w / 2, 195 + i * 50)); g.font = "700 32px Archivo, sans-serif"; g.fillText("Sulu, IOU Indonesia", w / 2, h - 50);
    return new Promise((ya) => cv.toBlob(ya, "image/png"));
  }
  private sudut(x: number, z: number, kam: number, s: number, jarak = 0) {
    const t = { x, z, kam, s }, d = (this.lebar < this.tinggi ? 19 : 17) - (jarak ? 17 - jarak : 0), pusat = new THREE.Vector3(t.x + 0.4, 0.9, t.z), kini = Math.atan2(this.k.position.x - this.o.target.x, this.k.position.z - this.o.target.z), sinar = new THREE.Raycaster(), arah = new THREE.Vector3(), titik = new THREE.Vector3();
    let nilai = Infinity, pilih = pusat; for (const naik of [0.5, 0.72, 0.95]) for (let i = -7; i <= 7; i++) {
      const a = t.kam + i * 0.2, p = new THREE.Vector3(pusat.x + Math.sin(a) * Math.cos(naik) * d, 0.9 + Math.sin(naik) * d, pusat.z + Math.cos(a) * Math.cos(naik) * d); let tutup = 0;
      for (const [s, y, b] of [[0, 1.3, 5], [0, 0.4, 3], [1.2, 0.5, 2], [2.4, 0.6, 1.5], [-1.2, 0.5, 1.5], [1, 2, 1], [3.6, 0.8, 1]]) { titik.set(t.x + Math.cos(a) * s, y * t.s + 0.1, t.z - Math.sin(a) * s); arah.copy(titik).sub(p); const j = arah.length(); sinar.set(p, arah.normalize()); sinar.far = j - 0.55; if (sinar.intersectObjects([this.benda, ...this.nyata.children], true).length) tutup += b; }
      const beda = Math.abs(Math.atan2(Math.sin(a - kini), Math.cos(a - kini))), n = tutup * 1.2 + beda * 0.5 + (naik - 0.5) * 1.6; if (n < nilai) { nilai = n; pilih = p; }
    }
    this.tujuan = { t: pusat, p: pilih };
  }
  lensa(w: IdWajah[] | null) { this.sorot = w ? new Set(w) : null; }
  /** 0 = kamu datang, 1 = setahun, 2 = sepuluh tahun. */
  ubah(w: IdTokoh | null, tahap = 0, r: Rupa | null = null) {
    this.nyata.children.forEach((c) => { c.visible = c.userData.w !== w; });
    this.hidup[0] = w && tahap ? [TOKOH[w].x, TOKOH[w].z, tahap > 1 ? 5.2 : 3.2] : null;
    this.kosongkan(this.perubahan); this.matahari.basi = true; this.tahap = tahap; const aku = this.W[this.W.length - 1], T = w ? TOKOH[w] : null; if (!w || !T) { aku.ke = [-2.9, -0.8]; for (const q of this.W) if (!q.aku && q.jalan === undefined && q.ke) q.ke = q.asal; return; }
    aku.ke = [T.x + 0.95, T.z + 0.55]; if (tahap || r) { this.susun(w, tahap, r, this.perubahan); this.tumbuh = this.p.diam ? 1 : 0; }
    const n = [0, 5, 14][tahap], D = this.W.filter((q) => !q.aku && !q.tokoh && q.jalan === undefined).sort((a, b) => Math.hypot(a.asal[0] - T.x, a.asal[1] - T.z) - Math.hypot(b.asal[0] - T.x, b.asal[1] - T.z)); const tempat: Array<[number, number]> = []; for (let i = 0; tempat.length < n && i < 90; i++) { const a = -0.4 + i * 2.399, r = 1.7 + i * 0.075, x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; if (this.lapang(x, z) && tempat.every((q) => Math.hypot(q[0] - x, q[1] - z) > 0.62)) tempat.push([x, z]); }
    D.forEach((q, i) => { if (i < tempat.length) q.ke = tempat[i]; else q.ke = q.ke ? q.asal : undefined; });
  }
  /** Yang dibangun siswa: perubahan untuk orangnya, ditambah satu benda dari idenya di tanah kosong terdekat. */
  private susun(w: IdTokoh, tahap: number, r: Rupa | null, ke: THREE.Object3D) {
    const T = TOKOH[w], G = new Tukang(); if (tahap && w !== "lain") G.gabung(ubahan(w, r ? Math.min(tahap, 1) : tahap), taruh(T.x, 0.03, T.z));
    if (r) { const isi: Array<[number, number]> = []; const mau = tahap > 1 ? 3 : 1; for (let i = 0; isi.length < mau && i < 150; i++) { const a = 0.5 + i * 2.399, j = 1.75 + i * 0.045, x = T.x + Math.cos(a) * j, z = T.z + Math.sin(a) * j; if ([[0, 0], [1, 0], [-1, 0], [0, 0.8], [0, -0.8], [0.8, 0.6], [-0.8, 0.6]].every(([p, q]) => this.lapang(x + p, z + q)) && isi.every((q) => Math.hypot(q[0] - x, q[1] - z) > 2.4) && Object.values(TOKOH).every((q) => q === T || Math.hypot(q.x - x, q.z - z) > 1.7)) isi.push([x, z]); }
      isi.forEach(([x, z], i) => G.gabung(rupa(i === 1 ? "lampu" : i === 2 ? "saung" : r), taruh(x, 0.03, z, Math.atan2(T.x - x, 6) * 0.3, tahap > 1 && !i ? 1.12 : 0.92))); }
    const m = this.pasang(G, ke); this.warnai(m); this.matahari.basi = true; }
  /** Yang sungguh sudah dikerjakan siswa menetap di kampungnya. */
  isiNyata(N: Nyata[], skill: number[]) {
    this.kosongkan(this.nyata); this.hidup = [this.hidup[0], ...N.slice(-15).map((n): [number, number, number] => [TOKOH[n.w].x, TOKOH[n.w].z, n.tahap > 1 ? 4.6 : 3])]; for (const n of N) { const g = new THREE.Group(); g.userData.w = n.w; this.susun(n.w, n.tahap, n.tahap ? n.rupa : null, g); this.nyata.add(g); }
    this.kosongkan(this.tanam); const T = new Tukang(); T.kotak(5.2, 0.06, 2.9, 0xc79a63, KEBUN[0], 0, KEBUN[1], 0, 0.04); for (let i = 0; i < 14; i++) for (const s of [-1.5, 1.5]) T.kotak(0.1, 0.34, 0.1, 0xfffaf0, KEBUN[0] - 2.6 + i * 0.4, 0, KEBUN[1] + s, 0, 0.022); skill.forEach((n, i) => { const [x, z] = petakKebun(i); tanaman(T, x, z, n, i); }); this.warnai(this.pasang(T, this.tanam)); this.matahari.basi = true;
  }
  private kosongkan(g: THREE.Object3D) { g.traverse((x) => { const m = x as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); }); g.clear(); }
  private warnai(m: THREE.Object3D) { (m.parent?.children ?? [m]).forEach((x) => this.beriWarna(x as THREE.Mesh)); }
  private beriWarna(x: THREE.Mesh) { const m = x.material as THREE.MeshBasicMaterial & { userData: { dasar?: THREE.Color } }; if (!m?.color || x.userData.nyala || m.blending === THREE.AdditiveBlending) return; const [t, g] = WARNA[this.waktu]; m.userData.dasar ??= m.color.clone(); if (m.side === THREE.BackSide || m.userData.garis) m.color.setHex(g); else m.color.copy(m.userData.dasar).multiply(new THREE.Color(t)); }
  /** Pagi sampai malam; malam menyalakan lampu rumah. */
  gantiWaktu(w: Waktu) { this.waktu = w; this.s.traverse((x) => { if ((x as THREE.Mesh).isMesh) this.beriWarna(x as THREE.Mesh); }); U.uGelap.value.setHex(WARNA[w][0]); this.matahari.atur(w); if (this.laut) this.laut.uniforms.gelap.value.setHex(WARNA[w][0]); this.lampu.visible = w === "malam"; this.layang.forEach((l) => { l.visible = w !== "malam"; }); this.burung.forEach((x) => { x.visible = w !== "malam" && !this.p.diam; }); }
  /** Orang yang diceritakan siswa sendiri ikut hadir di kampung. */
  hadirkan(ada: boolean) { const w = this.W.find((q) => q.w === "lain"); if (w) { w.s = ada ? TOKOH.lain.s : 0; if (ada) { w.lompat = 0.001; (w as Warga & { v?: number }).v = 0.09; } } }
  /** Mengetuk tanah: siswa berjalan ke sana. */
  private melangkah(e: PointerEvent, b: DOMRect) {
    this.sinar.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), this.k); this.sinar.far = 300; const q = this.sinar.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); if (!q || !this.lapang(q.x, q.z)) return;
    const a = this.W[this.W.length - 1]; a.ke = [q.x, q.z]; this.tanda.position.set(q.x, 0.05, q.z); this.tanda.visible = true; this.tandaMs = this.tadi; this.c.dispatchEvent(new CustomEvent("melangkah"));
  }
  private ketuk(e: PointerEvent) { const b = this.c.getBoundingClientRect(); let k = THREE.MathUtils.clamp(900 / this.k.position.distanceTo(this.o.target), 13, 30), s: Warga | null = null; for (let i = 0; i < this.p.skill.length; i++) { const [x, z] = petakKebun(i); this.v.set(x, 0.4, z).project(this.k); if (Math.hypot((this.v.x * 0.5 + 0.5) * b.width - (e.clientX - b.left), (-this.v.y * 0.5 + 0.5) * b.height - (e.clientY - b.top)) < 20) { this.c.dispatchEvent(new CustomEvent("tanaman", { detail: i })); return; } } for (const w of this.W) { if (w.aku || !w.s) continue; this.v.set(w.x, 0.8 * w.s, w.z).project(this.k); const d = Math.hypot((this.v.x * 0.5 + 0.5) * b.width - (e.clientX - b.left), (-this.v.y * 0.5 + 0.5) * b.height - (e.clientY - b.top)); if (d < k) { k = d; s = w; } } { let hd = Math.min(k, 26), hi: IdHal | null = null; for (const [id, [x, z]] of this.hal) { this.v.set(x, id === "lampu" ? 1.5 : 0.35, z).project(this.k); const d = Math.hypot((this.v.x * 0.5 + 0.5) * b.width - (e.clientX - b.left), (-this.v.y * 0.5 + 0.5) * b.height - (e.clientY - b.top)); if (d < hd) { hd = d; hi = id; } } if (hi) { this.c.dispatchEvent(new CustomEvent("hal", { detail: hi })); return; } } if (!s) {
      // Bangunan mana yang diketuk: titik yang kena sinar, lalu tempat terdekat darinya.
      this.sinar.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), this.k); this.sinar.far = 300; const kena = this.sinar.intersectObject(this.benda, false)[0]?.point;
      const u = this.sinar.ray.distanceToPoint(new THREE.Vector3(LOKASI.penunjuk[0], 1.3, LOKASI.penunjuk[1])) < 0.9 ? "penunjuk" as IdLokasi : kena && (Object.keys(LOKASI) as IdLokasi[]).find((l) => Math.hypot(LOKASI[l][0] - kena.x, LOKASI[l][1] - kena.z) < (l === "sekolah" ? 3.3 : l === "masjid" ? 3.2 : l === "menara" ? 2.3 : 1.9));
      if (u) { this.c.dispatchEvent(new CustomEvent("lokasi", { detail: u })); return; } if (kena && Math.hypot(kena.x - RUMAHKU[0], kena.z - 2.6) < 1.9) { this.c.dispatchEvent(new CustomEvent("lokasi", { detail: "rumah" })); return; }
      this.melangkah(e, b); }
    if (s) { s.lompat = 0.001; (s as Warga & { v?: number }).v = 0.075; if (s.penjaga) this.c.dispatchEvent(new CustomEvent("lokasi", { detail: "menara" })); else if (s.tokoh && s.w) this.c.dispatchEvent(new CustomEvent("tokoh", { detail: s.w })); else this.p.onSapa?.(e.clientX - b.left, e.clientY - b.top); } }
  private gerak = (ms: number) => {
    // HP yang lambat: ketajaman diturunkan bertahap sampai geraknya lancar lagi.
    const jeda = ms - this.tadi; if (jeda > 0 && jeda < 400) { this.berat += (jeda - this.berat) * 0.04; if (this.berat > 34 && ms - this.turun > 2500 && this.r.getPixelRatio() > 0.8) { this.turun = ms; this.r.setPixelRatio(Math.max(0.8, this.r.getPixelRatio() * 0.75)); this.ukur(); } else if (this.berat > 42 && ms - this.turun > 3500 && this.hiasan.length && this.sisa > 1) { this.turun = ms; U.uHemat.value = 2; this.hiasan.shift()!.visible = false; } }
    const dt = Math.min(0.05, (ms - this.tadi) / 1000 || 0.016), diam = this.p.diam; this.tadi = ms; const lj = 1 - Math.exp(-dt * 3.1);
    if (this.tujuan) { const a = diam ? 1 : lj; this.k.position.lerp(this.tujuan.p, a); this.o.target.lerp(this.tujuan.t, a); if (this.k.position.distanceTo(this.tujuan.p) < 0.05) this.tujuan = null; }
    this.o.update(); this.o.target.x = THREE.MathUtils.clamp(this.o.target.x, -13, 13); this.o.target.z = THREE.MathUtils.clamp(this.o.target.z, -13, 13);
    U.uT.value = diam ? 4 : ms / 1000; this.udara.gerak(ms, diam, this.waktu === "malam"); this.warnaiPeta(ms, diam); if (this.laut) { this.laut.uniforms.t.value = diam ? 0 : ms / 1000; if (!diam) this.kapal.forEach((k, i) => { k.position.y = -0.62 + Math.sin(ms / 800 + i * 2) * 0.09; k.rotation.z = Math.sin(ms / 950 + i) * 0.06; }); } if (!diam) { this.layang.forEach((l, i) => { l.position.y += Math.sin(ms / 900 + i * 2) * 0.006; l.rotation.z = 0.3 + Math.sin(ms / 700 + i) * 0.18; l.rotation.y = 0.4; }); }
    if (this.tanda.visible) { const u = (ms - this.tandaMs) / 1100; (this.tanda.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - u); this.tanda.scale.setScalar(1 + u * 0.6); if (u >= 1) this.tanda.visible = false; }
    if (!diam) { for (const h of this.hewan) { const dx = h.ke[0] - h.g.position.x, dz = h.ke[1] - h.g.position.z, d = Math.hypot(dx, dz); if (d > 0.05) { const l = Math.min(d, dt * 0.8); h.g.position.x += (dx / d) * l; h.g.position.z += (dz / d) * l; h.g.position.y = 0.03 + Math.abs(Math.sin(ms / 70)) * 0.04; h.g.rotation.y = Math.atan2(dx, dz); h.g.rotation.x = 0; } else { h.g.rotation.x = Math.max(0, Math.sin(ms / 260 + h.x * 9)) * 0.55; if (ms > h.t) { h.t = ms + 2200 + Math.random() * 4200; const a = Math.random() * 6.28, r = Math.random() * 1.5, x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r; if (this.lapang(x, z)) h.ke = [x, z]; } } }
      this.burung.forEach((g, i) => { const u = ms / 9000 - (i + 1) * 0.045, r = 15 + (i % 2) * 0.7; g.position.set(Math.cos(u) * r, 9.5 + Math.sin(u * 3 + i) * 0.5, Math.sin(u) * r - 3); g.rotation.y = -u; for (const m of g.children) m.rotation.z = Math.sin(ms / 130 + i) * 0.5 * (m.userData.s as number); }); }
    U.uHidup.value.forEach((v, i) => { const h = this.hidup[i]; if (h) { if (v.x !== h[0] || v.y !== h[1]) v.set(h[0], h[1], 0); v.z += (h[2] - v.z) * (this.p.diam ? 1 : Math.min(1, dt * 1.6)); } else v.z = 0; });
    if (this.tumbuh < 1) this.tumbuh = Math.min(1, this.tumbuh + dt * 1.7); const tb = this.tumbuh, pl = tb < 1 ? 1 + 2.2 * (tb - 1) ** 3 + 1.2 * (tb - 1) ** 2 : 1; this.perubahan.scale.set(1, Math.max(0.01, pl), 1);
    for (const w of this.W as Array<Warga & { v?: number }>) {
      if (w.jalan !== undefined && !diam) { w.asal[0] = (w.asal[0] + (w.laju! * dt) / 27 + 1) % 1; const k = this.jalur[w.jalan], u = Math.min(0.985, Math.max(0.015, w.asal[0])), p = k.getPoint(u), t = k.getTangent(u); w.x = p.x - t.z * w.asal[1]; w.z = p.z + t.x * w.asal[1]; w.r = Math.atan2(t.x, t.z) + (w.laju! < 0 ? Math.PI : 0); }
      if (w.ke) { const dx = w.ke[0] - w.x, dz = w.ke[1] - w.z, d = Math.hypot(dx, dz); if (d < 0.06 || diam) { [w.x, w.z] = w.ke; const T = this.kini ? TOKOH[this.kini] : null; if (T) w.r = Math.atan2(T.x - w.x, T.z - w.z); if (w.ke === w.asal) w.ke = undefined; } else { const l = Math.min(d, dt * Math.max(2.6, d * 1.6)); w.x += (dx / d) * l; w.z += (dz / d) * l; w.r = Math.atan2(dx, dz); } }
      const nyala = this.sorot && w.w && w.w !== "lain" && this.sorot.has(w.w); if (nyala && !diam) w.lompat = Math.abs(Math.sin(ms / 260 + w.x)) * 0.32; else if (w.v !== undefined && w.lompat > 0) { w.lompat += w.v; w.v -= dt * 0.42; if (w.lompat <= 0) w.lompat = 0; } else if (!nyala) w.lompat *= 0.8;
      const pd = this.sorot && !nyala && !w.aku ? 0.86 : 0; w.pudar += (pd - w.pudar) * lj;
    }
    const c = new THREE.Color(); for (const b of this.bagian) { b.milik.forEach((i, j) => { const w = this.W[i], m = b.m(w); b.badan.setMatrixAt(j, m); b.garis.setMatrixAt(j, m); c.setHex(b.warna(w)); if (w.pudar > 0.01) c.lerp(PUTIH, w.pudar); if (w.aku && b.warna(w) === 0xffc22e) c.copy(EMAS); b.badan.setColorAt(j, c); }); b.badan.instanceMatrix.needsUpdate = b.garis.instanceMatrix.needsUpdate = true; if (b.badan.instanceColor) b.badan.instanceColor.needsUpdate = true; }
    this.W.forEach((w, i) => { const s = w.s * (1 - Math.min(0.5, w.lompat)); this.mm.makeScale(s, 1, s).setPosition(w.x - 0.06, 0.045, w.z - 0.04); this.bayang.setMatrixAt(i, this.mm); }); this.bayang.instanceMatrix.needsUpdate = true;
    const L: Partial<Record<IdTokoh | "rumahku" | "kebun" | IdLokasi, { x: number; y: number; depan: boolean }>> = {}, ke = (x: number, y: number, z: number) => { this.v.set(x, y, z).project(this.k); return { x: (this.v.x * 0.5 + 0.5) * this.lebar, y: (-this.v.y * 0.5 + 0.5) * this.tinggi, depan: this.v.z < 1 }; }; L.rumahku = ke(RUMAHKU[0], 2.1, RUMAHKU[1] - 0.9); L.kebun = ke(KEBUN[0], 1.3, KEBUN[1]); for (const l of Object.keys(LOKASI) as IdLokasi[]) L[l] = ke(LOKASI[l][0], LOKASI[l][2] + 0.7, LOKASI[l][1]); for (const w of this.W) if (w.tokoh) L[w.w!] = ke(w.x, 1.72 * w.s + w.lompat, w.z); const a = this.W[this.W.length - 1]; this.tiap(L, ke(a.x, 1.85, a.z));
    this.jaring.gerak(ms, diam); this.api.gerak(ms, lj, diam, this.waktu === "malam");
    if (this.tumbuh < 1) this.matahari.basi = true; this.matahari.rekam(this.r, this.s); this.r.render(this.s, this.k); if (this.p.onSiap) { this.p.onSiap(); this.p.onSiap = undefined; } this.raf = requestAnimationFrame(this.gerak);
  };
  buang() { cancelAnimationFrame(this.raf); this.lepas.forEach((f) => f()); this.o.dispose(); this.s.traverse((x) => { const m = x as THREE.Mesh; m.geometry?.dispose(); const t = m.material as THREE.MeshBasicMaterial | undefined; t?.map?.dispose(); t?.dispose?.(); }); this.matahari.buang(); this.r.dispose(); }
}
