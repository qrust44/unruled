// Unruled – zápletky: příběhy mezi dvěma nebo třemi lidmi, které trvají dny a větví se podle toho, jací ti lidé jsou.
// Hráč je může sledovat, uklidňovat nebo přiživovat, a když je sám jejich součástí, rozhoduje o svém dalším kroku.
// Data vyrábí nastroje/zdroj/gen.py ze zapletky.txt.
import * as S from './sim.js';
import * as Z from './zivot.js';
import * as O from './osudy.js';
import * as C from './ciny.js';
import { ATR, CITY, RYSY, POUTA, VECU } from './povahy.js';
import { ZAPLETKY } from './zapletky2.js';
const AI = Object.fromEntries(ATR.map((k, i) => [k, i])), ma = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), c100 = (x) => (x < 0 ? 0 : x > 100 ? 100 : Math.round(x)), ROLE = 'xyz', obj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const chyba = (k, x) => { throw new Error(`zápletka ${k}: ${x}`); };
function ucinek(x, k) {
  let m; if ((m = x.match(/^\*([+-]\d+)$/))) return ['*', +m[1]]; if ((m = x.match(/^([xyz])([xyz])([+-]\d+)$/))) return ['v', ROLE.indexOf(m[1]), ROLE.indexOf(m[2]), +m[3]]; if ((m = x.match(/^o\.([xyz])([+-]\d+)$/))) return ['o', ROLE.indexOf(m[1]), +m[2]];
  if (!(m = x.match(/^([xyz])\.(.+)$/))) return chyba(k, x); const i = ROLE.indexOf(m[1]), q = m[2]; if (q === 've') return ['ve', i]; if ((m = q.match(/^([jdm])([+-]\d+)$/))) return [m[1], i, +m[2]]; if ((m = q.match(/^z(\d+)$/))) return ['z', i, +m[1]]; if ((m = q.match(/^c:(\w+)$/)) && CITY[m[1]]) return ['c', i, m[1]]; if ((m = q.match(/^s:(\w+)$/)) && C.STAV_D[m[1]]) return ['s', i, m[1]]; if ((m = q.match(/^r:(\w+)$/)) && RYSY[m[1]]) return ['r', i, m[1]]; if ((m = q.match(/^t:(\w+?)([+-]\d+)$/)) && AI[m[1]] !== undefined) return ['t', i, AI[m[1]], +m[2]]; if ((m = q.match(/^p:(\w+):([xyz])$/)) && POUTA[m[1]]) return ['p', i, m[1], ROLE.indexOf(m[2])]; return chyba(k, x);
}
const podminka = (x, k) => { let m; if ((m = x.match(/^l:([xyz])([xyz])$/))) return ['l', ROLE.indexOf(m[1]), ROLE.indexOf(m[2])]; if ((m = x.match(/^par:([xyz])([xyz])$/))) return ['par', ROLE.indexOf(m[1]), ROLE.indexOf(m[2])]; if ((m = x.match(/^([xyz])([xyz])([<>])(-?\d+)$/))) return [m[3], ROLE.indexOf(m[1]), ROLE.indexOf(m[2]), +m[4] / 100]; return chyba(k, x); };
let R = null; // rozebere se až při prvním použití, protože moduly na sebe navzájem čekají
export function data() {
  if (R) return R; const V = {}; for (const k in ZAPLETKY) {
    const [h, ...F] = ZAPLETKY[k], [hl, pd] = h.split('|'), [kdo, n, ik, ton] = hl.split(' '), f = {}; for (const r of F) { const [q, u, ...c] = r.split('|'), [fk, dni] = q.split(' '); f[fk] = { dni: +dni, e: u.split(' ').filter(Boolean).map((x) => ucinek(x, k)), c: c.map((t) => { const [kam, raz, w, ...A] = t.slice(1).split(' '); return { kam, raz, w: +w, vahy: A.map((a) => { const z = a[0] === '-' ? -1 : 1, [r0, at] = (z < 0 ? a.slice(1) : a).split('.'); return [ROLE.indexOf(r0), AI[at] ?? chyba(k, a), z]; }) }; }) }; }
    V[k] = { k, deti: kdo === 'k', n: +n, ik, ton, pd: pd.split(' ').filter(Boolean).map((x) => podminka(x, k)), f };
  } return (R = V);
}
export const NAZVY = Object.keys(ZAPLETKY), RAZY = ['+', '0', '-'];
// Kdo se může zaplést: osadníci a děti, ale nikdy dohromady. Kdo je na cestě, na toho se čeká.
const muzeV = (p, d) => p?.at && (p.role === 'osadnik' || d.deti && p.role === 'dite'), jeV = (s, id) => s.zap.some((z) => z.kdo.includes(id));
export const lide = (s, z) => z.kdo.map((i) => S.cl(s, i)), moje = (s, z) => !!s.ja && z.kdo.includes(s.ja);
export const zapletkyP = (s, p) => s.zap.filter((z) => z.kdo.includes(p.id));
function splni(s, d, L) { for (const [t, a, b, n] of d.pd) { const p = L[a], q = L[b]; if (!p || !q) continue; if (t === 'l' && !O.smi(p, q) || t === 'par' && p.par !== q.id || t === '>' && !(S.vztah(p, q) > n) || t === '<' && !(S.vztah(p, q) < n)) return false; } return true; }
// Najde k člověku ostatní role. Vrací seznam lidí, nebo null.
export function obsad(s, k, p) {
  const d = ma(data(), k) && R[k]; if (!d || !muzeV(p, d) || p.pryc || k === 'rivalove' && !s.nast.krev || s.zap.some((z) => z.k === k && z.kdo.includes(p.id))) return null;
  const V = s.lide.filter((q) => q !== p && q.role === p.role && q.at && !q.pryc && S.vz2(p, q) < 45); for (let i = 0; i < 14; i++) { const L = [p]; while (L.length < d.n) { const q = S.kus(s, V.filter((x) => !L.includes(x))); if (!q) return null; L.push(q); } if (splni(s, d, L)) return L; const M = L.slice(1).concat(p); if (splni(s, d, M)) return M; } return null;
}
export function zacni(s, k, L) {
  const d = ma(data(), k) && R[k]; if (!d || !L || L.length !== d.n || new Set(L).size !== d.n || L.some((p) => !muzeV(p, d) || p.role !== L[0].role) || s.zap.length >= 24) return null; const z = { id: ++s.cid, k, kdo: L.map((p) => p.id), jm: L.map((p) => [p.jm, p.look.z, p.id]), od: S.den(s), f: '', do: 0, v: 0, h: [] }; s.zap.push(z); krokDo(s, z, 'start'); return z;
}
function krokDo(s, z, f) {
  const d = R[z.k], F = d.f[f], L = lide(s, z), D = S.den(s); z.f = f; z.h.push([f, D]); z.v = Math.round(z.v * 50) / 100; delete z.ceka; const ja = moje(s, z); for (const e of F.e) proved(s, L, e);
  const u = { zk: z.k, zf: f }; L.forEach((p, i) => { u[ROLE[i]] = p; }); S.zapis(s, 'zapletka', u, ja ? 4 : !F.dni || z.sl ? 3 : 2);
  if (F.dni) { z.do = D + F.dni; return; } for (const p of L) if (s.idx.has(p.id)) p.zpl = (p.zpl || 0) + 1; konec(s, z);
}
function konec(s, z) { s.zap = s.zap.filter((q) => q !== z); s.karty = s.karty.filter((c) => c.typ !== 'zapletka' || c.z !== z.id); s.zapH.push({ k: z.k, jm: z.jm, od: z.od, do: S.den(s), h: z.h }); if (s.zapH.length > 40) s.zapH.shift(); }
function proved(s, L, [t, i, a, b]) {
  if (t === '*') { for (const p of L) for (const q of L) if (p !== q) S.zmen(p, q, i / 100); return; } const p = L[i], D = p.role === 'dite'; switch (t) {
    case 'v': S.zmen(p, L[a], b / 100); break; case 'o': for (const x of s.lide) if (!L.includes(x) && ['osadnik', 'dite'].includes(x.role) && S.vz2(x, p) < 16) S.zmen(x, p, a / 100); break; case 'j': p.jidlo = Math.max(0, p.jidlo + a); break; case 'd': p.drevo = Math.max(0, p.drevo + a); break; case 'm': if (!D) p.moc = Math.max(0, Math.min(1, (p.moc || 0) + a / 100)); break; case 'c': C.pocit(p, a, .6); break; case 's': C.stav(s, p, a); break; case 'r': C.promen(s, p, a); break; case 't': p.at[a] = c100(p.at[a] + b); break; case 'p': C.pouto(p, a, L[b]); break;
    case 've': C.dejVs(s, p, S.kus(s, VECU)); break; case 'z': if (S.rnd(s) * 100 < a) { if (D || !s.nast.krev) C.stav(s, p, 'kulha'); else Z.onemocni(s, p, .22, 'rana'); } break;
  }
}
// Jak je která cesta pravděpodobná. Kladný vliv tlačí ke smíru, záporný k vyhrocení.
export function cesty(s, z) { const L = lide(s, z); return R[z.k].f[z.f].c.map((c) => { let v = 0; for (const [i, a, m] of c.vahy) if (L[i]?.at) v += m * (C.at(L[i], ATR[a]) - 50); let w = c.w * Math.max(.12, 1 + (c.vahy.length ? v / c.vahy.length / 34 : 0)); if (c.raz === '+') w *= 2 ** z.v; else if (c.raz === '-') w *= 2 ** -z.v; return { ...c, w: Math.max(1, w) }; }); }
function vyber(s, z, raz = null) { let K = cesty(s, z); if (raz) { const M = K.filter((c) => c.raz === raz); if (M.length) K = S.rnd(s) < .85 ? M : K; } let u = S.rnd(s) * K.reduce((a, c) => a + c.w, 0); for (const c of K) if ((u -= c.w) <= 0) return c.kam; return K[0].kam; }
// Které postoje má hráč na výběr, když je sám v zápletce. Nabízí se jen to, co může něco změnit.
export const postoje = (z) => RAZY.filter((r) => R[z.k].f[z.f].c.some((c) => c.raz === r));
const POCET = [0, 9, 5, 2], SANCE = [0, .12, .4, 1];
export function novyDen(s, D) {
  data(); for (const z of s.zap.slice()) {
    const L = lide(s, z), d = R[z.k]; if (L.some((p) => !muzeV(p, d))) { S.zapis(s, 'zapletkaP', { zk: z.k, x: z.jm[0], y: z.jm[1], mx: s.stred.x, my: s.stred.y }, moje(s, z) ? 4 : 2); konec(s, z); continue; }
    if (D < z.do || L.some((p) => p.pryc)) continue; const me = moje(s, z) && !s.autoHlas; if (me && z.ceka === undefined) { if (s.karty.some((c) => c.typ === 'zapletka')) continue; z.ceka = D; s.karty.push({ typ: 'zapletka', z: z.id, den: D }); continue; } if (me && D - z.ceka < 3 && s.karty.some((c) => c.z === z.id && c.typ === 'zapletka')) continue; krokDo(s, z, vyber(s, z));
  }
  const n = s.nast.zapletky; if (!n) return; const V = s.lide.filter((p) => p.at && ['osadnik', 'dite'].includes(p.role)), max = Math.min(16, Math.ceil(V.length / POCET[n])); if (V.length < 3) return;
  for (let i = 0; i < 1 + V.length / 25 && s.zap.length < max; i++) if (S.rnd(s) < SANCE[n]) zkus(s, S.kus(s, V)); const J = S.ja(s); if (J?.at && !jeV(s, J.id) && S.rnd(s) < [0, .03, .09, .4][n]) zkus(s, J);
}
export function zkus(s, p) { const byly = [...s.zap, ...s.zapH.slice(-6)].map((z) => z.k), N = Object.keys(data()).filter((k) => !byly.includes(k) || S.rnd(s) < .1); if (s.zap.filter((z) => z.kdo.includes(p.id)).length > 1) return null; for (let i = 0; i < 7 && N.length; i++) { const k = S.kus(s, N), L = obsad(s, k, p); if (L) return zacni(s, k, L); } return null; }

