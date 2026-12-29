// Suara kampung dibuat langsung di perangkat: air sungai, burung, dan nada saat sesuatu tumbuh. Tanpa berkas unduhan.
export class Suara {
  private a = new AudioContext(); private o = this.a.createGain(); private t = 0;
  constructor() {
    this.o.gain.value = 0; this.o.connect(this.a.destination); this.o.gain.linearRampToValueAtTime(0.5, this.a.currentTime + 1.5);
    const n = this.a.sampleRate * 4, b = this.a.createBuffer(1, n, this.a.sampleRate), d = b.getChannelData(0); let x = 0; for (let i = 0; i < n; i++) { x = 0.985 * x + 0.03 * (Math.random() * 2 - 1); d[i] = x; }
    const s = this.a.createBufferSource(), f = this.a.createBiquadFilter(), g = this.a.createGain(); s.buffer = b; s.loop = true; f.type = "bandpass"; f.frequency.value = 620; f.Q.value = 0.4; g.gain.value = 0.5; s.connect(f).connect(g).connect(this.o); s.start(); this.burung();
  }
  private nada(f: number, kapan: number, lama: number, keras: number, geser = 1, tipe: OscillatorType = "sine") { const o = this.a.createOscillator(), g = this.a.createGain(), t = this.a.currentTime + kapan; o.type = tipe; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * geser, t + lama); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(keras, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); o.connect(g).connect(this.o); o.start(t); o.stop(t + lama + 0.02); }
  private burung = () => { const f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) this.nada(f, i * 0.13, 0.09, 0.05, 1.25); this.t = window.setTimeout(this.burung, 1800 + Math.random() * 4200); };
  /** Tangga nada pelog kira-kira, makin jauh waktunya makin panjang. */
  tumbuh(n: number) { [392, 415, 466, 587, 622, 784, 830].slice(0, 2 + n * 2).forEach((f, i) => this.nada(f, i * 0.11, 0.9, 0.12, 1, "triangle")); }
  ketuk() { this.nada(587, 0, 0.35, 0.1, 1, "triangle"); }
  buang() { window.clearTimeout(this.t); void this.a.close(); }
}
