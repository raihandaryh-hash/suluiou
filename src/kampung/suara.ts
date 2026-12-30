// Suara kampung: hanya bunyi alam dan benda. Angin, sungai, burung, jangkrik, langkah, daun, ketukan kayu, dan api.
// KEPUTUSAN Raihan 30 Des 2026 00.32: «pastikan jangan ada musik ya». Karena itu tidak ada pembangkit nada (oscillator), tangga nada, irama tetap, atau alat musik di berkas ini.
// Semuanya desir (noise) yang disaring, dibuat di perangkat, tanpa berkas unduhan.
export class Suara {
  private a = new AudioContext(); private o = this.a.createGain(); private t = 0; private malam = false; private b: AudioBuffer; private deras: GainNode | null = null;
  constructor(malam = false) {
    this.malam = malam; this.o.gain.value = 0; this.o.connect(this.a.destination); this.o.gain.linearRampToValueAtTime(0.5, this.a.currentTime + 1.5);
    const n = this.a.sampleRate * 5; this.b = this.a.createBuffer(1, n, this.a.sampleRate); const d = this.b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.alir(480, 0.5, 0.075, 0.13); this.alir(1500, 0.7, 0.02, 0.31); this.alir(210, 0.4, 0.09, 0.07); this.hidup();
  }
  /** Air dan angin: desir yang terus mengalir, membesar dan mengecil pelan. */
  private alir(f: number, q: number, keras: number, tempo: number) { const s = this.a.createBufferSource(), x = this.a.createBiquadFilter(), g = this.a.createGain(), w = this.a.currentTime; s.buffer = this.b; s.loop = true; s.playbackRate.value = 0.8 + tempo; x.type = "bandpass"; x.frequency.value = f; x.Q.value = q; g.gain.value = keras; for (let i = 1; i < 90; i++) g.gain.linearRampToValueAtTime(keras * (0.55 + Math.random() * 0.8), w + i * (3 + Math.random() * 3)); s.connect(x).connect(g).connect(this.o); s.start(0, Math.random() * 3); }
  /** Satu desir pendek: dasar semua bunyi lain. */
  private desir(kapan: number, lama: number, keras: number, dari: number, ke: number, q: number, tipe: BiquadFilterType = "bandpass") { const s = this.a.createBufferSource(), f = this.a.createBiquadFilter(), g = this.a.createGain(), t = this.a.currentTime + kapan; s.buffer = this.b; f.type = tipe; f.Q.value = q; f.frequency.setValueAtTime(dari, t); f.frequency.exponentialRampToValueAtTime(ke, t + lama); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + Math.min(0.02, lama * 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); s.connect(f).connect(g).connect(this.o); s.start(t, Math.random() * 4); s.stop(t + lama + 0.03); }
  private hidup = () => {
    if (this.malam) for (let i = 0, k = 0; i < 9 + Math.random() * 14; i++, k += 0.045 + Math.random() * 0.03) this.desir(k, 0.028, 0.16, 4200 + Math.random() * 500, 4400, 22);
    else for (let i = 0, k = 0, f = 2200 + Math.random() * 1800; i < 2 + Math.random() * 5; i++, k += 0.09 + Math.random() * 0.16) this.desir(k, 0.05 + Math.random() * 0.06, 0.5, f * (0.85 + Math.random() * 0.3), f * (0.8 + Math.random() * 0.7), 26);
    this.t = window.setTimeout(this.hidup, (this.malam ? 700 : 1700) + Math.random() * 4200);
  };
  waktu(malam: boolean) { this.malam = malam; }
  /** Sesuatu dibangun atau tumbuh: langkah kaki di tanah, lalu daun yang bergeser. */
  tumbuh(n: number) { for (let i = 0; i < 2 + n; i++) this.desir(i * 0.27 + Math.random() * 0.05, 0.09, 0.9, 190, 90, 1, "lowpass"); for (let i = 0; i < 3 + n * 3; i++) this.desir(0.35 + Math.random() * (0.6 + n * 0.4), 0.16 + Math.random() * 0.3, 0.09, 2600 + Math.random() * 1500, 1500, 0.8); }
  /** Ketukan pada kayu. */
  ketuk() { this.desir(0, 0.05, 0.55, 1000 + Math.random() * 250, 620, 5); }
  /** Pahat mengenai cadas, lalu kerikil yang jatuh. `n` orang memahat bersama. */
  pahat(n = 1) { for (let i = 0; i < Math.min(n, 12); i++) { const t = i ? Math.random() * 0.16 : 0; this.desir(t + 0.2, 0.05, n > 1 ? 0.5 : 1, 3100 + Math.random() * 700, 2300, 9); this.desir(t + 0.2, 0.09, n > 1 ? 0.35 : 0.8, 420, 180, 1.2); } for (let i = 0; i < 5; i++) this.desir(0.34 + Math.random() * 0.4, 0.03, 0.12, 1700 + Math.random() * 900, 1200, 6); }
  /** Satu langkah di tanah. */
  langkah() { this.desir(0, 0.07, 0.35, 260, 130, 1, "lowpass"); }
  /** Air yang mendekat atau menjauh, 0 sampai 1. */
  air(k: number) { if (!this.deras) { const s = this.a.createBufferSource(), f = this.a.createBiquadFilter(); this.deras = this.a.createGain(); this.deras.gain.value = 0; s.buffer = this.b; s.loop = true; f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 0.35; s.connect(f).connect(this.deras).connect(this.o); s.start(); } this.deras.gain.setTargetAtTime(k * 0.5, this.a.currentTime, 0.7); }
  /** Api yang membesar: embusan, lalu kayu yang meretih. */
  api() { this.desir(0, 1.5, 0.7, 160, 900, 0.7); for (let i = 0; i < 46; i++) this.desir(0.3 + Math.random() * 3.6, 0.012 + Math.random() * 0.02, 0.12 + Math.random() * 0.3, 1800 + Math.random() * 3000, 1400, 2); }
  buang() { window.clearTimeout(this.t); void this.a.close(); }
}
