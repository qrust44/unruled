// Postava jako v RPG: talenty, nálezy, které se nosí, prosby sousedů, vzácná zvířata a směna věc za věc. Bez grafiky, náhoda jen přes rnd(s).
import { W, ja, kdo, vz, zmen, dal, den, dej, hlas, oznam, saga, rnd, sance, mezi, vyb, omez, dosp, pam, VECI } from './sim.js';
import { DOVED, KAPSY, BATOH, stupen, uc, ma } from './postup.js';
import { vyska } from './svet.js';
/** Tři větve talentů; další v řadě jde vzít, až když hráč umí ten před ním. */
export const VETVE = { divocina: ['lovec', 'stopar', 'otuz', 'reznik'], remeslo: ['pevna', 'sklizen', 'setr', 'stavitel'], lide: ['vlidny', 'smlouva', 'lecitel', 'odmena'] };
export const TALENTY = Object.values(VETVE).flat();
/** Nálezy: věci, které se nedají vyrobit. Nosit jde dva najednou. Kořisti jsou jen ze vzácných zvířat. */
export const NALEZY = ['kompas', 'cocka', 'klic', 'uzel', 'splavek', 'denik', 'ohen', 'priliv', 'mech', 'paroh', 'tesak', 'drap'], KORIST = { jelen: 'paroh', vlk: 'tesak', medved: 'drap' }, NOSI = 2;
/** Vzácná zvířata: kolikrát víc vydrží a jak jsou velká. */
export const VZACNA = { jelen: { hp: 2.4, m: 1.22, b: [2.5, 3.1, 4] }, vlk: { hp: 2.6, m: 1.3, b: [.34, .35, .4] }, medved: { hp: 1.9, m: 1.28, b: [.62, .6, .6] } };
const UKOLU = 4, O = (q) => q && typeof q === 'object' && !Array.isArray(q);
/* ---------- talenty ---------- */
export const umiT = (p, k) => !!p?.tal?.[k];
/** Body: jeden za každé dva stupně dovedností dohromady a jeden za každé tři splněné prosby. */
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
/* ---------- prosby sousedů ---------- */
const DONES = { drevo: 8, kamen: 8, byliny: 4, houby: 4, jidlo: 6, hlina: 6, vlna: 2, ryba: 3, maso: 3, kuze: 2, pokrm: 2, zelezo: 2 }, LOV = { zajic: 2, liska: 1, jelen: 1, vlk: 2 };
export const ukolOd = (s, id) => s.rpg.ukoly.find((u) => u.od === id) || null, vzkazPro = (s, id) => s.rpg.ukoly.find((u) => u.k === 'vzkaz' && u.pro === id && !u.mam) || null;
export function hotovU(s, u) { const j = ja(s); if (!u || !j) return false; return u.k === 'dones' ? (j.ma[u.co] || 0) >= u.n : u.k === 'lov' ? u.m >= u.n : u.k === 'misto' ? !!s.nalez[u.co] : u.k === 'legenda' ? !!s.rpg.leg[u.co] : !!u.mam; }
/** Má dnes tenhle soused nějakou prosbu? Nezávisí na náhodě, takže značka nad hlavou nebliká. */
export const maProsbu = (s, p) => { const j = ja(s); return !!(s.rpg && j && p && p !== j && dosp(p) && !p.pryc && !p.divny && s.rpg.ukoly.length < UKOLU && !ukolOd(s, p.id) && s.rpg.kdy[p.id] !== den(s) && vz(p, j.id).n > -20 && (p.id * 7 + den(s) * 3) % 5 < 2); };
/** Místo v krajině, kam se dá dojít, r0 až r1 metrů od ohně. */
function bodV(s, r0, r1) { const w = W(s); for (let t = 0; t < 60; t++) { const a = rnd(s) * 6.283, r = mezi(s, r0, r1), x = s.ohen.x + Math.sin(a) * r, z = s.ohen.z + Math.cos(a) * r, i = Math.floor(z) * w.n + Math.floor(x); if (x < 6 || z < 9 || x > w.n - 6 || z > w.n - 6 || w.chodi[i] !== 1 || w.dal[i] < 0 || vyska(w, x, z) < .5) continue; return [+x.toFixed(1), +z.toFixed(1)]; } return null; }
/** Vymyslí prosbu a čeká, jestli ji hráč vezme. */
export function nabidni(s, p) {
  if (!maProsbu(s, p)) return null; const j = ja(s), zima = den(s) % 12 >= 9, V = [['dones', 4], ['lov', s.rezim === 'klid' ? .6 : 2], ['ztrata', 2.4], ['vzkaz', 1.6], ['misto', 1.4], ['legenda', den(s) > 4 && vz(p, j.id).zn > 10 ? 1.1 : 0]]; let c = rnd(s) * V.reduce((n, v) => n + v[1], 0), k = 'dones'; for (const [q, v] of V) if ((c -= v) <= 0) { k = q; break; }
  let u = null; if (k === 'lov') { const co = vyb(s, Object.keys(LOV)); u = { k, co, n: LOV[co], m: 0 }; }
  else if (k === 'ztrata') { const b = bodV(s, 34, Math.min(95, s.n * .3)); if (b) u = { k, co: vyb(s, ['prsten', 'nuz', 'kniha', 'pistala']), x: b[0], z: b[1] }; }
  else if (k === 'vzkaz') { const Q = s.lide.filter((q) => q !== p && q !== j && dosp(q) && !q.pryc && !q.divny); if (Q.length) u = { k, pro: vyb(s, Q).id }; }
  else if (k === 'misto') { const M = W(s).mista.filter((m) => !s.nalez[m.k]).sort((a, b) => dal(a, s.ohen) - dal(b, s.ohen)); if (M.length) { const m = M[Math.floor(rnd(s) * Math.min(3, M.length))]; u = { k, co: m.k, x: m.x, z: m.z }; } }
  else if (k === 'legenda') { const L = Object.keys(VZACNA).filter((q) => !s.rpg.leg[q] && !s.rpg.ukoly.some((x) => x.co === q && x.k === k)), b = L.length && bodV(s, 60, Math.min(150, s.n * .42)); if (b) u = { k, co: vyb(s, L), x: b[0], z: b[1] }; }
  if (!u) { const co = vyb(s, Object.keys(DONES).filter((q) => !zima || !['byliny', 'houby', 'jidlo'].includes(q))); u = { k: 'dones', co, n: Math.max(1, Math.round(DONES[co] * mezi(s, .75, 1.35))) }; }
  const T = { dones: 1, vzkaz: .8, lov: 1.5, ztrata: 1.5, misto: 1.6, legenda: 3.4 }[u.k] * (umiT(j, 'odmena') ? 1.5 : 1), co = vyb(s, ['zelezo', 'vlna', 'kuze', 'krystal', 'med', 'sipy', 'pokrm'].filter((q) => q !== u.co)), CEN = { zelezo: 2, vlna: 2.4, kuze: 2, krystal: 1, med: 2, sipy: 8, pokrm: 3 };
  u.od = p.id; u.t = s.t; u.odm = { [co]: Math.max(1, Math.round(CEN[co] * T)) }; if ((u.k === 'legenda' || rnd(s) < .16 * T) && novyNalez(s)) u.nal = 1; s.rpg.kdy[p.id] = den(s); return s.rpg.nab = { ...u }; }
