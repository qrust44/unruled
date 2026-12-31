// Námět na věci: z modelu námětu udělá plochý reliéf nebo malou figurku a posadí ji na vlajku, koberec, do rámu, na náhrdelník… Všechno z hotových modelů.
import { maTvar, tvarM } from './modely.js';
import { BufferGeometry, BufferAttribute } from './three.js';
const ATR = ['position', 'normal', 'color', 'l', 't'], VEL = { position: 3, normal: 3, color: 3, l: 1, t: 3 };
const spoj = (G) => { const g = new BufferGeometry(), n = G.reduce((a, q) => a + q.position.length / 3, 0); for (const k of ATR) { const A = new Float32Array(n * VEL[k]); let o = 0; for (const q of G) { A.set(q[k], o); o += q[k].length; } g.setAttribute(k, new BufferAttribute(A, VEL[k])); } return g; };
const cast = (k) => { const g = tvarM(k), o = {}; for (const a of ATR) o[a] = g.attributes[a].array; g.dispose(); return o; };
const meze = (P) => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], P[i + j]); b[j] = Math.max(b[j], P[i + j]); } return [a, b]; };
/** Přebarví: ton [r, g, b] nechá jen světlo a stín, mira 0–1 kolik z tónu. */
const barvi = (o, ton, mira = 1) => { if (ton) for (let i = 0; i < o.color.length; i += 3) { const s = .5 + .8 * (o.color[i] * .3 + o.color[i + 1] * .59 + o.color[i + 2] * .11); for (let j = 0; j < 3; j++) o.color[i + j] += (ton[j] * s - o.color[i + j]) * mira; } return o; };
/** Z které strany je věc nejlíp poznat: [vpravo, nahoru, k nám] jako [osa, znaménko]. Zvířata z boku, ploché věci na plocho. */
const pohled = ([a, b]) => { const [x, y, z] = [0, 1, 2].map((i) => b[i] - a[i]); return y < Math.min(x, z) * .42 ? [[0, 1], [2, -1], [1, 1]] : z > x * 1.25 ? [[2, -1], [1, 1], [0, 1]] : [[0, 1], [1, 1], [2, 1]]; };
/** Reliéf námětu: v rovině xy, střed v nule, větší rozměr v, vystouplý o h. Zadní stěny se zahodí. */
function relief(tm, v, h, ton, mira, cely = 0) {
  const q = cast('vt_' + tm), [a, b] = meze(q.position), os = tm === 'oko' ? OKO : pohled([a, b]), r = os.map(([i]) => b[i] - a[i]), k = v / Math.max(r[0], r[1]), kz = h / (r[2] || 1), n = q.position.length / 9, X = []; const N = (j, e) => q.normal[j * 3 + os[e][0]] * os[e][1];
  for (let i = 0; i < n; i++) if (cely || N(i * 3, 2) + N(i * 3 + 1, 2) + N(i * 3 + 2, 2) > -.05) X.push(i); const m = X.length * 3, o = { position: new Float32Array(m * 3), normal: new Float32Array(m * 3), color: new Float32Array(m * 3), l: new Float32Array(m), t: new Float32Array(m * 3) };
  X.forEach((i, w) => { for (let c = 0; c < 3; c++) { const j = i * 3 + c, d = w * 3 + c; for (let e = 0; e < 3; e++) { const [s, zn] = os[e], p = (q.position[j * 3 + s] - (a[s] + b[s]) / 2) * zn; o.position[d * 3 + e] = e < 2 ? p * k : (p / (r[2] || 1) + .5) * r[2] * kz; o.normal[d * 3 + e] = N(j, e); o.color[d * 3 + e] = q.color[j * 3 + e]; o.t[d * 3 + e] = q.t[j * 3 + e]; } } });
  return barvi(o, ton, mira); }
