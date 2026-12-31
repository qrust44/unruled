// Hotové modely (volné sady, viz modely/LICENCE.md): načtení souborů, tvary pro svět a vrstvy textur.
import * as T from './three.js';
const SADY = ['domy', 'veci', 'priroda', 'vytvory'], D = new Map(); let hotovo = null;
let VRST = [];
/** Obrázky světa a lidí jako vrstvy jedné textury; látky je čtou přes uTex a uTexL. */
export const TEX = { value: null }, TEXL = { value: null };
const kde = (f) => new URL('../modely/' + f, import.meta.url).href, bajty = async (f, p = 3) => { try { const r = await fetch(kde(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return new Uint8Array(await r.arrayBuffer()); } catch (e) { if (p < 1) throw e; await new Promise((h) => setTimeout(h, 900)); return bajty(f, p - 1); } };
/** Soubor může přijít zabalený, nebo ho už rozbalil server. */
const rozbal = async (b) => b[0] === 0x1f && b[1] === 0x8b ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b;
async function sada(k) { const b = await rozbal(await bajty(k + '.bin')), n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), d = b.slice(4 + n).buffer; for (const j in H) D.set(j, { ...H[j], d, g: null }); }
/** Obrázek s mřížkou čtverců o straně s a z něj textura s vrstvami. Poslední čtverce jsou masky průhlednosti pro vrstvy z P.masky. */
async function vrstvy(jm, s, U) { const [b, P] = await Promise.all([bajty(jm + '.webp'), bajty(jm + '.json').then((x) => JSON.parse(new TextDecoder().decode(x)))]), o = await createImageBitmap(new Blob([b], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = document.createElement('canvas'); c.width = s; c.height = s; const x = c.getContext('2d', { willReadFrequently: true }), W = o.width / s, n = P.vrstvy.length, A = new Uint8Array(n * s * s * 4), ct = (i) => { x.drawImage(o, i % W * s, Math.floor(i / W) * s, s, s, 0, 0, s, s); return x.getImageData(0, 0, s, s).data; };
  for (let i = 0; i < n; i++) A.set(ct(i), i * s * s * 4); if (jm === 'svet') VRST = P.vrstvy; P.masky.forEach((v, j) => { const m = ct(n + j), q = v * s * s * 4; for (let i = 0; i < m.length; i += 4) A[q + i + 3] = m[i]; });
  o.close(); const t = new T.DataArrayTexture(A, s, s, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; U.value = t; }
/** Díly lidí: body, normály, textura, látka a váhy ke dvěma kostem. */
const DL = new Map();
async function sadaL() { const b = await rozbal(await bajty('lidi.bin')), n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), d = b.slice(4 + n).buffer; for (const j in H) DL.set(j, { ...H[j], d, g: null }); }
export const maDil = (k) => DL.has(k);
/** Díl k ve tvaru, který skládá hlina.slozit: { P, N, ix, W, U, L, F, C }. det: 1 zblízka, 0 zdálky. */
export function dil(k, det) { const m = DL.get(k + '|' + (det ? 1 : 0)); if (!m) throw new Error('dil ' + k); if (m.g) return m.g; const { n, t, a, s, d } = m, q = new Uint16Array(d, m.o, n * 3), u = new Int16Array(d, m.U, n * 2), nn = new Int8Array(d, m.N, n * 3), w = new Uint8Array(d, m.W, n * 3), r = new Int16Array(d, m.I, t * 3), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), W = new Float32Array(n * 3), ix = new Uint32Array(t * 3);
  for (let j = 0; j < 3; j++) for (let i = 0, v = 0; i < n; i++) { v = v + q[j * n + i] & 65535; P[i * 3 + j] = a[j] + v / 4095 * s; N[i * 3 + j] = nn[j * n + i] / 120; } for (let j = 0; j < 2; j++) for (let i = 0, v = 0; i < n; i++) { v = v + u[j * n + i] << 16 >> 16; U[i * 2 + j] = v / 2048; } for (let i = 0; i < n; i++) { W[i * 3] = w[i]; W[i * 3 + 1] = w[n + i]; W[i * 3 + 2] = w[2 * n + i] / 64; } for (let i = 0, v = 0; i < t * 3; i++) ix[i] = v += r[i];
  return m.g = { P, N, U, W, ix, L: new Uint8Array(d, m.L, n), F: new Uint8Array(d, m.F, n), C: m.C === undefined ? null : new Uint8Array(d, m.C, n * 3) }; }
/** Načte všechno jednou; bez toho se svět nekreslí. */
export const nactiModely = () => hotovo ||= Promise.all([...SADY.map(sada), vrstvy('svet', 512, TEX), sadaL(), vrstvy('lidi', 1024, TEXL)]);
export const maModel = (k) => D.has(k), jmenaM = () => [...D.keys()];
/** Tvar k jako geometrie po trojúhelnících (nová pokaždé, smí se měnit a zahodit). */
export function model(k) {
  const m = D.get(k); if (!m) throw new Error('model ' + k); const { n, t, a, s, u, d } = m;
  if (!m.g) { const nas = (A, z, q = 1) => { for (let j = 0; j < q; j++) { let v = 0; for (let i = 0; i < n; i++) A[j * n + i] = v = z(v + A[j * n + i]); } return A; }, P = nas(new Uint16Array(d.slice(m.o, m.o + n * 6)), (v) => v & 65535, 3), N = new Int8Array(d, m.N, n * 3), U = nas(new Int16Array(d.slice(m.U, m.U + n * 4)), (v) => v << 16 >> 16, 2), L = new Uint8Array(d, m.L, n), F = new Uint8Array(d, m.F, n), C = new Uint8Array(d, m.C, n * 3); let I = new Uint16Array(d, m.I, t * 3); if (m.r) { const R = new Int16Array(d, m.I, t * 3); I = new Uint16Array(t * 3); let v = 0; for (let i = 0; i < R.length; i++) I[i] = v += R[i]; } m.g = { P, N, U, L, F, C, I }; }
  const { P, N, U, L, F, C, I } = m.g, c = I.length, p = new Float32Array(c * 3), nn = new Float32Array(c * 3), cc = new Float32Array(c * 3), l = new Float32Array(c), tt = new Float32Array(c * 3);
  for (let i = 0; i < c; i++) { const v = I[i], j = i * 3; for (let q = 0; q < 3; q++) { p[j + q] = a[q] + P[q * n + v] / 65535 * s; nn[j + q] = N[q * n + v] / 127; cc[j + q] = C[q * n + v] / 200; } l[i] = F[v]; tt[j] = U[v] / 32767 * u; tt[j + 1] = U[n + v] / 32767 * u; tt[j + 2] = L[v]; }
  const g = new T.BufferGeometry(); for (const [k2, A, q] of [['position', p, 3], ['normal', nn, 3], ['color', cc, 3], ['l', l, 1], ['t', tt, 3]]) g.setAttribute(k2, new T.BufferAttribute(A, q)); return g; }
/** Tvar k s barvami přečtenými z obrázku světa, bez textury: nástroje v ruce, které kreslí látka lidí. f(x, y, z) ho posadí do ruky. */
const NAT = new Map();
export function natreny(k, f, vlastni = null) { let o = NAT.get(k); if (o) return o; const g = vlastni ? vlastni() : model(k), P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, t = g.attributes.t.array, n = P.length / 3, A = TEX.value.image.data, S = TEX.value.image.width, px = (v) => ((Math.floor(v) % S) + S) % S; for (let i = 0; i < n; i++) { const j = i * 3; if (t[j + 2] > .5) { const L = Math.round(t[j + 2] - 1) * S * S * 4, s = [0, 0, 0]; for (let a = -2; a < 3; a += 2) for (let b = -2; b < 3; b += 2) { const q = L + (px(t[j + 1] * S + a) * S + px(t[j] * S + b)) * 4; for (let e = 0; e < 3; e++) s[e] += A[q + e] / 255 / 9; } for (let e = 0; e < 3; e++) C[j + e] *= s[e] * 1.35; } const p = f(P[j], P[j + 1], P[j + 2], 1), m = f(N[j], N[j + 1], N[j + 2], 0); for (let e = 0; e < 3; e++) { P[j + e] = p[e]; N[j + e] = m[e]; } } NAT.set(k, o = { P, N, C, ix: Uint32Array.from({ length: n }, (_, i) => i) }); return o; }
/** Jedna z variant tvaru: k_0, k_1… podle semínka. */
const POC = new Map(), pocet = (k) => { let n = POC.get(k); if (n === undefined) { n = 0; while (D.has(k + '_' + n)) n++; if (D.size) POC.set(k, n); } return n; };
export const maTvar = (k) => pocet(k) > 0, tvarM = (k, seme = 0) => model(k + '_' + Math.abs(Math.floor(seme)) % pocet(k));
/** Natáhne na hotovou geometrii vrstvu světa krabicově; barvy zůstanou jako odstín. */
export function natahni(g, vrstva, m = .5, sila = 2.1) { const p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array, k = p.length / 3, t = new Float32Array(k * 3), L = VRST.indexOf(vrstva) + 1; for (let i = 0; i < k; i++) { const j = i * 3, x = Math.abs(n[j]), y = Math.abs(n[j + 1]), z = Math.abs(n[j + 2]), o = x > y && x > z ? 0 : y > z ? 1 : 2; t[j] = (o === 0 ? p[j + 2] : p[j]) * m; t[j + 1] = -(o === 1 ? p[j + 2] : p[j + 1]) * m; t[j + 2] = L; for (let q = 0; q < 3; q++) c[j + q] *= sila; } g.setAttribute('t', new T.BufferAttribute(t, 3)); return g; }
// Všechno, co modely potřebuje, si je importuje; hra se proto spustí, až když jsou stažené.
if (typeof document !== 'undefined' && typeof fetch === 'function' && document.createElement) await nactiModely();
