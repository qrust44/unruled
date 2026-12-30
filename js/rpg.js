// Postava jako v RPG: talenty, nálezy, které se nosí, vzácná zvířata a směna věc za věc. Bez grafiky, náhoda jen přes rnd(s).
import { ja, vz, zmen, den, oznam, sance, mezi, vyb, omez, VECI } from './sim.js';
import { DOVED, KAPSY, BATOH, stupen, ma } from './postup.js';
import { stalose } from './prani.js';
/** Tři větve talentů; další v řadě jde vzít, až když hráč umí ten před ním. */
export const VETVE = { divocina: ['lovec', 'stopar', 'otuz', 'reznik'], remeslo: ['pevna', 'sklizen', 'setr', 'stavitel'], lide: ['vlidny', 'smlouva', 'lecitel', 'odmena'] };
export const TALENTY = Object.values(VETVE).flat();
/** Nálezy: věci, které se nedají vyrobit. Nosit jde dva najednou. Kořisti jsou jen ze vzácných zvířat. */
export const NALEZY = ['kompas', 'cocka', 'klic', 'uzel', 'splavek', 'denik', 'ohen', 'priliv', 'mech', 'paroh', 'tesak', 'drap'], KORIST = { jelen: 'paroh', vlk: 'tesak', medved: 'drap' }, NOSI = 2;
/** Vzácná zvířata: kolikrát víc vydrží a jak jsou velká. */
export const VZACNA = { jelen: { hp: 2.4, m: 1.22, b: [2.5, 3.1, 4] }, vlk: { hp: 2.6, m: 1.3, b: [.34, .35, .4] }, medved: { hp: 1.9, m: 1.28, b: [.62, .6, .6] } };
const O = (q) => q && typeof q === 'object' && !Array.isArray(q);
/* ---------- talenty ---------- */
export const umiT = (p, k) => !!p?.tal?.[k];
/** Body: jeden za každé dva stupně dovedností dohromady a jeden za každé tři splněné sliby. */
export const bodu = (s, p = ja(s)) => p ? Math.floor(DOVED.reduce((n, k) => n + stupen(p, k), 0) / 2) + Math.floor((s.rpg?.hot || 0) / 3) : 0;
export const volnych = (s, p = ja(s)) => p ? bodu(s, p) - Object.keys(p.tal || {}).length : 0;
export const muzeT = (s, k) => { const p = ja(s), V = Object.values(VETVE).find((v) => v.includes(k)); if (!p || !V || umiT(p, k) || volnych(s) < 1) return false; const i = V.indexOf(k); return !i || umiT(p, V[i - 1]); };
export function vezmiT(s, k) { if (!muzeT(s, k)) return false; (ja(s).tal ||= {})[k] = 1; oznam(s, 'talJo', ['@ta_' + k], 'dobre'); return true; }
/** Zapomene všechny talenty a body vrátí. */
export function vratT(s) { const p = ja(s); if (!p || !Object.keys(p.tal || {}).length) return false; p.tal = {}; return true; }
/* ---------- nálezy ---------- */
export const nosi = (s, p, k) => !!p && p.id === s.hrac && !!s.rpg?.nos?.includes(k);
export const maNalez = (s, k) => !!s.rpg?.nal[k];
export function vezmiNalez(s, k) { if (!NALEZY.includes(k) || maNalez(s, k)) return false; s.rpg.nal[k] = den(s) + 1; if (s.rpg.nos.length < NOSI) s.rpg.nos.push(k); oznam(s, 'nalezJo', ['@na_' + k], 'objev'); return k; }
/** Náhodný nález, který hráč ještě nemá; kořisti sem nepatří. */
export function novyNalez(s) { const V = NALEZY.filter((k) => !maNalez(s, k) && !Object.values(KORIST).includes(k)); return V.length ? vyb(s, V) : ''; }
/** Nasadí nebo sundá nález. Když je plno, sundá ten, který se nosí nejdéle. */
export function nasad(s, k) { if (!maNalez(s, k)) return false; const N = s.rpg.nos, i = N.indexOf(k); if (i >= 0) N.splice(i, 1); else { N.push(k); if (N.length > NOSI) N.shift(); } return true; }
/* ---------- vzácná zvířata ---------- */
/** Ulovené zvíře: započítá se do slibů a vzácné se zapíše. */
export function uloveno(s, q) { if (!s.rpg) return; stalose(s, 'lov', q.k); if (q.leg) { s.rpg.leg[q.k] = den(s) + 1; if (s.rpg.vzac?.k === q.k) s.rpg.vzac = null; oznam(s, 'legJo', ['@leg_' + q.k], 'objev'); } }
/** Každá minuta: co dělají nošené nálezy. */
export function rpgMinuta(s) { const j = ja(s); if (s.rpg && j && nosi(s, j, 'mech') && j.hlad < 80 && j.zdravi < 100) j.zdravi = Math.min(100, j.zdravi + .035); }
/* ---------- směna ---------- */
export const CENA = { jidlo: 1, drevo: 1, kamen: 1, hlina: 1, louc: 1, sipy: 1, houby: 1.5, byliny: 2, ryba: 2, maso: 2.5, pokrm: 3, vlna: 3, kuze: 4, med: 4, zelezo: 6, darek: 8, krystal: 9 }, CENA_N = 45;
/** Co má soused dnes na výměnu. Nové zboží mívá po dvou dnech. */
export function zbozi(s, p) { const q = p.zbozi; if (q && den(s) - q.d < 2) return q; const V = Object.keys(CENA), M = {}; for (let i = 0; i < 5; i++) { const k = vyb(s, V); M[k] = Math.max(1, Math.round(mezi(s, 6, 15) / CENA[k])); } return p.zbozi = { d: den(s), M, rad: vyb(s, V.filter((k) => !M[k])), nal: vz(p, s.hrac).n > 35 && sance(s, .3) ? novyNalez(s) : '' }; }
/** Za kolik soused bere hráčovy věci: podle vztahu a talentu. */
export const kurz = (s, p) => omez(.72 + vz(p, s.hrac).n / 260 + (umiT(ja(s), 'smlouva') ? .2 : 0), .5, 1.25);
export const vaha = (s, p, dam, chci, nal = false) => { const q = zbozi(s, p), D = Object.entries(dam).reduce((a, [k, n]) => a + n * CENA[k] * (k === q.rad ? 1.6 : 1), 0) * kurz(s, p), C = Object.entries(chci).reduce((a, [k, n]) => a + n * CENA[k], 0) + (nal && q.nal ? CENA_N : 0); return { D, C, jo: C > 0 && D + 1e-6 >= C }; };
/** Vymění dam za chci. Vrátí '' když to klaplo, jinak proč ne. */
export function smen(s, p, dam, chci, nal = false) { const j = ja(s), q = p && zbozi(s, p); if (!j || !q || vz(p, j.id).n < -30) return 'nechce'; const cel = (M, max) => Object.entries(M).every(([k, n]) => VECI.includes(k) && Number.isInteger(n) && n >= 0 && n <= (max[k] || 0)); if (!cel(dam, j.ma) || !cel(chci, q.M)) return 'neni'; const v = vaha(s, p, dam, chci, nal); if (!v.jo) return 'malo'; const K = ma(j, 'batoh') ? BATOH : KAPSY; for (const [k, n] of Object.entries(chci)) if (n && (j.ma[k] || 0) - (dam[k] || 0) + n > K) return 'plno';
  for (const [k, n] of Object.entries(dam)) { j.ma[k] -= n; q.M[k] = (q.M[k] || 0) + n; } for (const [k, n] of Object.entries(chci)) { q.M[k] -= n; j.ma[k] = (j.ma[k] || 0) + n; } for (const k in q.M) if (q.M[k] <= 0) delete q.M[k]; if (nal && q.nal) { vezmiNalez(s, q.nal); q.nal = ''; } if (q.zm !== den(s)) { q.zm = den(s); zmen(p, j, 3, 3); } s.poc.smen = (s.poc.smen || 0) + 1; return ''; }
