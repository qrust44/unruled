// Unruled – společné plány: pár lidí se domluví, pár dní na něčem pracuje a pak se to povede, nebo ne. Bez grafiky.
import * as S from './sim.js';
import * as C from './ciny.js';
import * as Z from './zivot.js';
import * as OS from './osudy.js';
import { ATR } from './povahy.js';
import { vzpomen, nepratele } from './mezi.js';
import { ZBOZI } from './veci.js';
// um = vlastnosti, které pomáhají, cena = co přinese každý na začátku (j jídlo, d dřevo), plod = co z toho je, když to vyjde.
export const PLANY = {
  raft: { deti: true, min: 2, max: 5, dni: 4, ik: 'mapa', ton: 'svet', um: ["fantazie", "sebejistota"], cena: "d3", plod: "jidlo:4" },
  poklad: { deti: true, min: 2, max: 5, dni: 5, ik: 'mapa', ton: 'zabava', um: ["zvedavost", "bystrost"], cena: "-", plod: "vec" },
  divadlo: { deti: true, min: 3, max: 7, dni: 5, ik: 'masky', ton: 'zabava', um: ["fantazie", "vyrecnost"], cena: "-", plod: "radost" },
  zahrada: { deti: true, min: 2, max: 6, dni: 6, ik: 'kytka', ton: 'klid', um: ["trpelivost", "pracovitost"], cena: "d1", plod: "deko:zahon" },
  hostina: { deti: true, min: 3, max: 8, dni: 3, ik: 'stul', ton: 'jidlo', um: ["velkorysost", "poradek"], cena: "j2", plod: "jidlo:5" },
  pisen: { deti: true, min: 2, max: 4, dni: 4, ik: 'nota', ton: 'zabava', um: ["hlas", "citlivost"], cena: "-", plod: "dilo:pisen" },
  malba: { deti: true, min: 2, max: 5, dni: 4, ik: 'stetec', ton: 'zabava', um: ["fantazie", "trpelivost"], cena: "-", plod: "dilo:obraz" },
  socha: { deti: false, min: 2, max: 5, dni: 6, ik: 'kladivo', ton: 'zabava', um: ["vydrz", "fantazie"], cena: "d2", plod: "dilo:socha" },
  stromovy: { deti: true, min: 2, max: 5, dni: 5, ik: 'strom', ton: 'svet', um: ["hbitost", "fantazie"], cena: "d3", plod: "deko:ptacnik" },
  vylet: { deti: true, min: 2, max: 6, dni: 3, ik: 'bota_', ton: 'svet', um: ["hbitost", "zvedavost"], cena: "j1", plod: "radost" },
  hon: { deti: false, min: 2, max: 5, dni: 4, ik: 'stopy_', ton: 'tlak', um: ["sebejistota", "smysly"], cena: "-", plod: "jidlo:6" },
  duchove: { deti: true, min: 2, max: 5, dni: 3, ik: 'duch', ton: 'divne', um: ["sebejistota", "podivinstvi"], cena: "-", plod: "radost" },
  zert: { deti: true, min: 2, max: 4, dni: 3, ik: 'smich', ton: 'zabava', um: ["humor", "tajemnost"], cena: "-", plod: "radost" },
  stroj: { deti: true, min: 2, max: 5, dni: 7, ik: 'kolo', ton: 'divne', um: ["fantazie", "bystrost"], cena: "d4", plod: "vec" },
  utek: { deti: false, min: 2, max: 3, dni: 4, ik: 'prut', ton: 'svet', um: ["nezavislost", "sebejistota"], cena: "j1", plod: "radost" },
  pomoc: { deti: true, min: 2, max: 6, dni: 4, ik: 'ruce', ton: 'dar', um: ["soucit", "pracovitost"], cena: "j1", plod: "nuzny" },
  tymy: { deti: true, min: 3, max: 8, dni: 4, ik: 'micek', ton: 'zabava', um: ["dravost", "hravost"], cena: "-", plod: "radost" },
  kronika: { deti: false, min: 2, max: 4, dni: 7, ik: 'kniha', ton: 'klid', um: ["pamet", "trpelivost"], cena: "-", plod: "dilo:kniha" },
  hvezdy: { deti: true, min: 2, max: 4, dni: 5, ik: 'hvezda', ton: 'svet', um: ["zvedavost", "trpelivost"], cena: "-", plod: "radost" },
  kanal: { deti: true, min: 3, max: 8, dni: 5, ik: 'lopata', ton: 'prace', um: ["vydrz", "pracovitost"], cena: "j1", plod: "voda" },
  most: { deti: true, min: 2, max: 6, dni: 5, ik: 'drevo', ton: 'prace', um: ["pracovitost", "opatrnost"], cena: "-", plod: "drevo:6" },
  zverinec: { deti: true, min: 2, max: 5, dni: 4, ik: 'tlapa', ton: 'dar', um: ["soucit", "trpelivost"], cena: "j1", plod: "zver" },
  ohnostroj: { deti: true, min: 3, max: 7, dni: 4, ik: 'blesk', ton: 'zabava', um: ["vzruseni", "fantazie"], cena: "d1", plod: "radost" },
  kuchar: { deti: true, min: 2, max: 4, dni: 4, ik: 'jidlo', ton: 'jidlo', um: ["fantazie", "hravost"], cena: "j1", plod: "jidlo:4" },
  bazar: { deti: false, min: 3, max: 7, dni: 3, ik: 'vymena', ton: 'prace', um: ["dravost", "vyrecnost"], cena: "-", plod: "vec" },
  tabor: { deti: true, min: 2, max: 6, dni: 3, ik: 'mesic', ton: 'zabava', um: ["klidnost", "hravost"], cena: "j1", plod: "radost" },
  rekord: { deti: true, min: 2, max: 6, dni: 3, ik: 'koruna', ton: 'zabava', um: ["dravost", "vydrz"], cena: "-", plod: "radost" },
  smirP: { deti: false, min: 3, max: 6, dni: 4, ik: 'vahy', ton: 'dar', um: ["soucit", "vyrecnost"], cena: "-", plod: "usmir" },
};
export const PLANU = 8, KROKU = 10, klice = Object.keys(PLANY);
const ma = (k) => typeof k === 'string' && Object.hasOwn(PLANY, k), cele = (n) => Number.isInteger(n) && n >= 0, ziv = (p) => !!p?.at && ['osadnik', 'dite'].includes(p.role), mez = (x, a, b) => Math.max(a, Math.min(b, x)), jmZ = (p) => [p.jm, p.look.z, p.id];
export const najdi = (s, id) => s.pla.find((z) => z.id === id), planyP = (s, p) => s.pla.filter((z) => z.kdo.includes(p.id));
const lide = (s, z) => z.kdo.map((i) => S.cl(s, i)).filter((q) => ziv(q)), role = (s, z) => S.cl(s, z.p)?.role;
export const smi = (p, k) => ma(k) && ziv(p) && !p.pryc && (p.role !== 'dite' || PLANY[k].deti);
// Kolik lidí je potřeba, tolik jich musí kývnout. Bez nich plán leží.
export const chybi = (z) => Math.max(0, PLANY[z.k].min - z.kdo.length);
export const cena = (k) => { const c = PLANY[k].cena; return c === '-' ? null : { co: c[0] === 'j' ? 'jidlo' : 'drevo', n: +c.slice(1) }; };
const zaplati = (p, k) => { const c = cena(k); if (!c) return true; if (p[c.co] < c.n) return false; p[c.co] -= c.n; return true; };
export function zaloz(s, p, k) { if (!smi(p, k) || s.pla.length >= PLANU || planyP(s, p).length > 1 || s.pla.some((z) => z.k === k && z.p === p.id) || !zaplati(p, k)) return null; const z = { id: ++s.cid, k, p: p.id, jm: jmZ(p), kdo: [p.id], od: S.den(s), hot: 0, v: 0, h: [] }; s.pla.push(z); S.zapis(s, 'planN', { x: p, pn: k }, 2); return z; }
export function pridej(s, z, q) { if (!z || !smi(q, z.k) || q.role !== role(s, z) || z.kdo.includes(q.id) || z.kdo.length >= PLANY[z.k].max || planyP(s, q).length > 1 || !zaplati(q, z.k)) return false; z.kdo.push(q.id); const p = S.cl(s, z.p); if (p && p !== q) { S.zmen(p, q, .06); S.zmen(q, p, .05); } if (q.id === s.ja || z.p === s.ja) S.zapis(s, 'planJ', { x: q, pn: z.k }, 2); return true; }
export const ochota = (s, q, p, k) => .2 + S.vztah(q, p) * .55 + PLANY[k].um.reduce((a, u) => a + C.at(q, u) - 40, 0) / 260 - (C.at(q, 'samota') - 50) / 260 - planyP(s, q).length * .3;
export const sance = (s, z) => { const L = lide(s, z), u = PLANY[z.k].um; if (!L.length) return 0; let v = 0; for (const a of L) for (const b of L) if (a !== b) v += S.vztah(a, b); v /= Math.max(1, L.length * (L.length - 1)); const um = u.reduce((a, k) => a + Math.max(...L.map((p) => C.at(p, k))), 0) / u.length; return mez(.36 + (um - 50) / 130 + v * .3, .08, .94); };
export function odejdi(s, z, p) { if (!z || !z.kdo.includes(p.id)) return false; z.kdo = z.kdo.filter((i) => i !== p.id); const L = lide(s, z); for (const q of L) S.zmen(q, p, -.05); if (z.p === p.id || !L.length) { if (L.length) { z.p = L[0].id; z.jm = jmZ(L[0]); } else s.pla = s.pla.filter((q) => q !== z); } return true; }
function plod(s, z, L) {
  const [co, n] = PLANY[z.k].plod.split(':'), p = S.cl(s, z.p) || L[0], bohati = L.filter((q) => q.role === 'osadnik'), D = S.dumOf(s, p);
  switch (co) {
    case 'jidlo': case 'drevo': for (const q of L) q[co] += +n; return; case 'radost': for (const q of L) { S.vic(q, .04); C.pocit(q, 'nadseni', .6); } return;
    case 'vec': for (const q of L) if (S.rnd(s) < .6) OS.dejVec(q, S.kus(s, ZBOZI)); return; case 'dilo': if (bohati.length) OS.noveDilo(s, S.kus(s, bohati), n); return;
    case 'voda': for (const w of s.studny) if (w.hot >= 1) w.hl = Math.min(w.max, w.hl + w.max * .4); for (const q of L) { const d = S.dumOf(s, q); if (d) d.voda = Math.min(24, d.voda + 6); } return;
    case 'zver': Z.novaZver(s, S.kus(s, ['pes', 'kocka', 'jezek', 'liska', 'sova', 'vydra', 'osel']), p, p.x, p.y); return;
    case 'nuzny': { const q = S.osad(s).filter((x) => !L.includes(x)).sort((a, b) => a.jidlo - b.jidlo)[0]; if (q) { q.jidlo += 5; for (const x of L) S.zmen(q, x, .25); } return; }
    case 'usmir': { const N = nepratele(s, p).slice(0, 2); for (const [a, b] of N) { S.zmen(a, b, .4); S.zmen(b, a, .4); } return; }
    case 'deko': if (D && D.hot >= 1) for (let i = 0; i < 14; i++) { const x = D.x + Math.floor(S.rnd(s) * 9) - 3, y = D.y + Math.floor(S.rnd(s) * 7) - 1; if (!S.lzeStavet(s, n, x, y)) continue; const b = S.postav(s, n, x, y, p); if (b) { b.hot = 1; b.dr = S.CENY[n].drevo; } return; }
  }
}
function konec(s, z, ok) {
  const L = lide(s, z); s.pla = s.pla.filter((q) => q !== z); if (!L.length) return; const p = S.cl(s, z.p) || L[0], me = z.kdo.includes(s.ja) && !!s.ja, u = PLANY[z.k].um;
  for (const a of L) { for (const b of L) if (a !== b) { S.zmen(a, b, ok ? .14 : -.03); } C.pocit(a, ok ? 'pycha' : 'nuda', .5); if (a !== p) vzpomen(s, a, ok ? 'planA' : 'planZ', p); if (ok) { const i = ATR.indexOf(u[Math.floor(S.rnd(s) * u.length)]); if (i >= 0) a.at[i] = mez(Math.round(a.at[i] + 2), 0, 100); } }
  if (ok) plod(s, z, L); s.plaH.push({ k: z.k, jm: z.jm, n: L.length, d: S.den(s), ok: ok ? 1 : 0 }); if (s.plaH.length > 24) s.plaH.shift(); S.zapis(s, ok ? 'planA' : 'planZ', { x: p, pn: z.k, n: L.length }, me ? 4 : 3);
}
const CET = [0, .1, .24, .7];
export function novyDen(s, D) {
  for (const z of s.pla.slice()) {
    z.kdo = z.kdo.filter((i) => ziv(S.cl(s, i)) && S.cl(s, i).role === (role(s, z) || S.cl(s, i).role)); if (!z.kdo.length) { s.pla = s.pla.filter((q) => q !== z); continue; } if (!z.kdo.includes(z.p)) { const q = S.cl(s, z.kdo[0]); z.p = q.id; z.jm = jmZ(q); } delete z.ja;
    const p = S.cl(s, z.p), tu = lide(s, z).filter((q) => !q.pryc);
    // Zakladatel obchází ostatní, dokud jich není dost. Hráč si své lidi zve sám, ale kdo ho má rád, přijde i bez pozvání.
    if (z.kdo.length < PLANY[z.k].max) { const q = S.kus(s, s.lide.filter((x) => x !== p && x.id !== s.ja && smi(x, z.k) && x.role === p.role && !z.kdo.includes(x.id))); if (q && S.rnd(s) < ochota(s, q, p, z.k) * (p.id === s.ja ? .5 : 1)) pridej(s, z, q); }
    if (chybi(z)) { if (D - z.od > 9) { s.pla = s.pla.filter((q) => q !== z); S.zapis(s, 'planX', { x: p, pn: z.k }, z.kdo.includes(s.ja) ? 4 : 1); } continue; } if (tu.length < 2) continue;
    z.hot++; z.v += S.rnd(s) < sance(s, z) ? 1 : -1; const a = S.kus(s, tu), b = S.kus(s, tu.filter((q) => q !== a)); S.zmen(a, b, z.v >= 0 ? .03 : -.02); S.zmen(b, a, z.v >= 0 ? .03 : -.02); z.h.push([Math.floor(S.rnd(s) * KROKU), z.v]); if (z.h.length > 7) z.h.shift(); if (z.hot >= PLANY[z.k].dni) konec(s, z, z.v >= 0);
  }
  const n = s.nast.spolu; if (!n || s.lide.length < 3 || s.pla.length >= Math.min(PLANU - 2, 1 + s.lide.length / 9) || S.rnd(s) > CET[n]) return;
  const p = S.kus(s, s.lide.filter((q) => ziv(q) && !q.pryc && q.id !== s.ja && !planyP(s, q).length && (q.role === 'dite' || q.jidlo > 6))); if (!p) return; const K = klice.filter((k) => smi(p, k) && !s.pla.some((z) => z.k === k)); const k = K.map((x) => [x, PLANY[x].um.reduce((a, u) => a + C.at(p, u), 0) + S.rnd(s) * 90]).sort((a, b) => b[1] - a[1])[0]?.[0], z = k && zaloz(s, p, k), me = S.ja(s);
  if (z && me && !s.autoHlas && smi(me, k) && me.role === p.role && S.vztah(p, me) > .05 && S.vz2(p, me) < 45 && !s.karty.some((c) => c.typ === 'plan') && planyP(s, me).length < 2) s.karty.push({ typ: 'plan', z: z.id, q: p.id, den: D });
}
export function hrac(s, a, p) {
  if (!ziv(p) || p.pryc) return { ok: false }; const q = Number.isInteger(a.q) ? S.cl(s, a.q) : null, z = Number.isInteger(a.z) ? najdi(s, a.z) : null;
  switch (a.co) {
    case 'zaloz': { if (!smi(p, a.k)) return { ok: false }; if (planyP(s, p).length > 1 || s.pla.length >= PLANU) return { ok: false, moc: 1 }; const n = zaloz(s, p, a.k); if (!n) return { ok: false }; let vy = 0; if (q && q !== p) vy = zvi(s, n, p, q); return { ok: true, z: n.id, vy }; }
    case 'zvi': { if (!z || !z.kdo.includes(p.id) || !q || q === p) return { ok: false }; if (q.plD === S.den(s)) return { ok: false, uz: 1 }; if (!smi(q, z.k) || q.role !== role(s, z) || z.kdo.includes(q.id) || z.kdo.length >= PLANY[z.k].max) return { ok: false }; return { ok: true, vy: zvi(s, z, p, q) }; }
    case 'pridat': return { ok: !!z && planyP(s, p).length < 2 && pridej(s, z, p) };
    case 'odejdi': return { ok: odejdi(s, z, p) };
    case 'makej': { if (!z || !z.kdo.includes(p.id)) return { ok: false }; if (z.ja) return { ok: false, uz: 1 }; if (chybi(z)) return { ok: false, malo: 1 }; z.ja = 1; const ok = S.rnd(s) < .4 + PLANY[z.k].um.reduce((x, u) => x + C.at(p, u), 0) / 260; z.v += ok ? 1 : 0; if (ok) for (const x of lide(s, z)) if (x !== p) S.zmen(x, p, .03); return { ok: true, vy: ok ? 1 : 0 }; }
  } return { ok: false };
}
export function karta(s, k, v) { const z = najdi(s, k.z), p = S.ja(s), q = S.cl(s, k.q); if (!z || !ziv(p) || p.pryc || !q || !['a', 'b'].includes(v)) return { pryc: 1 }; if (v === 'a') return pridej(s, z, p) ? { ok: true, z: z.id } : { pryc: 1 }; S.zmen(q, p, -.02); return { ok: true }; }
function zvi(s, z, p, q) { q.plD = S.den(s); const c = cena(z.k); if (c && q[c.co] < c.n) return 0; return S.rnd(s) < ochota(s, q, p, z.k) + .25 && pridej(s, z, q) ? 1 : 0; }
export function zasah(s, typ) { if (typ !== 'planyV') return undefined; let n = 0; for (const p of s.lide.slice()) if (ziv(p) && p.id !== s.ja && !planyP(s, p).length && s.pla.length < PLANU) { const K = klice.filter((k) => smi(p, k) && !s.pla.some((z) => z.k === k)), z = K.length && zaloz(s, p, S.kus(s, K)); if (z) { n++; for (const q of s.lide) if (z.kdo.length < PLANY[z.k].min && q.id !== s.ja) pridej(s, z, q); } } return n > 0; }
export function dopln(s) { s.pla ||= []; s.plaH ||= []; }
export function oprav(s) {
  const pole = (a) => (Array.isArray(a) ? a : []), jm = (j) => Array.isArray(j) && typeof j[0] === 'string' && j.length === 3, ids = new Set(), obj = (z) => z && typeof z === 'object' && ma(z.k) && jm(z.jm), L = new Map(s.lide.map((p) => [p.id, p]));
  s.pla = pole(s.pla).filter((z) => { if (!obj(z) || !cele(z.id) || ids.has(z.id) || !cele(z.p) || !cele(z.od) || !cele(z.hot) || !Number.isFinite(z.v) || !Array.isArray(z.kdo) || !Array.isArray(z.h)) return false; ids.add(z.id); z.kdo = z.kdo.filter((i, j) => cele(i) && z.kdo.indexOf(i) === j && (!L.has(i) || smi({ ...L.get(i), pryc: 0 }, z.k))).slice(0, PLANY[z.k].max); z.h = z.h.filter((h) => Array.isArray(h) && cele(h[0]) && h[0] < KROKU && Number.isFinite(h[1])).slice(-7); return z.kdo.includes(z.p); }).slice(0, PLANU);
  s.plaH = pole(s.plaH).filter((z) => obj(z) && cele(z.n) && cele(z.d) && [0, 1].includes(z.ok)).slice(-24); for (const p of s.lide) if (p.plD !== undefined && !cele(p.plD)) delete p.plD; s.karty = s.karty.filter((c) => c.typ !== 'plan' || L.has(c.q) && s.pla.some((z) => z.id === c.z));
}
