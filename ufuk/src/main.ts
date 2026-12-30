import "@fontsource-variable/newsreader/opsz.css"; import "@fontsource-variable/dm-sans/wght.css"; import "./gaya.css";
import * as T from "three";
import { KECIL, Sosok, TEBING, U, bunga, burung, jalanX, langit, nyala, padang, serbuk, tekstur, tinggi } from "./alam";
import { KISAH, P, PENJAGA, type Kata } from "./kata";
const $ = <E extends HTMLElement>(s: string) => document.querySelector<E>(s)!, tenang = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t, halus = (t: number) => t * t * (3 - 2 * t), jepit = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const LETAK: Record<string, [number, number]> = { rimba: [-25, -56], angin: [22, -92], eroh: [-19, -126], suar: [4, -168], penjaga: [jalanX(-27) + 3.4, -27] };
type Mode = "muka" | "jalan" | "bicara" | "menyala" | "tamat";
async function mulai() {
  const K = KECIL ? "-k" : "";
  const [ts, tf, tm, tb, tt, td, tr, tj] = await Promise.all([tekstur(`siang${K}.webp`, false, false), tekstur(`fajar${K}.webp`, false, false), tekstur("topeng.webp", false, false), tekstur(`flora${K}.webp`), tekstur("tokoh.webp"), tekstur("benda.webp"), tekstur("rumput.webp", true), tekstur("jalan.webp", true)]);
  const cv = $<HTMLCanvasElement>("#layar"), R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); R.outputColorSpace = T.LinearSRGBColorSpace; T.ColorManagement.enabled = false; R.setClearColor(0x9cc3e2);
  const S = new T.Scene(), C = new T.PerspectiveCamera(40, 1, .3, 1800), lg = langit(ts, tf, tm), bg = bunga(tb), sb = serbuk(), br = burung(); S.add(lg, padang(tr, tj), bg, sb, br);
  // tokoh dan benda
  const aku = new Sosok(tt, 8, 4, 1.72, 2.4, 24), jaga = new Sosok(tt, 8, 4, 1.72, 2.4, 27).taruh(...LETAK.penjaga), pohon = new Sosok(td, 5, 1, 11.4, 16, 0, .10).taruh(...LETAK.rimba, -.15), menara = new Sosok(td, 5, 1, 6.8, 9.6, 1).taruh(...LETAK.angin, -.1), cadas = new Sosok(td, 5, 1, 9.2, 13, 2).taruh(...LETAK.eroh, -.2), suar = new Sosok(td, 5, 1, 6.6, 9.3, 3).taruh(...LETAK.suar, -.15), baling = new Sosok(td, 5, 1, 6, 8.4, 4);
  baling.o.geometry.translate(0, -8.4 * .6444, 0); baling.o.position.set(LETAK.angin[0] + .1, menara.o.position.y + 7.55, LETAK.angin[1] + .15); S.add(jaga.o, pohon.o, menara.o, baling.o, cadas.o, suar.o, aku.o);
  // bayangan lembut di kaki
  const bay = (s: number) => { const m = new T.Mesh(new T.PlaneGeometry(s, s * .55).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;void main(){float r=length(u-.5)*2.;gl_FragColor=vec4(.06,.10,.16,smoothstep(1.,.1,r)*.42);}" })); S.add(m); return m; };
  const by = bay(2.4); for (const [o, s] of [[jaga, 2.4], [pohon, 9], [menara, 7], [cadas, 12], [suar, 8]] as Array<[Sosok, number]>) { const b = bay(s); b.position.copy(o.o.position); b.position.y += .32; }
  // bara di tiap kisah, dan bara yang ikut
  const bara = KISAH.map((k, i) => { const g = nyala(0, 5.2, i), [x, z] = LETAK[k.id]; const p = new T.Vector3(x + (k.id === "rimba" ? 4 : k.id === "angin" ? 0 : 1.8), tinggi(x, z) + 2.1, z + 1.6); g.position.copy(p); S.add(g); const jauh = nyala(0, 26, i + 4); jauh.position.copy(p); jauh.material.uniforms.kuat.value = .34; S.add(jauh); return { k, g, jauh, p, ambil: false, t: 0 }; });
  const api = nyala(1, 5.6, 3), apiG = nyala(0, 34, 7); api.position.copy(suar.o.position).add(new T.Vector3(0, 11.9, .2)); apiG.position.copy(api.position); api.visible = apiG.visible = false; S.add(api, apiG);
  const lentera = nyala(0, 3, 9); lentera.position.copy(jaga.o.position).add(new T.Vector3(.5, 1.95, .1)); S.add(lentera);
  let mode: Mode = "muka", ax = jalanX(-9), az = -9, arah: "belakang" | "depan" | "sisi" = "belakang", balik = 1, langkah = 0, kec = 0, sapa = 0, t0 = performance.now(), px = 1.5, wkt = 0, jarak = 30, naik = 4.2, tuju = { j: 30, n: 4.2 }, pindah = 0, siap = false;
  const cam = new T.Vector3(), lihat = { x: 0, h: .66 };
  const L = () => innerWidth / innerHeight, potret = () => L() < .85;
  function ukur() { const w = innerWidth, h = innerHeight; R.setPixelRatio(px); R.setSize(w, h, false); C.aspect = w / h; C.fov = potret() ? 60 : L() < 1.35 ? 48 : L() > 2 ? 34 : 40; C.updateProjectionMatrix(); sb.material.uniforms.px.value = h * px; const hf = Math.atan(Math.tan(C.fov * Math.PI / 360) * C.aspect); lg.rotation.y = -jepit(.82 - hf, 0, potret() ? .37 : .22); }
  px = Math.min(devicePixelRatio || 1, KECIL ? 1.6 : 1.75); ukur(); addEventListener("resize", ukur);
  // ---------- masukan ----------
  const tk = new Set<string>(), jari = { id: -1, x0: 0, y0: 0, dx: 0, dy: 0 }, peta: Record<string, string> = { arrowup: "u", w: "u", arrowdown: "s", s: "s", arrowleft: "b", a: "b", arrowright: "t", d: "t" };
  addEventListener("keydown", (e) => { const k = peta[e.key.toLowerCase()]; if (mode !== "muka" && k) { tk.add(k); e.preventDefault(); } if ((e.key === "Enter" || e.key === " " || e.key.toLowerCase() === "e") && document.activeElement?.tagName !== "BUTTON" && document.activeElement?.tagName !== "A") { if (mode === "bicara") { lanjut(); e.preventDefault(); } else if (mode === "jalan" && dekat) { dekat.f(); e.preventDefault(); } } });
  addEventListener("keyup", (e) => { const k = peta[e.key.toLowerCase()]; if (k) tk.delete(k); }); addEventListener("blur", () => tk.clear());
  const tongkat = $("#tongkat"), biji = $("#biji");
  cv.addEventListener("pointerdown", (e) => { if (mode === "bicara") return lanjut(); if (mode !== "jalan" && mode !== "tamat") return; jari.id = e.pointerId; jari.x0 = e.clientX; jari.y0 = e.clientY; jari.dx = jari.dy = 0; cv.setPointerCapture(e.pointerId); tongkat.style.translate = `${e.clientX}px ${e.clientY}px`; tongkat.hidden = false; biji.style.translate = "0 0"; });
  cv.addEventListener("pointermove", (e) => { if (e.pointerId !== jari.id) return; let x = e.clientX - jari.x0, y = e.clientY - jari.y0; const d = Math.hypot(x, y), m = 54; if (d > m) { x *= m / d; y *= m / d; } jari.dx = x / m; jari.dy = y / m; biji.style.translate = `${x}px ${y}px`; });
  const lepas = (e: PointerEvent) => { if (e.pointerId === jari.id) { jari.id = -1; jari.dx = jari.dy = 0; tongkat.hidden = true; } }; cv.addEventListener("pointerup", lepas); cv.addEventListener("pointercancel", lepas);
  // ---------- percakapan ----------
  let antre: Kata[] = [], ke = 0, sesudah: (() => void) | null = null, ketik = 0, penuh = ""; const kotak = $("#bicara");
  function tampil() { const k = antre[ke]; $("#nama").textContent = k.n || ""; $("#nama").hidden = !k.n; penuh = k.t; clearInterval(ketik); let i = tenang ? penuh.length : 0; const el = $("#ucap"); $("#baca").textContent = `${k.n ? k.n + ": " : ""}${k.t}`; const tulis = () => { el.innerHTML = ""; el.append(penuh.slice(0, i)); const s = document.createElement("span"); s.textContent = penuh.slice(i); s.style.opacity = "0"; el.append(s); kotak.classList.toggle("penuh", i >= penuh.length); if (i >= penuh.length) clearInterval(ketik); i += 1; }; tulis(); if (!tenang) ketik = window.setInterval(tulis, 24); }
  function bicara(k: Kata[], f: () => void) { antre = k; ke = 0; sesudah = f; mode = "bicara"; $("#petunjuk").classList.remove("ya"); kotak.hidden = false; tombol.hidden = true; tongkat.hidden = true; jari.id = -1; jari.dx = jari.dy = 0; tuju = { j: 17, n: 2.9 }; tampil(); }
  function lanjut() { if (!kotak.classList.contains("penuh")) { clearInterval(ketik); $("#ucap").textContent = penuh; kotak.classList.add("penuh"); return; } if (++ke < antre.length) return tampil(); kotak.hidden = true; mode = "jalan"; dekat = null; tuju = { j: 30, n: 4.2 }; const f = sesudah; sesudah = null; f?.(); }
  kotak.addEventListener("click", lanjut);
  // ---------- tujuan ----------
  const tujuan = (i: number) => { const e = $("#tujuan"); e.textContent = P.tujuan[i]; e.hidden = !P.tujuan[i]; }; const punya = () => bara.filter((b) => b.ambil).length;
  const hitung = () => { document.querySelectorAll("#kantong i").forEach((e, i) => e.classList.toggle("ada", i < punya())); $("#kantong").setAttribute("aria-label", `${punya()} dari 3 bara`); };
  function kabari(j: string, t: string) { const e = $("#kabar"); e.innerHTML = ""; const a = document.createElement("b"), b = document.createElement("span"); a.textContent = j; b.textContent = t; e.append(a, b); e.classList.add("ya"); setTimeout(() => e.classList.remove("ya"), 4200); }
  interface Titik { x: number; z: number; r: number; y: number; teks: string; ada: () => boolean; f: () => void }
  const TITIK: Titik[] = [
    { x: LETAK.penjaga[0], z: LETAK.penjaga[1], r: 5, y: 3, teks: P.bicara, ada: () => true, f: () => { const i = suarNyala ? 3 : sapa === 0 ? 0 : punya() < 3 ? 1 : 2; bicara(PENJAGA[i], () => { if (!sapa) { sapa = 1; if (punya() < 3) tujuan(1); } }); } },
    ...bara.map((b) => ({ x: b.p.x, z: b.p.z, r: 7.5, y: 4.2, teks: b.k.judul, ada: () => !b.ambil, f: () => bicara(b.k.kata, () => { b.ambil = true; b.t = wkt; hitung(); kabari(P.dapat, b.k.bara); tujuan(punya() < 3 ? 1 : 2); }) })),
    { x: LETAK.suar[0], z: LETAK.suar[1], r: 8, y: 6, teks: P.nyala, ada: () => !suarNyala, f: () => { if (punya() < 3) return bicara([{ t: P.kurang(punya()) }], () => tujuan(1)); menyala(); } } ];
  let dekat: Titik | null = null, suarNyala = false; const tombol = $<HTMLButtonElement>("#dekat"); tombol.addEventListener("click", () => { if (mode === "jalan") dekat?.f(); });
  // ---------- menyala ----------
  let mulaiN = 0;
  function menyala() { mode = "menyala"; mulaiN = wkt; tombol.hidden = true; tujuan(3); $("#atas").classList.add("sepi"); arah = "belakang"; tuju = { j: potret() ? 40 : 46, n: 7.5 }; }
  function tamat() { mode = "tamat"; const e = $("#tamat"); e.hidden = false; requestAnimationFrame(() => e.classList.add("ya")); $("#jelajah").focus({ preventScroll: true }); }
  $("#jelajah").addEventListener("click", () => { $("#tamat").classList.remove("ya"); setTimeout(() => ($("#tamat").hidden = true), 600); mode = "jalan"; tuju = { j: 30, n: 4.2 }; $("#atas").classList.remove("sepi"); });
  $("#ulang").addEventListener("click", () => location.reload());
  // ---------- muka ----------
  let masukT = -1; const muka = $("#muka");
  $("#mulai").addEventListener("click", () => { if (masukT >= 0) return; masukT = wkt; muka.classList.add("pergi"); setTimeout(() => { muka.hidden = true; $("#atas").hidden = false; $("#petunjuk").textContent = P.gerak; $("#petunjuk").classList.add("ya"); tujuan(0); mode = "jalan"; ($("#mulai") as HTMLElement).blur(); }, tenang ? 900 : 3300); if (bunyi) suara(true); });
  // ---------- angin (tanpa musik) ----------
  let AC: AudioContext | null = null, gn: GainNode | null = null, bunyi = false;
  function suara(n: boolean) { if (n && !AC) { AC = new AudioContext(); const b = AC.createBuffer(1, AC.sampleRate * 6, AC.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) { q = q * .985 + (Math.random() * 2 - 1) * .06; d[i] = q * Math.min(1, i / 9000, (d.length - i) / 9000); } const s = AC.createBufferSource(); s.buffer = b; s.loop = true; const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 520; const o = AC.createOscillator(), og = AC.createGain(); o.frequency.value = .09; og.gain.value = 240; o.connect(og).connect(f.frequency); gn = AC.createGain(); gn.gain.value = 0; s.connect(f).connect(gn).connect(AC.destination); s.start(); o.start(); } if (AC) void AC.resume(); gn?.gain.linearRampToValueAtTime(n ? .55 : 0, AC!.currentTime + 1.2); }
  $("#bunyi").addEventListener("click", (e) => { bunyi = !bunyi; (e.currentTarget as HTMLElement).setAttribute("aria-pressed", String(bunyi)); (e.currentTarget as HTMLElement).setAttribute("aria-label", bunyi ? "Matikan suara angin" : "Nyalakan suara angin"); suara(bunyi); });
  // ---------- putaran ----------
  const v = new T.Vector3(); let laju = 1, tetap = false, lama = 0, hit = 0, jml = 0;
  function gambar(now: number) {
    const dt = Math.min(.05, (now - t0) / 1000) * laju; t0 = now; wkt += dt; U.waktu.value = wkt;
    if (siap && !tetap && !document.hidden) { jml += dt; if (++hit >= 45) { const f = hit / jml; if (f < 34 && px > .8) { px = Math.max(.8, px * .84); ukur(); } hit = jml = 0; } }
    // jalan
    let gx = 0, gz = 0; if (mode === "jalan") { gx = (tk.has("t") ? 1 : 0) - (tk.has("b") ? 1 : 0) + jari.dx; gz = (tk.has("s") ? 1 : 0) - (tk.has("u") ? 1 : 0) + jari.dy; }
    const g = Math.hypot(gx, gz); if (g > 1) { gx /= g; gz /= g; } const m = Math.min(1, g); kec = lerp(kec, m > .12 ? m : 0, 1 - Math.exp(-dt * 9));
    if (m > .12) { const l = 7.4 * dt; let nx = ax + gx * l, nz = az + gz * l; nx = jepit(nx, -46, 46); nz = jepit(nz, TEBING + 5, 9); for (const [k, r] of [["rimba", 1.5], ["angin", 2.6], ["eroh", 4], ["suar", 3.1], ["penjaga", 1.1]] as Array<[string, number]>) { const [x, z] = LETAK[k], dx = nx - x, dz = (nz - z) * 1.6, d = Math.hypot(dx, dz); if (d < r) { nx = x + dx / d * r; nz = z + dz / d * r / 1.6; } } ax = nx; az = nz; langkah += dt * 10.5 * m; if (Math.abs(gx) > Math.abs(gz) * 1.15) { arah = "sisi"; balik = gx > 0 ? 1 : -1; } else arah = gz < 0 ? "belakang" : "depan"; $("#petunjuk").classList.remove("ya"); }
    const br0 = arah === "belakang" ? 0 : arah === "depan" ? 8 : 16; aku.pakai(kec > .12 ? br0 + (Math.floor(langkah) % 8) : 24 + br0 / 8); aku.m.uniforms.balik.value = arah === "sisi" ? balik : 1; aku.taruh(ax, az, -.04); by.position.set(ax, tinggi(ax, az) + .10, az); jaga.pakai(27 + Math.floor(wkt * 1.6) % 4); baling.m.uniforms.putar.value = -wkt * (1.5 + .5 * Math.sin(wkt * .4));
    bg.material.uniforms.orang.value.copy(aku.o.position);
    // muka ke padang: hari mundur ke fajar, mata turun mengikuti pejalan
    const q = masukT < 0 ? 0 : jepit((wkt - masukT) / (tenang ? .8 : 4.6), 0, 1), qh = halus(q); if (mode !== "menyala" && !suarNyala) U.fajar.value = halus(jepit(q * 1.35 - .12, 0, 1));
    if (mode === "menyala") { const s = wkt - mulaiN; bara.forEach((b, i) => { b.t = -1; const w = halus(jepit((s - i * .35) / 1.5, 0, 1)); b.g.position.lerpVectors(v.copy(aku.o.position).add(new T.Vector3(Math.cos(i * 2.1) * 1.1, 1.7, 0)), api.position, w); b.g.position.y += Math.sin(w * Math.PI) * 3; b.g.visible = w < .99; });
      if (s > 2.3) { suarNyala = true; api.visible = apiG.visible = true; const n = jepit((s - 2.3) / 1.2, 0, 1); api.material.uniforms.kuat.value = n; api.scale.setScalar(.5 + .5 * n); apiG.material.uniforms.kuat.value = .5 * n; const b = jepit((s - 2.9) / (tenang ? 2 : 7.5), 0, 1); U.gel.value = b * b * 330; lg.material.uniforms.buka.value = b; if (b >= 1) { U.fajar.value = 0; U.gel.value = -1; lg.material.uniforms.buka.value = 0; apiG.material.uniforms.kuat.value = .22; tamat(); } } }
    // bara
    const lp = U.lampu.value; bara.forEach((b, i) => { const f = U.fajar.value; if (!b.ambil) { b.g.position.y = b.p.y + Math.sin(wkt * 1.3 + i * 2) * .25; b.jauh.material.uniforms.kuat.value = .04 + .36 * f * jepit((Math.hypot(b.p.x - ax, b.p.z - az) - 6) / 30, .12, 1); b.g.material.uniforms.kuat.value = .22 + .78 * f; lp[i].set(b.p.x, b.p.y, b.p.z, f); } else { b.jauh.visible = false; if (b.t >= 0) { const s = Math.min(1, (wkt - b.t) / 1.4), a = wkt * .9 + i * 2.094; v.set(ax + Math.cos(a) * 1.15, tinggi(ax, az) + 1.9 + Math.sin(wkt * 1.7 + i) * .22, az + Math.sin(a) * .8); b.g.position.lerp(v, s < 1 ? s * s * .3 : 1 - Math.exp(-dt * 7)); b.g.scale.setScalar(lerp(b.g.scale.x, .42, 1 - Math.exp(-dt * 3))); } lp[i].set(b.g.position.x, b.g.position.y, b.g.position.z, b.g.visible ? .62 * f : 0); } b.g.quaternion.copy(C.quaternion); b.jauh.quaternion.copy(C.quaternion); });
    lp[3].set(jaga.o.position.x + .5, jaga.o.position.y + 1.9, jaga.o.position.z + .4, .8 * U.fajar.value); lentera.material.uniforms.kuat.value = .35 + .5 * U.fajar.value; lp[4].set(api.position.x, api.position.y, api.position.z + 2, suarNyala ? 1.6 * U.fajar.value : 0); apiG.quaternion.copy(C.quaternion);
    // kamera: ufuk selalu terlihat, orangnya kecil
    pindah = 1 - Math.exp(-dt * 1.5); jarak = lerp(jarak, tuju.j * (potret() ? .92 : 1), pindah); naik = lerp(naik, tuju.n, pindah); const mx = jalanX(10) + (potret() ? .3 : -.9), hy = tinggi(mx, 23);
    const kx = ax * .90 + jalanX(az + jarak) * .10, kz = az + jarak, ky = Math.max(tinggi(kx, kz) + 1.9, tinggi(kx, kz - 7) + 1.7, tinggi(ax, az) + naik);
    if (q < 1) cam.set(lerp(mx, kx, qh), lerp(hy + 2.05 + Math.sin(wkt * .35) * .05, ky, qh), lerp(23, kz, qh)); else { const s = 1 - Math.exp(-dt * 3.2); cam.set(lerp(cam.x, kx, s), lerp(cam.y, ky, s), lerp(cam.z, kz, s)); }
    C.position.copy(cam); const hz = potret() ? lerp(.70, .62, qh) : lerp(.68, .60, qh), nd = mode === "menyala" || mode === "tamat" ? .72 : mode === "bicara" ? (potret() ? .47 : .45) : hz; lihat.h = lerp(lihat.h, nd, q < 1 ? 1 : pindah); const ny = Math.atan((lihat.h - .5) * 2 * Math.tan(C.fov * Math.PI / 360)); lihat.x = lerp(lihat.x, jepit((ax - cam.x) * .012, -.10, .10), .05); C.rotation.set(ny, -lihat.x, 0, "YXZ"); C.updateMatrixWorld();
    lg.position.copy(cam); br.position.set(cam.x - 60 + (wkt * 5) % 380, cam.y + 96, cam.z - 330); sb.material.uniforms.inti.value.set(cam.x, tinggi(cam.x, cam.z - 8) + .4, cam.z);
    // tombol di dekat benda
    if (mode === "jalan") { let b: Titik | null = null, d = 1e9; for (const t of TITIK) { const s = Math.hypot(t.x - ax, t.z - az); if (t.ada() && s < t.r && s < d) { d = s; b = t; } } if (b !== dekat) { dekat = b; tombol.hidden = !b; if (b) tombol.textContent = b.teks; } if (b) { v.set(b.x, tinggi(b.x, b.z) + b.y, b.z).project(C); tombol.style.translate = `${jepit((v.x * .5 + .5) * innerWidth, 110, innerWidth - 110)}px ${jepit((.5 - v.y * .5) * innerHeight, 90, innerHeight - 90)}px`; } }
    R.render(S, C); if (!siap && ++lama > 2) { siap = true; document.body.classList.add("siap"); } requestAnimationFrame(gambar);
  }
  requestAnimationFrame(gambar); Object.assign(window, { SULU: { ke: (x: number, z: number) => { ax = x; az = z; }, U, C, get mode() { return mode; }, get px() { return px; }, laju(n: number) { laju = n; tetap = true; px = 1; ukur(); }, bara, menyala, LETAK, hampiri(k: string) { [ax, az] = LETAK[k]; az += 4.2; ax -= 1.8; } } });
}
mulai().catch((e) => { console.error(e); document.body.classList.add("siap", "gagal"); $("#galat").hidden = false; });
