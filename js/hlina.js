// Modelování z hlíny: tělo se skládá z objemů, které do sebe hladce přecházejí, a teprve hotový tvar se potáhne jednou souvislou sítí.
// Každý objem patří některé kosti; body mezi dvěma kostmi se dělí mezi obě, takže se kloub ohne a neroztrhne.
import { BufferGeometry, Float32BufferAttribute, BufferAttribute } from './three.js';
const { min, max, abs, sqrt, exp, floor } = Math;
export const om = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = om((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Šum v prostoru 0–1, hladký. */
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1103515245); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function sum3(x, y, z) { const a = floor(x), b = floor(y), c = floor(z); let u = x - a, v = y - b, w = z - c; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const l = (p, q, t) => p + (q - p) * t; return l(l(l(h3(a, b, c), h3(a + 1, b, c), u), l(h3(a, b + 1, c), h3(a + 1, b + 1, c), u), v), l(l(h3(a, b, c + 1), h3(a + 1, b, c + 1), u), l(h3(a, b + 1, c + 1), h3(a + 1, b + 1, c + 1), u), v), w); }
export class Hlina {
  /** k: jak měkce objemy přecházejí, kam: bod v prostoru kosti na bod těla. */
  constructor(k = .02, kam = null) { this.D = []; this.k = k; this.kam = kam; this.kost = 0; this.r = null; }
  bod(p) { return this.kam ? this.kam(this.kost, p) : p; }
  pridej(f, o) { this.D.push({ f, k: o.k ?? this.k, m: o.m || 0, b: this.kost }); return this; }
  /** Kužel se zaoblenými konci z a do b, poloměry ra a rb. q: zploštění [x, y, z] (1 = kulatý). m 1: ubere místo přidání. */
  kuzel(a, b, ra, rb = ra, o = {}) {
    const [ax, ay, az] = this.bod(a), [bx, by, bz] = this.bod(b), [qx, qy, qz] = o.q || [1, 1, 1], ux = bx - ax, uy = by - ay, uz = bz - az, L = ux * ux + uy * uy + uz * uz || 1e-9, kul = qx === 1 && qy === 1 && qz === 1;
    return this.pridej((x, y, z) => { const t = om(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / L, 0, 1), dx = x - ax - ux * t, dy = y - ay - uy * t, dz = z - az - uz * t, r = ra + (rb - ra) * t; if (kul) return sqrt(dx * dx + dy * dy + dz * dz) - r; const n = sqrt(dx * dx + dy * dy + dz * dz), s = sqrt((dx / qx) ** 2 + (dy / qy) ** 2 + (dz / qz) ** 2) || 1e-9; return n < 1e-6 ? -r * min(qx, qy, qz) : (s - r) * n / s; }, o); }
  /** Řetěz kuželů přes body [x, y, z, poloměr]. */
  retez(B, o = {}) { for (let i = 0; i < B.length - 1; i++) this.kuzel(B[i], B[i + 1], B[i][3], B[i + 1][3], o); return this; }
  /** Elipsoid. o.rx, ry, rz: natočení. */
  koule(c, r, o = {}) {
    const [cx, cy, cz] = this.bod(c), [a, b, d] = r, X = o.rx || 0, Y = o.ry || 0, Z = o.rz || 0, ot = X || Y || Z, cX = Math.cos(X), sX = Math.sin(X), cY = Math.cos(Y), sY = Math.sin(Y), cZ = Math.cos(Z), sZ = Math.sin(Z);
    return this.pridej((x, y, z) => { x -= cx; y -= cy; z -= cz; if (ot) { let t = x * cY - z * sY; z = x * sY + z * cY; x = t; t = y * cX + z * sX; z = -y * sX + z * cX; y = t; t = x * cZ + y * sZ; y = -x * sZ + y * cZ; x = t; } const k0 = sqrt((x / a) ** 2 + (y / b) ** 2 + (z / d) ** 2), k1 = sqrt((x / (a * a)) ** 2 + (y / (b * b)) ** 2 + (z / (d * d)) ** 2); return k1 < 1e-6 ? -min(a, b, d) : k0 * (k0 - 1) / k1; }, o); }
  /** Uřízne všechno, kde je f(x, y, z) kladné. */
  rez(f, k = .004) { this.D.push({ f: (x, y, z) => -f(x, y, z), k, m: 1, b: -1 }); return this; }
  /** Záhyby a chlupy: f vrací, o kolik se povrch v bodě posune ven. */
  povrch(f) { this.r = f; return this; }
  zrcadlo(f) { f(-1); f(1); return this; }
  sdf(x, y, z, D = this.D) { let d = 9; for (const q of D) { const v = q.f(x, y, z); if (q.m) { const e = -v, h = max(q.k - abs(d - e), 0) / q.k; d = max(d, e) + h * h * q.k * .25; } else if (v < d + q.k) { const h = max(q.k - abs(d - v), 0) / q.k; d = min(d, v) - h * h * q.k * .25; } } return this.r && d < .12 ? d - this.r(x, y, z, d) : d; }
  /** Které objemy mají v okolí bodu (poloměr r) na tvar vliv; ostatní se nemusí počítat. */
  okoli(x, y, z, r) { let m = 9; const v = this.D.map((q) => { const d = q.f(x, y, z); if (!q.m && d < m) m = d; return d; }); return this.D.filter((q, i) => q.m ? v[i] < r * 2.4 + q.k + .02 : v[i] < m + r * 2.4 + q.k * 1.5); }
  /** Kde paprsek z bodu o směrem u narazí zvenku na povrch. */
  paprsek(o, u, dal = .6) { let t = 0; for (let i = 0; i < 60 && t < dal; i++) { const d = this.sdf(o[0] + u[0] * t, o[1] + u[1] * t, o[2] + u[2] * t); if (d < .0004) break; t += d * .8; } return [o[0] + u[0] * t, o[1] + u[1] * t, o[2] + u[2] * t]; }
  /** Váhy dvou nejbližších kostí v bodě: [kost, kost2, podíl druhé]. */
  vahy(x, y, z, s, D = this.D) { const W = new Map(); let m = 9; const V = []; for (const q of D) if (!q.m && q.b >= 0) { const v = q.f(x, y, z); V.push([q.b, v]); if (v < m) m = v; } for (const [b, v] of V) { const w = exp(-(v - m) / s); if (w > (W.get(b) || 0)) W.set(b, w); } let a = 0, wa = -1, b = 0, wb = 0; for (const [k, w] of W) if (w > wa) { b = a; wb = max(wa, 0); a = k; wa = w; } else if (w > wb) { b = k; wb = w; } return a <= b ? [a, b, wb / (wa + wb)] : [b, a, wa / (wa + wb)]; }
  /** Potáhne tvar sítí s okem e metrů. s: jak měkce se dělí kosti. */
  sit(e, meze, s = .018) {
    const [x0, y0, z0, x1, y1, z1] = meze, nx = Math.ceil((x1 - x0) / e) + 1, ny = Math.ceil((y1 - y0) / e) + 1, nz = Math.ceil((z1 - z0) / e) + 1, F = new Float32Array(nx * ny * nz).fill(1), BL = [], I = (i, j, k) => (k * ny + j) * nx + i, Q = 5, bx = Math.ceil(nx / Q), by = Math.ceil(ny / Q);
    for (let k = 0; k < nz; k += Q) for (let j = 0; j < ny; j += Q) for (let i = 0; i < nx; i += Q) { const X = x0 + (i + 2) * e, Y = y0 + (j + 2) * e, Zz = z0 + (k + 2) * e, d = this.sdf(X, Y, Zz), da = abs(d) > e * 5.6, D = da ? null : this.okoli(X, Y, Zz, e * 4.4), zn = d < 0 ? -1 : 1; BL[(k / Q * by + j / Q) * bx + i / Q] = D; for (let c = k; c < min(k + Q, nz); c++) for (let b = j; b < min(j + Q, ny); b++) for (let a = i; a < min(i + Q, nx); a++) F[I(a, b, c)] = da ? zn : this.sdf(x0 + a * e, y0 + b * e, z0 + c * e, D); }
    const P = [], N = [], ix = [], W = [], LL = [], G = new Int32Array(nx * ny * nz).fill(-1), H = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], q = e * .3;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const o = I(i, j, k), R = [F[o], F[o + 1], F[o + nx], F[o + nx + 1], F[o + nx * ny], F[o + nx * ny + 1], F[o + nx * ny + nx], F[o + nx * ny + nx + 1]]; let m = 0; for (let c = 0; c < 8; c++) if (R[c] < 0) m++; if (!m || m === 8) continue; let X = 0, Y = 0, Z = 0, n = 0; for (const [a, b] of H) if (R[a] < 0 !== R[b] < 0) { const t = R[a] / (R[a] - R[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      const D = BL[(floor(k / Q) * by + floor(j / Q)) * bx + floor(i / Q)] || this.D; let x = x0 + (i + X / n) * e, y = y0 + (j + Y / n) * e, z = z0 + (k + Z / n) * e, gx, gy, gz, g; for (let u = 0; u < 2; u++) { gx = this.sdf(x + q, y, z, D) - this.sdf(x - q, y, z, D); gy = this.sdf(x, y + q, z, D) - this.sdf(x, y - q, z, D); gz = this.sdf(x, y, z + q, D) - this.sdf(x, y, z - q, D); g = Math.hypot(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g; if (!u) { const d = om(this.sdf(x, y, z, D), -e * .6, e * .6); x -= gx * d; y -= gy * d; z -= gz * d; } }
      G[o] = P.length / 3; P.push(x, y, z); N.push(gx, gy, gz); W.push(...this.vahy(x, y, z, s, D)); LL.push(D); }
    const ct = (a, b, c, d, z) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (z) ix.push(a, b, c, a, c, d); else ix.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = I(i, j, k), a = F[o] < 0; if (a !== F[o + 1] < 0) ct(G[I(i, j - 1, k - 1)], G[I(i, j, k - 1)], G[I(i, j, k)], G[I(i, j - 1, k)], a); if (a !== F[o + nx] < 0) ct(G[I(i - 1, j, k - 1)], G[I(i - 1, j, k)], G[I(i, j, k)], G[I(i, j, k - 1)], a); if (a !== F[o + nx * ny] < 0) ct(G[I(i - 1, j - 1, k)], G[I(i, j - 1, k)], G[I(i, j, k)], G[I(i - 1, j, k)], a); }
    // zapečený stín: jak těsno je kolem bodu
    const S = new Float32Array(P.length / 3); for (let i = 0; i < S.length; i++) { let a = 0; for (const [h, v] of [[.018, .5], [.05, .35], [.11, .3]]) { const d = this.sdf(P[i * 3] + N[i * 3] * h, P[i * 3 + 1] + N[i * 3 + 1] * h, P[i * 3 + 2] + N[i * 3 + 2] * h, LL[i]); a += v * om(1 - d / h, 0, 1); } S[i] = 1 - min(.62, a * .75); }
    return { P: new Float32Array(P), N: new Float32Array(N), ix: new Uint32Array(ix), W: new Float32Array(W), S };
  }
}
/** Plachta: mřížka bodů f(i, j) jako hladká látka z obou stran. vaha(x, y, z, i, j) vrací [kost, kost2, podíl]. */
export function plachta(n, m, f, vaha, { kruhem = false, rub = true, tl = .004, lem = 0 } = {}) {
  const P = [], N = [], ix = [], W = [], S = [], Q = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) Q.push(f(i, j)); const g = (i, j) => Q[om(j, 0, m) * (n + 1) + (kruhem ? (i + n) % n : om(i, 0, n))], c = n + 1;
  for (let st = 0; st < (rub ? 2 : 1); st++) for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const p = g(i, j), a = g(i - 1, j), b = g(i + 1, j), d = g(i, j - 1), e = g(i, j + 1), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = e[0] - d[0], vy = e[1] - d[1], vz = e[2] - d[2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const l = Math.hypot(x, y, z) || 1, o = st ? -1 : 1; x /= l; y /= l; z /= l; P.push(p[0] - (st ? x * tl : 0), p[1] - (st ? y * tl : 0), p[2] - (st ? z * tl : 0)); N.push(x * o, y * o, z * o); W.push(...vaha(p[0], p[1], p[2], i, j)); const k = Math.hypot(p[0], p[2]), h = .5 * (Math.hypot(a[0], a[2]) + Math.hypot(b[0], b[2])); S.push(st ? .5 : om(1 + (k - h) * 26, .66, 1.06)); }
  for (let st = 0; st < (rub ? 2 : 1); st++) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const o = st * c * (m + 1), a = o + j * c + i, b = a + c, d = a + 1, e = b + 1; if (st) ix.push(a, d, e, a, e, b); else ix.push(a, e, d, a, b, e); }
  if (lem) for (let i = 0; i < n; i++) { const a = m * c + i, o = c * (m + 1); ix.push(a, a + 1, a + o + 1, a, a + o + 1, a + o); }
  return { P: new Float32Array(P), N: new Float32Array(N), ix: new Uint32Array(ix), W: new Float32Array(W), S: new Float32Array(S) }; }