/* ---------- uložený svět ---------- */
export function opravRpg(s) {
  const c = Number.isFinite; if (!O(s.rpg)) s.rpg = {}; const R = s.rpg; for (const k of ['nal', 'leg']) if (!O(R[k])) R[k] = {}; for (const k in R.nal) if (!NALEZY.includes(k)) delete R.nal[k]; for (const k in R.leg) if (!Object.hasOwn(VZACNA, k)) delete R.leg[k]; if (!Number.isInteger(R.hot) || R.hot < 0) R.hot = 0; if (R.hot > 9999) R.hot = 9999; R.nos = Array.isArray(R.nos) ? [...new Set(R.nos.filter((k) => R.nal[k]))].slice(0, NOSI) : [];
  for (const k of ['ukoly', 'nab', 'kdy']) delete R[k]; if (R.vzac && !(O(R.vzac) && Object.hasOwn(VZACNA, R.vzac.k) && c(R.vzac.x) && c(R.vzac.z))) R.vzac = null; R.vzac ??= null; const j = ja(s); if (j) { if (!O(j.tal)) j.tal = {}; for (const k in j.tal) if (!TALENTY.includes(k)) delete j.tal[k]; if (Object.keys(j.tal).length > bodu(s, j)) j.tal = {}; }
  for (const p of s.lide) { const q = p.zbozi; if (q !== undefined && !(O(q) && c(q.d) && O(q.M) && Object.entries(q.M).every(([k, n]) => VECI.includes(k) && c(n) && n >= 0) && VECI.includes(q.rad) && (!q.nal || NALEZY.includes(q.nal)))) delete p.zbozi; } }