export function prijmi(s) { const u = s.rpg.nab; s.rpg.nab = null; if (!u || s.rpg.ukoly.length >= UKOLU || !kdo(s, u.od)) return null; u.id = s.nid++; s.rpg.ukoly.push(u); return u; }
export function odmitni(s) { const u = s.rpg.nab; s.rpg.nab = null; return u; }
export function vzdej(s, id) { const n = s.rpg.ukoly.length; s.rpg.ukoly = s.rpg.ukoly.filter((u) => u.id !== id); return s.rpg.ukoly.length < n; }
/** Odevzdá hotovou prosbu tomu, kdo ji zadal. Vrátí prosbu, nebo null. */
export function odevzdej(s, u) { const j = ja(s), p = u && kdo(s, u.od); if (!p || !hotovU(s, u)) return null; if (u.k === 'dones') { dej(j, u.co, -u.n); dej(p, u.co, u.n); } vzdej(s, u.id); for (const [k, n] of Object.entries(u.odm)) dej(j, k, n); s.rpg.hot++; zmen(p, j, u.k === 'legenda' ? 24 : 12, 8); pam(s, p, 'pomoc', j.id); p.nalada = omez(p.nalada + 12, 0, 100); uc(s, j, { lov: 'sber', legenda: 'sber', dones: 'sber', ztrata: 'beh', misto: 'beh', vzkaz: 'beh' }[u.k], 14); saga(s, 'ukolS', [p, j], 'dobre'); if (u.nal) { const k = novyNalez(s); if (k) vezmiNalez(s, k); } if (s.rpg.hot % 3 === 0) hlas(s, 'talBod', [], 'dobre'); return u; }
/** Popis prosby: klíč textu a co do něj dosadit. */
export const popisU = (s, u) => ['uk' + u.k[0].toUpperCase() + u.k.slice(1), [kdo(s, u.od)?.jm || '…', u.k === 'dones' ? '@' + u.co : u.k === 'lov' ? '@zve_' + u.co : u.k === 'legenda' ? '@leg_' + u.co : u.k === 'ztrata' ? '@zt_' + u.co : u.k === 'vzkaz' ? kdo(s, u.pro)?.jm || '…' : u.k === 'misto' ? '@smer_' + smerK(s, u) : '', String(u.n || '')]];
const smerK = (s, u) => ['v', 'jv', 'j', 'jz', 'z', 'sz', 's', 'sv'][(Math.round(Math.atan2(u.z - s.ohen.z, u.x - s.ohen.x) / (Math.PI / 4)) + 8) % 8];
/** Kam teď za prosbou jít: [x, z, druh], nebo null. */
export function kamU(s, u) { if (!hotovU(s, u)) { if (u.x !== undefined && !(u.k === 'misto')) return [u.x, u.z, 'kam']; if (u.k === 'vzkaz') { const q = kdo(s, u.pro); return q && !q.pryc ? [q.x, q.z, 'clovek', q.id] : null; } return null; } const p = kdo(s, u.od); return p && !p.pryc ? [p.x, p.z, 'zpet', p.id] : null; }
/** Ulovené zvíře: započítá se do proseb a vzácné se zapíše. */
export function uloveno(s, q) { if (!s.rpg) return; for (const u of s.rpg.ukoly) if (u.k === 'lov' && u.co === q.k && u.m < u.n) { u.m++; hlas(s, 'ukPrib', ['@zve_' + q.k, String(u.m), String(u.n)], 'vec'); } if (q.leg) { s.rpg.leg[q.k] = den(s) + 1; oznam(s, 'legJo', ['@leg_' + q.k], 'objev'); } }
/** Každá minuta: ztracené věci, vzácná zvířata u cíle a prosby lidí, kteří tu už nejsou. */
export function rpgMinuta(s, HP) {
  const j = ja(s), R = s.rpg; if (!R || !j) return; if (nosi(s, j, 'mech') && j.hlad < 80 && j.zdravi < 100) j.zdravi = Math.min(100, j.zdravi + .035);
  if (s.t % 30 === 0) R.ukoly = R.ukoly.filter((u) => { if (kdo(s, u.od) && (u.k !== 'vzkaz' || u.mam || kdo(s, u.pro))) return true; hlas(s, 'ukZanik', [], 'lide'); return false; });
  if (s.jinde) return; for (const u of R.ukoly) { if (u.k === 'ztrata' && !u.mam && Math.hypot(u.x - j.x, u.z - j.z) < 2.2) { u.mam = 1; hlas(s, 'ztJo', ['@zt_' + u.co], 'objev'); }
    if (u.k === 'legenda' && !R.leg[u.co] && Math.hypot(u.x - j.x, u.z - j.z) < 60 && !s.zver.some((q) => q.leg && q.k === u.co)) { s.zver.push({ id: s.nid++, k: u.co, leg: 1, x: u.x, z: u.z, px: u.x, pz: u.z, hp: HP[u.co].hp * VZACNA[u.co].hp, a: 0, st: 0 }); hlas(s, 'legTu', ['@leg_' + u.co], 'objev'); } } }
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
  const c = Number.isFinite; if (!O(s.rpg)) s.rpg = {}; const R = s.rpg; for (const k of ['nal', 'leg', 'kdy']) if (!O(R[k])) R[k] = {}; for (const k in R.nal) if (!NALEZY.includes(k)) delete R.nal[k]; for (const k in R.leg) if (!Object.hasOwn(VZACNA, k)) delete R.leg[k]; for (const k in R.kdy) if (!s.lide.some((p) => p.id === +k)) delete R.kdy[k]; if (!Number.isInteger(R.hot) || R.hot < 0) R.hot = 0; if (R.hot > 9999) R.hot = 9999; R.nos = Array.isArray(R.nos) ? [...new Set(R.nos.filter((k) => R.nal[k]))].slice(0, NOSI) : [];
  const dob = (u) => O(u) && s.lide.some((p) => p.id === u.od) && O(u.odm) && Object.entries(u.odm).every(([k, n]) => VECI.includes(k) && c(n) && n > 0 && n < 100) && (u.x === undefined || c(u.x) && c(u.z)) && ({ dones: () => VECI.includes(u.co) && u.n > 0, lov: () => Object.hasOwn(LOV, u.co) && u.n > 0 && c(u.m), ztrata: () => c(u.x) && typeof u.co === 'string', vzkaz: () => s.lide.some((p) => p.id === u.pro), misto: () => W(s).mista.some((m) => m.k === u.co) && c(u.x), legenda: () => Object.hasOwn(VZACNA, u.co) && c(u.x) }[u.k]?.() ?? false);
  R.ukoly = Array.isArray(R.ukoly) ? R.ukoly.filter((u) => dob(u) && c(u.id)).slice(0, UKOLU) : []; if (R.nab && !dob(R.nab)) R.nab = null; R.nab ??= null; const j = ja(s); if (j) { if (!O(j.tal)) j.tal = {}; for (const k in j.tal) if (!TALENTY.includes(k)) delete j.tal[k]; if (Object.keys(j.tal).length > bodu(s, j)) j.tal = {}; }
  for (const p of s.lide) { const q = p.zbozi; if (q !== undefined && !(O(q) && c(q.d) && O(q.M) && Object.entries(q.M).every(([k, n]) => VECI.includes(k) && c(n) && n >= 0) && VECI.includes(q.rad) && (!q.nal || NALEZY.includes(q.nal)))) delete p.zbozi; } }