/** Celá figurka námětu o velikosti v, stojí v nule. */
const figurka = (tm, v, ton, mira) => { const q = barvi(cast('vt_' + tm), ton, mira), [a, b] = meze(q.position), k = v / Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]); for (let i = 0; i < q.position.length; i += 3) { q.position[i] = (q.position[i] - (a[0] + b[0]) / 2) * k; q.position[i + 1] = (q.position[i + 1] - a[1]) * k; q.position[i + 2] = (q.position[i + 2] - (a[2] + b[2]) / 2) * k; } return q; };
const posun = (o, x, y, z) => { const P = o.position; for (let i = 0; i < P.length; i += 3) { P[i] += x; P[i + 1] += y; P[i + 2] += z; } return o; };
/** Otočí kolem vodorovné osy: rovina xy se položí na zem (naruby = 1) nebo o libovolný úhel. */
const sklop = (o, u) => { const c = Math.cos(u), s = Math.sin(u); for (const A of [o.position, o.normal]) for (let i = 0; i < A.length; i += 3) { const y = A[i + 1], z = A[i + 2]; A[i + 1] = y * c - z * s; A[i + 2] = y * s + z * c; } return o; };
/** Barva látky a obrázku na ní podle námětu, aby dvě vlajky nevypadaly stejně. Tlumené, jako z rostlinných barev. */
const LATKY = [[[.36, .11, .10], [.80, .68, .46]], [[.13, .22, .28], [.74, .72, .62]], [[.20, .25, .13], [.82, .72, .48]], [[.58, .47, .27], [.20, .13, .10]], [[.27, .15, .25], [.78, .66, .56]], [[.42, .24, .12], [.86, .76, .56]], [[.52, .52, .46], [.14, .20, .24]]];
const latka = (tm) => { let h = 7; for (const c of tm) h = h * 31 + c.charCodeAt(0) >>> 0; return LATKY[h % LATKY.length]; };
const OKO = [[0, -1], [1, 1], [2, -1]];
const NA = {
  vlajka: (tm) => { const [a, b] = latka(tm), z = cast('vy_vlajka'); for (let i = 0; i < z.color.length; i += 3) { const [r, g, m] = [z.color[i], z.color[i + 1], z.color[i + 2]]; if (r > g * 1.9) { const s = .35 + r * 1.7; for (let j = 0; j < 3; j++) z.color[i + j] = a[j] * s; } void m; } const [p, q] = meze(z.position), w = q[0] - p[0]; return [z, posun(relief(tm, w * .62, .02, b, .92), 0, .58, .5 * (p[2] + q[2]) + .035)]; },
  koberec: (tm) => { const [a, b] = latka(tm), z = barvi(cast('vy_koberec'), a.map((v) => v * 1.5), .8), [p, q] = meze(z.position); return [z, posun(sklop(relief(tm, (q[2] - p[2]) * .74, .008, b, .94), -Math.PI / 2), 0, q[1] + .002, 0)]; },
  obraz: (tm) => { const z = cast('vy_obraz'), [p, q] = meze(z.position); return [z, posun(relief(tm, .54, .045), 0, (p[1] + q[1]) / 2, p[2] + (q[2] - p[2]) * .42)]; },
  maska: (tm) => { const z = cast('vy_maska'), [, q] = meze(z.position), b = [.84, .70, .46]; return [z, posun(relief(tm, .30, .05, b, .9), 0, .80, q[2] - .115)]; },
  nahrdelnik: (tm) => { const z = cast('vy_nahrdelnik'), [p, q] = meze(z.position); return [z, posun(relief(tm, .34, .10, [.86, .74, .50], .85, 1), 0, p[1] + .10, q[2] - .02)]; },
  amulet: (tm) => [posun(relief(tm, .92, .24, [.60, .60, .55], .9, 1), 0, .5, 0)],
  prsten: (tm) => { const z = cast('vy_prsten'), [, q] = meze(z.position); return [z, posun(sklop(relief(tm, .34, .07, [.42, .33, .20], .8), -Math.PI / 2), 0, q[1] - .03, 0)]; },
  kolac: (tm) => { const z = cast('vy_kolac'), [, q] = meze(z.position); return [z, posun(sklop(relief(tm, .56, .06, [.50, .27, .12], .85), -Math.PI / 2), 0, q[1] - .045, 0)]; },
  kniha: (tm) => { const z = cast('vy_kniha'), [p, q] = meze(z.position); return [z, posun(relief(tm, .40, .035, [.74, .56, .30], .85), (p[0] + q[0]) / 2, .64, q[2] - .05)]; },
  jidloT: (tm) => { const z = cast('vy_jidloT'), [, q] = meze(z.position); return [z, posun(figurka(tm, .42, [.80, .52, .26], .7), 0, q[1] - .16, .12)]; },
  napis: (tm) => { const z = cast('vt_kamen'), [p, q] = meze(z.position); return [z, posun(relief(tm, .36, .05, [.86, .80, .62], .9), (p[0] + q[0]) / 2, .60, q[2] - .11)]; },
  lucerna: (tm, z) => { const [p, q] = meze(z.position), h = q[1] - p[1]; return [z, posun(relief(tm, h * .26, .012, [.05, .045, .04], 1), 0, p[1] + h * .43, q[2] * .74)]; },
  hracka: (tm) => ['ptak', 'vlk', 'ryba', 'vcela', 'had', 'liska', 'medved', 'jelen', 'zajic', 'ovce'].includes(tm) ? [figurka(tm, .9, latka(tm)[0].map((v) => .35 + v), .55)] : [cast('vy_hracka'), posun(figurka(tm, .30, latka(tm)[0].map((v) => v * 1.8), .5), .24, .10, .26)] };
/** Tvar věci s námětem, klíč y_<podoba>_<námět>. lucernu dodá volající, je poskládaná jinde. */
export function sNametem(k, lucerna) { const [, f, tm] = k.split('_'), T = maTvar('vt_' + tm) ? tm : 'ptak'; if (f === 'lucerna') { const g = lucerna(), o = {}; for (const a of ATR) o[a] = g.attributes[a]?.array || new Float32Array(g.attributes.position.count * VEL[a]); return spoj(NA.lucerna(T, o)); } return spoj(NA[f](T)); }
export const NAMET_NA = Object.keys(NA);
