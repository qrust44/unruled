// Postup hráče: přímá chůze a běh, dech, dovednosti, výbava, skrýše v krajině, listy z deníku a milníky. Bez grafiky, náhoda jen přes rnd(s).
import { W, ja, vz, dej, hlas, oznam, rnd, omez, blok, stop, vystup, poKroku, prozkoumano, den } from './sim.js';
import { vyska } from './svet.js';
export const DOVED = ['beh', 'lez', 'drevo', 'ryby', 'stavba', 'sber'], LISTU = 12, KAPSY = 24, BATOH = 60;
/** Co se dá vyrobit a z čeho (d dřevo, v vlna, z železo). */
export const VYBAVA = { hul: { d: 3 }, boty: { v: 2, d: 1 }, batoh: { v: 3, d: 2 }, sekera2: { z: 1, d: 2 }, sit: { v: 2, d: 1 }, lucerna: { z: 1, d: 1 }, macky: { z: 2, d: 1 }, lano: { v: 3 }, plast: { v: 4 } };
export const ma = (p, k) => !!p?.vyb?.[k], stupen = (p, k) => Math.min(10, Math.floor((Math.sqrt(1 + (p?.dov?.[k] || 0) / 5) - 1) / 2)), doDalsi = (p, k) => { const u = stupen(p, k), a = 20 * u * (u + 1), b = 20 * (u + 1) * (u + 2); return u >= 10 ? 1 : ((p.dov[k] || 0) - a) / (b - a); };
export const vybav = (p) => { p.dov ||= {}; p.vyb ||= {}; if (!Number.isFinite(p.dech)) p.dech = 50; return p; };
/** Praxe: hráč se v tom, co dělá, zlepšuje. */
export function uc(s, p, k, n) { if (!p?.dov || p.id !== s.hrac) return; const a = stupen(p, k); p.dov[k] = Math.min(2300, +((p.dov[k] || 0) + n).toFixed(2)); const b = stupen(p, k); if (b > a) hlas(s, 'dovUp', ['@do_' + k, String(b)], 'dobre'); }
export const dechMax = (s, p) => Math.round((50 + 7 * stupen(p, 'beh') + 4 * Object.keys(s.ciny || {}).length) * (.45 + .55 * Math.min(1, p.sila / 40)));
/** Jeden kus přímé chůze: směr dx, dz (délka 1), dt ve skutečných vteřinách. Vrátí, jak se postava pohnula. */
export function pohni(s, p, dx, dz, dt, chceBeh) {
  vystup(s, p); stop(p); p.spi = 0; p.jdeS = 0; p.kam = null; const w = W(s), N = w.n, B = blok(s), bu = (x, z) => x < 2.2 || z < 3.2 || x > N - 3 || z > N - 2 ? -1 : Math.floor(z) * N + Math.floor(x), M = dechMax(s, p), i0 = bu(p.x, p.z), y0 = vyska(w, p.x, p.z), leze = i0 >= 0 && w.chodi[i0] === 2, most = B.most.some((b) => Math.abs(b.z - p.z) < 2 && Math.abs(b.x - p.x) < 8);
  if (p.dech <= 0) p.vyc = 1; let v = 4.3 * (ma(p, 'boty') ? 1.14 : 1) * (s.umim.kun ? 1.22 : 1) * (p.zdravi < 35 ? .6 : 1) * (y0 < 0 && !most ? .55 : 1), bezi = chceBeh && !p.vyc && !leze && p.dech > 0;
  if (leze) v *= p.vyc ? .16 : .42; else if (bezi) v *= 1.72; const krok = v * dt, muze = (x, z) => { const i = bu(x, z); if (i < 0) return false; if (B(i)) return i0 >= 0 && B(i0); const c = w.chodi[i]; return c === 1 || c === 2 && (ma(p, 'macky') || leze) && !(p.vyc && vyska(w, x, z) > y0 + .02) || c === 0 && i0 >= 0 && w.chodi[i0] === 0; };
  let x = p.x + dx * krok, z = p.z + dz * krok, jel = true; if (!muze(x, z)) { if (Math.abs(dx) > .05 && muze(x, p.z)) z = p.z; else if (Math.abs(dz) > .05 && muze(p.x, z)) x = p.x; else jel = false; }
  const cil = bu(p.x + dx * .8, p.z + dz * .8), stena = !jel && cil >= 0 && w.chodi[cil] === 2 && !ma(p, 'macky'); if (!jel) { oddech(s, p, dt); return { jel: false, bezi: false, leze, stena }; }
  const d = Math.hypot(x - p.x, z - p.z); p.x = p.px = +x.toFixed(3); p.z = p.pz = +z.toFixed(3); s.poc.uslo = +(s.poc.uslo + d).toFixed(2); const h = vyska(w, x, z); if (h > s.poc.vrch) s.poc.vrch = +h.toFixed(1);
  if (leze && !p.vyc) { p.dech -= dt * 11 * (ma(p, 'lano') ? .55 : 1) * (ma(p, 'hul') ? .85 : 1) * (1 - .05 * stupen(p, 'lez')); uc(s, p, 'lez', dt * 2.2); } else if (bezi) { p.dech -= dt * 9 * (ma(p, 'boty') ? .85 : 1) * (1 - .045 * stupen(p, 'beh')); p.sila = Math.max(0, p.sila - dt * .16); uc(s, p, 'beh', dt * 1.4); } else oddech(s, p, dt * .7);
  p.dech = omez(p.dech, 0, M); if (h > 10 && !ma(p, 'plast')) { p.sila = Math.max(0, p.sila - dt * .55); if (s.poc.zima !== den(s)) { s.poc.zima = den(s); hlas(s, 'mrzne', [], 'rada'); } }
  s.poc.od = (s.poc.od || 0) + d; if (s.poc.od > 1.2) { s.poc.od = 0; poKroku(s, p, true); } return { jel: true, bezi, leze, stena: false };
}
export function oddech(s, p, dt) { const M = dechMax(s, p); p.dech = omez((p.dech || 0) + dt * (13 + stupen(p, 'beh')), 0, M); if (p.vyc && p.dech > M * .3) p.vyc = 0; }
/* ---------- výroba ---------- */
export const cenaV = (k) => { const c = VYBAVA[k], o = {}; if (c.d) o.drevo = c.d; if (c.v) o.vlna = c.v; if (c.z) o.zelezo = c.z; return o; };
export const jdeVyrobit = (s, k) => { const p = ja(s); return !!p && !!VYBAVA[k] && !ma(p, k) && Object.entries(cenaV(k)).every(([q, n]) => p.ma[q] >= n); };
export function vyrob(s, k) { if (!Object.hasOwn(VYBAVA, k) || !jdeVyrobit(s, k)) return false; const p = ja(s); for (const [q, n] of Object.entries(cenaV(k))) p.ma[q] -= n; vybav(p).vyb[k] = 1; uc(s, p, 'stavba', 8); oznam(s, 'vyrobeno', ['@vy_' + k], 'stavba'); return true; }
/* ---------- skrýše a listy ---------- */
export const skrysTady = (s, x, z, r = 2.6) => { let n = -1, d = r; for (const [i, q] of W(s).skryse.entries()) { const e = Math.hypot(q[0] - x, q[1] - z); if (!s.skryse[i] && e < d) { d = e; n = i; } } return n; };
export function otevriSkrys(s, i) { const q = W(s).skryse[i], p = ja(s); if (!q || !p || s.skryse[i]) return null; s.skryse[i] = den(s) + 1; const c = q[2] ? { zelezo: 2, vlna: 2 } : rnd(s) < .45 ? { zelezo: 1, drevo: 2 } : rnd(s) < .6 ? { vlna: 2, jidlo: 2 } : { jidlo: 4, zelezo: 1 }; for (const [k, n] of Object.entries(c)) dej(p, k, n); s.kroky.skrys = 1; let list = -1; if (s.listy < LISTU) { list = s.listy; s.listy++; } hlas(s, 'skrysJo', [], 'objev'); return { c, list }; }
/* ---------- milníky: nic nenařizují, jen si pamatují, co se povedlo ---------- */
export const CINY = {
  dum: (s) => [s.domy.some((d) => d.pro === s.hrac && d.hot >= 1) ? 1 : 0, 1], znami: (s) => [s.lide.filter((p) => p.id !== s.hrac && vz(p, s.hrac).zn >= 6).length, 5], pratele: (s) => [s.lide.filter((p) => p.id !== s.hrac && vz(p, s.hrac).n > 28).length, 3],
  mista: (s) => [Object.keys(s.nalez).length, 5], mistaV: (s) => [Object.keys(s.nalez).length, W(s).mista.length], kraj: (s) => [Math.floor(prozkoumano(s) * 100), 60], cesta: (s) => [Math.floor(s.poc.uslo), 2500], vrch: (s) => [Math.floor(s.poc.vrch), 15],
  vybava: (s) => [Object.keys(ja(s)?.vyb || {}).length, 5], listy: (s) => [s.listy, LISTU], mistr: (s) => [Math.max(...DOVED.map((k) => stupen(ja(s), k))), 5], stavby: (s) => [s.stavby.filter((b) => b.hot >= 1).length, 4], rok: (s) => [den(s), 12] };
export function zkontrolujCiny(s) { if (!ja(s)) return; for (const k in CINY) { if (s.ciny[k]) continue; const [n, m] = CINY[k](s); if (n >= m) { s.ciny[k] = den(s) + 1; oznam(s, 'cin', ['@ci_' + k], 'objev'); } } }
export const novyPostup = (s) => { if (!s.poc || typeof s.poc !== 'object' || Array.isArray(s.poc)) s.poc = {}; for (const k of ['uslo', 'vrch']) if (!Number.isFinite(s.poc[k])) s.poc[k] = 0; for (const k of ['skryse', 'ciny']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {}; if (!Number.isInteger(s.listy) || s.listy < 0 || s.listy > LISTU) s.listy = 0; const p = ja(s); if (p) { for (const k of ['dov', 'vyb']) if (!p[k] || typeof p[k] !== 'object' || Array.isArray(p[k])) p[k] = {}; for (const k in p.dov) if (!DOVED.includes(k) || !Number.isFinite(p.dov[k]) || p.dov[k] < 0) delete p.dov[k]; for (const k in p.vyb) if (!Object.hasOwn(VYBAVA, k)) delete p.vyb[k]; vybav(p); } };
