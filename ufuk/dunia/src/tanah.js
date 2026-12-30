// Tinggi tanah untuk seluruh negeri: desa di tengah, laut di selatan dan timur, punggung bukit di utara.
import * as T from "three";
import DS from "./desa.json";
export const S = 1 / 16, LW = DS.w * S, LD = DS.d * S, LAUT = -.62;
export const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hs(i, j), hs(i + 1, j), u), lerp(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
export let peta = null; const G = DS.g, GW = DS.w / G, GH = DS.d / G;
export const pasang = (d) => { peta = d; };
const i4 = (x, z) => ((Math.min(GH - 1, Math.max(0, z / G | 0)) * GW + Math.min(GW - 1, Math.max(0, x / G | 0))) * 4);
/** satuan lama (piksel desa) */
export const tg = (x, z) => peta[i4(x, z)], blok = (x, z) => x < 8 || z < 8 || x > DS.w - 8 || z > DS.d - 6 || peta[i4(x, z) + 1] > 99;
/** satuan dunia */
export function tinggi(x, z) {
  const cx = Math.min(LW - .01, Math.max(0, x)), cz = Math.min(LD - .01, Math.max(0, z)); let y = peta[i4(cx / S, cz / S)] * S;
  const n = vn(x * .11 + 3, z * .11) * 2 + vn(x * .33, z * .33) - 1.5;
  const timur = x - LW, barat = -x, sel = z - LD, utara = -z; let j = 0;
  if (timur > 0) j = Math.max(j, timur / 11); if (barat > 0) j = Math.max(j, barat / (15 + 16 * ss(40, 4, z))); if (sel > 0) j = Math.max(j, sel / 8);
  if (j > 0) { const t = ss(0, 1, j + n * .10); y = lerp(y + n * .5 * Math.min(1, j * 4), -3.2, t); }
  if (utara > 0) y = Math.min(y, lerp(y + n * .4 * Math.min(1, utara / 2), -4, ss(.5, 15, utara + n * 1.6)));
  if (x > 0 && x < LW && z > 0 && z < LD) y += (vn(x * .9, z * .9) - .5) * .05;
  return y;
}
/** jala yang rapat di desa dan makin jarang ke luar */
export function jala() {
  const A = (n0, n1, luar) => { const a = []; let s = .25, x = n0; const kiri = []; while (x > n0 - luar) { s *= 1.11; x -= s; kiri.push(x); } a.push(...kiri.reverse()); for (let q = n0; q <= n1 + .001; q += .25) a.push(q); s = .25; x = n1; while (x < n1 + luar) { s *= 1.11; x += s; a.push(x); } return a; };
  const xs = A(0, LW, 60), zs = A(0, LD, 46), nx = xs.length, nz = zs.length, p = new Float32Array(nx * nz * 3), ix = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let k = 0; for (const z of zs) for (const x of xs) { p[k++] = x; p[k++] = tinggi(x + .001, z + .001); p[k++] = z; } k = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; ix[k++] = a; ix[k++] = c; ix[k++] = b; ix[k++] = b; ix[k++] = c; ix[k++] = d; }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeVertexNormals(); return g;
}
export const derau = `float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