/* ---------- co s tím může udělat hráč ---------- */
export const najdi = (s, id) => s.zap.find((z) => z.id === id);
export const dnes = (s, z) => z.zas === S.den(s);
// smir, tlac, zastan (komu), urychli, sleduj, rozchod (ukončit)
export function hrac(s, a, p) {
  if (a.typ !== 'zapletka') return undefined; const z = najdi(s, a.z); if (!z || !p?.at) return { ok: false, pryc: 1 }; if (a.co === 'sleduj') { if (z.sl) delete z.sl; else z.sl = 1; return { ok: true }; }
  if (!['smir', 'tlac', 'zastan', 'urychli', 'utni'].includes(a.co)) return { ok: false }; if (moje(s, z) || p.pryc) return { ok: false }; if (dnes(s, z)) return { ok: false, uz: 1 }; const L = lide(s, z); if (L.some((q) => !q || q.pryc)) return { ok: false, pryc: 1 }; const k = a.kdo, u = S.rnd(s), at = (x) => C.at(p, x) / 100; if (a.co === 'zastan' && !(Number.isInteger(k) && L[k])) return { ok: false }; z.zas = S.den(s);
  const c1 = (v) => Math.max(-3, Math.min(3, v));
  if (a.co === 'smir') { const ok = u < .35 + at('klidnost') * .3 + at('soucit') * .25; z.v = c1(z.v + (ok ? 1.2 : -.3)); for (const q of L) S.zmen(q, p, ok ? .04 : -.04); return { ok: true, vy: ok ? 1 : 0 }; }
  if (a.co === 'tlac') { const ok = u < .4 + at('vyrecnost') * .25 + at('tajemnost') * .25; z.v = c1(z.v - (ok ? 1.2 : .2)); if (!ok) for (const q of L) S.zmen(q, p, -.12); return { ok: true, vy: ok ? 1 : 0 }; }
  if (a.co === 'zastan') { L.forEach((q, i) => { if (i === k) { S.zmen(q, p, .16); S.zmen(p, q, .06); C.pocit(q, 'vdecnost', .4); q.at[AI.sebejistota] = c100(q.at[AI.sebejistota] + 3); } else if (S.vztah(q, L[k]) < .1) S.zmen(q, p, -.08); }); return { ok: true, vy: 1 }; }
  if (a.co === 'urychli') { z.do = Math.min(z.do, S.den(s) + 1); return { ok: true, vy: 1 }; }
  const ok = u < .15 + at('vudcovstvi') * .3 + at('vyrecnost') * .2 + (p.moc || 0) * .2; if (!ok) { for (const q of L) S.zmen(q, p, -.12); z.v = c1(z.v - .6); return { ok: true, vy: 0 }; } S.zapis(s, 'zapletkaU', { zk: z.k, x: p }, 3); for (const q of L) C.pocit(q, S.vztah(q, p) > 0 ? 'uleva' : 'vzdor', .4); konec(s, z); return { ok: true, vy: 1, konec: 1 };
}
// Odpověď na kartu: postoj hráče posune příběh hned dál. „ven“ znamená, že z něj vystoupí.
export function karta(s, k, v) {
  const z = najdi(s, k.z), p = S.ja(s); if (!z || !p || !moje(s, z)) return { pryc: 1 }; const L = lide(s, z); if (L.some((q) => !muzeV(q, R[z.k]))) return { pryc: 1 };
  if (v === 'ven') { for (const q of L) if (q !== p) { S.zmen(q, p, -.1); C.pocit(q, 'zmatek', .4); } S.zapis(s, 'zapletkaU', { zk: z.k, x: p }, 4); konec(s, z); return { ok: true, zk: z.k, ven: 1 }; }
  if (!RAZY.includes(v)) return { pryc: 1 }; const f = vyber(s, z, v); krokDo(s, z, f); return { ok: true, zk: z.k, zf: f, jm: z.jm, id: z.id, konec: !R[z.k].f[f].dni };
}
/* ---------- zásahy ---------- */
export function zasah(s, typ) {
  if (typ === 'zapletkyV') { let n = 0; for (const p of s.lide.slice()) if (p.at && ['osadnik', 'dite'].includes(p.role) && !p.pryc && !jeV(s, p.id) && zkus(s, p)) n++; return n > 0; }
  if (typ === 'rozuzleni') { if (!s.zap.length) return false; data(); for (const z of s.zap.slice()) for (let i = 0; i < 12 && s.zap.includes(z); i++) { if (lide(s, z).some((p) => !muzeV(p, R[z.k]))) { konec(s, z); break; } krokDo(s, z, vyber(s, z)); } return true; } return undefined;
}
export function dopln(s) { s.zap ||= []; s.zapH ||= []; }
export function oprav(s) {
  data(); const L = new Map(s.lide.map((p) => [p.id, p])), cele = (n) => Number.isInteger(n) && n >= 0, jmena = (J, n) => Array.isArray(J) && J.length === n && J.every((j) => Array.isArray(j) && typeof j[0] === 'string'), hist = (H, d) => Array.isArray(H) && H.length > 0 && H.every((h) => Array.isArray(h) && ma(d.f, h[0]) && cele(h[1])), ids = new Set();
  s.zap = (Array.isArray(s.zap) ? s.zap : []).filter((z) => { const d = obj(z) && ma(R, z.k) && R[z.k]; if (!d || !cele(z.id) || ids.has(z.id) || !Array.isArray(z.kdo) || z.kdo.length !== d.n || new Set(z.kdo).size !== d.n || !z.kdo.every((i) => muzeV(L.get(i), d)) || new Set(z.kdo.map((i) => L.get(i).role)).size !== 1 || !jmena(z.jm, d.n) || !cele(z.od) || !cele(z.do) || !ma(d.f, z.f) || !d.f[z.f].dni || !hist(z.h, d)) return false; ids.add(z.id); if (!Number.isFinite(z.v)) z.v = 0; z.v = Math.max(-3, Math.min(3, z.v)); if (z.ceka !== undefined && !cele(z.ceka)) delete z.ceka; if (z.zas !== undefined && !cele(z.zas)) delete z.zas; return true; }).slice(0, 24);
  s.zapH = (Array.isArray(s.zapH) ? s.zapH : []).filter((z) => { const d = obj(z) && ma(R, z.k) && R[z.k]; return d && jmena(z.jm, d.n) && cele(z.od) && cele(z.do) && hist(z.h, d); }).slice(-40);
  s.karty = s.karty.filter((c) => c.typ !== 'zapletka' || ids.has(c.z)); for (const p of s.lide) if (p.zpl !== undefined && !cele(p.zpl)) delete p.zpl;
}