/** Složí vrstvy { sit, barva(i, x, y, z, S) = [r, g, b], l } a drobnosti z třídy Tvar do jedné sítě. dvojka(kost) = [kost, kost2, podíl] pro drobnosti. */
export function slozit(V, T, pridavek) {
  let n = T ? T.p.length / 3 : 0, m = n; for (const v of V) { n += v.sit.P.length / 3; m += v.sit.ix.length; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), L = new Float32Array(n), W = new Float32Array(n * 4), X = new Uint32Array(m), TT = new Float32Array(n * 3); let o = 0, q = 0;
  for (const v of V) { const s = v.sit, k = s.P.length / 3; P.set(s.P, o * 3); N.set(s.N, o * 3); if (v.l) L.fill(v.l, o, o + k); if (s.U) for (let i = 0; i < k; i++) { TT[(o + i) * 3] = s.U[i * 2]; TT[(o + i) * 3 + 1] = s.U[i * 2 + 1]; TT[(o + i) * 3 + 2] = s.L[i] < 250 ? s.L[i] + 1 : 0; } for (let i = 0; i < k; i++) { const c = v.barva(i, s.P[i * 3], s.P[i * 3 + 1], s.P[i * 3 + 2], s.S ? s.S[i] : 1, s); C[(o + i) * 3] = c[0]; C[(o + i) * 3 + 1] = c[1]; C[(o + i) * 3 + 2] = c[2]; W[(o + i) * 4] = s.W[i * 3]; W[(o + i) * 4 + 2] = s.W[i * 3 + 1]; W[(o + i) * 4 + 3] = s.W[i * 3 + 2]; } for (let i = 0; i < s.ix.length; i++) X[q + i] = s.ix[i] + o; q += s.ix.length; o += k; }
  if (T) { const k = T.p.length / 3; P.set(T.p, o * 3); N.set(T.n, o * 3); C.set(T.c, o * 3); L.set(T.l, o); for (let i = 0; i < k; i++) { W[(o + i) * 4] = T.b[i * 2]; X[q + i] = o + i; } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('l', new Float32BufferAttribute(L, 1)); g.setAttribute('b', new Float32BufferAttribute(W, 4)); g.setAttribute('t', new Float32BufferAttribute(TT, 3)); g.setIndex(new BufferAttribute(X, 1)); if (pridavek) pridavek(g, W); g.computeBoundingSphere(); return g; }
