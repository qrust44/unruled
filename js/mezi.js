// Unruled – co se děje mezi lidmi: rozhovory, tajemství a zvěsti, sliby, sešlosti, zvyky dvojic a vzpomínky jednoho na druhého.
// Nic z toho není příkaz. Kdo slíbí, nemusí dodržet, kdo ví, nemusí mlčet. Rozhoduje povaha, vztah a kousek náhody.
// Data a texty vyrábí nastroje/zdroj/gen.py ze souborů mezi*.txt.
import { sum, vedle } from './krajina.js';
import * as S from './sim.js';
import * as O from './osudy.js';
import * as C from './ciny.js';
import * as Z from './zivot.js';
import { ATR, NAZORY } from './povahy.js';
import { MEZI } from './mezi2.js';
const DEN = 240, ma = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), obj = (o) => o && typeof o === 'object' && !Array.isArray(o), c100 = (x) => (x < 0 ? 0 : x > 100 ? 100 : Math.round(x)), cele = (n) => Number.isInteger(n) && n >= 0, mez = (x, a, b) => Math.max(a, Math.min(b, x));
const rozeber = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v.replace(/ *\| */g, '|'), k)]));
export const TEMA = rozeber(MEZI.TEMA, (v) => { const [a, b] = v.split('|'), [kdo, ik, ton] = a.split(' '); return { deti: kdo === 'k', ik, ton, rad: b.split(' ') }; });
export const TON = rozeber(MEZI.TON, (v) => { const [a, b, c] = v.split('|'), [ik, ton] = a.split(' '); return { ik, ton, um: b.split(' '), rad: c.split(' ') }; });
export const TAJ = rozeber(MEZI.TAJ, (v) => { const [kdo, n, ik] = v.split(' '); return { deti: kdo === 'k', n: +n, ik }; });
export const SLIB = rozeber(MEZI.SLIB, (v) => { const [kdo, d, u, ik] = v.split(' '), [typ, a, b] = u.split(':'); return { deti: kdo === 'k', dni: +d, typ, a, n: +b || 0, ik }; });
export const SES = rozeber(MEZI.SES, (v) => { const [kdo, j, ik, ton, min] = v.split(' '); return { deti: kdo === 'k', j: +j, ik, ton, min: +min }; });
export const MOMENT = rozeber(MEZI.MOMENT, (v) => { const [n, c] = v.split(' '), [a, b] = c.split(','); return { n: +n, a, b }; });
export const RITUAL = rozeber(MEZI.RITUAL, (v) => { const [kdo, ik] = v.split(' '); return { deti: kdo === 'k', ik }; });
export const DYN = rozeber(MEZI.DYN, (v) => { const [z, ik] = v.split(' '); return { z, ik }; });
export const VZP = rozeber(MEZI.VZP, (v) => { const [n, ik] = v.split(' '); return { n: +n, ik }; });
const vlast = (x) => x.split(' ').map((q) => q.replace('-', ''));
export const VYZVA = rozeber(MEZI.VYZVA, (v) => { const [a, b] = v.split('|'), [kdo, ik, ton] = a.split(' '); return { deti: kdo === 'k', ik, ton, um: vlast(b), zn: b.split(' ').map((q) => (q.endsWith('-') ? -1 : 1)) }; });
export const SMIR = rozeber(MEZI.SMIR, (v) => { const [a, b] = v.split('|'), [ik, ton] = a.split(' '); return { ik, ton, um: b.split(' ') }; });
export const PROJEV = rozeber(MEZI.PROJEV, (v) => { const [a, b] = v.split('|'), [ik, ton, plus, minus, ok, ne] = a.split(' '); return { ik, ton, plus: +plus, minus: +minus, ok, ne, um: b.split(' ') }; });
export const POSTOJ = rozeber(MEZI.POSTOJ, (v) => { const [ik, ton] = v.split(' '); return { ik, ton }; });
export const NALADA = rozeber(MEZI.NALADA, (v) => { const [ik, ton] = v.split(' '); return { ik, ton }; });
for (const [k, g] of Object.entries({ TEMA, TON, SMIR, VYZVA, PROJEV })) for (const x in g) for (const a of [...(g[x].rad || []), ...(g[x].um || [])]) if (!ATR.includes(a)) throw new Error(`${k} ${x}: ${a}`);
const klice = (o) => Object.keys(o), smim = (o, k, p) => p.role !== 'dite' || o[k].deti, ziv = (p) => !!p?.at && ['osadnik', 'dite'].includes(p.role), at = (p, k) => C.at(p, k), prum = (p, L) => L.reduce((a, k) => a + at(p, k), 0) / L.length - 50;
const jmZ = (p) => [p.jm, p.look.z, p.id], hrajeSam = (s, p) => p.id === s.ja && !(s.autoHlas && s.auto), citac = (p, k) => { p.mz ||= {}; p.mz[k] = (p.mz[k] || 0) + 1; };

/* ---------- jak se kdo chová k lidem ---------- */
// Čtyři věci, které má každý odjakživa: co ho potěší, co neodpustí, jak se hádá a jak ukazuje náklonnost.
export function styl(p) { const h = (i, L) => L[Math.floor(sum(p.id, 401 + i, 37) * L.length)], potesi = h(1, MEZI.POTESI); let rani = h(2, MEZI.RANI); if (rani === potesi) rani = 'slibZ'; return { potesi, rani, hada: h(3, MEZI.HADA), naklon: h(4, MEZI.NAKLON) }; }
const POD = (a, b, k) => (at(a, k) + at(b, k)) / 2;
// Druh vztahu se neukládá, vyplývá z povah a z toho, co mezi dvěma lidmi je.
export function dyn(s, p, q) {
  if (!ziv(p) || !ziv(q) || p === q) return null; const a = S.vztah(p, q), b = S.vztah(q, p), v = (a + b) / 2, r = Math.abs(a - b), ma_ = (x, y, ...k) => (x.pou || []).some((e) => e.q === y.id && k.includes(e.k)), kdo = (...k) => ma_(p, q, ...k) || ma_(q, p, ...k);
  if (v < -.55) return 'valkaD'; if (v < -.2) return kdo('krivda', 'zklamani') || (p.vzp || []).some((e) => e.q === q.id && VZP[e.k].n < -10) ? 'krivdaD' : POD(p, q, 'vznetlivost') > 60 ? 'rezeD' : POD(p, q, 'tajemnost') > 60 ? 'faleD' : POD(p, q, 'klidnost') > 55 ? 'ledD' : 'vyhybD';
  if (r > .5) return a < 0 && at(p, 'bazlivost') > 60 || b < 0 && at(q, 'bazlivost') > 60 ? 'bojiseD' : 'jednoL'; if (kdo('ucitel', 'zak')) return 'ucitel_'; if (kdo('vudce', 'verny_')) return 'vudceD'; if (kdo('souper', 'sok')) return 'rivalD'; if (p.vz[q.id] === undefined && q.vz[p.id] === undefined || Math.abs(v) < .04) return 'neznD';
  if (v > .3) return POD(p, q, 'vznetlivost') > 58 ? 'hastav' : POD(p, q, 'humor') > 60 ? 'smichD' : POD(p, q, 'fantazie') > 60 ? 'snilciD' : POD(p, q, 'pracovitost') > 60 ? 'pracD' : POD(p, q, 'samota') > 57 ? 'tichyD' : p.dum && p.dum === q.dum ? 'domaD' : kdo('kumpan') && POD(p, q, 'pruznost') > 52 ? 'zrcadD' : v > .65 ? 'usmev2' : 'opora';
  return v < -.1 && kdo('kumpan', 'pokrevni') ? 'pauzaD' : v < 0 ? 'opatrD' : POD(p, q, 'dravost') > 58 ? 'rivalD' : POD(p, q, 'vyrecnost') < 42 ? 'nudaD' : 'zdvorD';
}
/* ---------- vzpomínky ---------- */
export const VZPOMINEK = 14;
export function vzpomen(s, p, k, q) { if (!ziv(p) || !q || p === q || !ma(VZP, k)) return; const L = (p.vzp ||= []), i = L.findIndex((e) => e.k === k && e.q === q.id), n = i < 0 ? 1 : Math.min(99, L.splice(i, 1)[0].n + 1); L.push({ k, q: q.id, jm: jmZ(q), d: S.den(s), n }); if (L.length > VZPOMINEK) L.shift(); }

/* ---------- tajemství a zvěsti ---------- */
export const TAJEMSTVI = 40; const vedi = (s, z) => z.vi.map((i) => S.cl(s, i)).filter(Boolean);
export const najdiTaj = (s, id) => s.taj.find((z) => z.id === id);
// Co hráč ví: cizí tajemství, která slyšel, a svoje vlastní. O zvěsti sám o sobě se dozví, až mu ji někdo řekne.
export const tajP = (s, p) => s.taj.filter((z) => z.p !== p.id && z.vi.includes(p.id)), svoje = (s, p) => s.taj.filter((z) => z.p === p.id && (!z.l || z.pv));
export function noveTaj(s, p, k = null, od = null) {
  if (!ziv(p) || s.taj.filter((z) => z.p === p.id).length > 3) return null; const K = klice(TAJ).filter((x) => smim(TAJ, x, p) && !s.taj.some((z) => z.p === p.id && z.k === x)); if (!k) k = S.kus(s, K); else if (!K.includes(k)) return null; if (!k) return null;
  // Když je tajemství moc, zapadne nejstarší, na kterém nikomu nic nevisí a o kterém hráč neví.
  if (s.taj.length >= TAJEMSTVI) { const i = s.taj.findIndex((z) => z.p !== s.ja && !z.vi.includes(s.ja) && !s.sli.some((x) => x.tj === z.id) && !s.karty.some((c) => c.typ === 'mezi' && c.z === z.id)); if (i < 0) return null; s.taj.splice(i, 1); }
  const z = { id: ++s.cid, k, p: p.id, jm: jmZ(p), vi: od ? [od.id] : [], od: S.den(s) }; if (od) z.l = od.id; s.taj.push(z); return z;
}
// Někdo to někomu řekne. Vlastník se to může doslechnout a zjistit, od koho to šlo.
export function povez(s, a, z, b) {
  const p = S.cl(s, z.p); if (!p || !ziv(b) || !ziv(a) || a === b || b.role !== p.role && b !== p) return null; const L = s.sli.find((x) => x.k === 'mlcet_s' && x.a === a.id && x.tj === z.id); if (L && b.id !== L.b) poruseno(s, L);
  if (b === p) { if (z.pv) return { uz: 1 }; doslech(s, z, a, p); return { sam: 1 }; } if (z.vi.includes(b.id)) return { uz: 1 };
  z.vi.push(b.id); S.zmen(b, p, TAJ[z.k].n / 100 * (.6 + at(b, 'citlivost') / 125)); C.pocit(b, TAJ[z.k].n < -7 ? 'podezreni' : TAJ[z.k].n > 6 ? 'dojeti' : 'zvedavost', .4); if (z.p !== a.id) S.zmen(b, a, .03);
  if (!z.pv && z.p !== a.id && S.rnd(s) < .14 + at(p, 'smysly') / 700) doslech(s, z, a, p); const N = s.lide.filter((q) => ziv(q) && q.role === p.role && q !== p).length; if (z.vi.length >= Math.max(4, N * .6)) verejne(s, z, p); return { ok: 1 };
}
function doslech(s, z, a, p) {
  z.pv = 1; const kdo = z.l || a.id, v = S.cl(s, kdo) || a; if (v === p) return; const r = styl(p).rani, si = z.l ? .22 : r === 'tajZ' ? .4 : .2; S.zmen(p, v, -si); C.pocit(p, z.l ? 'vztek' : 'stud', .5); vzpomen(s, p, z.l ? 'famaV' : 'tajV', v); if (!z.l && S.vztah(p, v) < .2) C.pouto(p, 'zklamani', v);
  S.zapis(s, 'tajD', { x: p, y: v, tj: z.l ? 1 : 0 }, p.id === s.ja || v.id === s.ja ? 4 : 1); if (hrajeSam(s, v) && !s.autoHlas && !s.karty.some((c) => c.typ === 'mezi')) s.karty.push({ typ: 'mezi', m: 'krik', q: p.id, l: z.l ? 1 : 0, tj: z.k, den: S.den(s) });
}
function verejne(s, z, p) { s.taj = s.taj.filter((q) => q !== z); s.sli = s.sli.filter((x) => x.tj !== z.id); const n = TAJ[z.k].n; C.stav(s, p, n < 0 ? 'zahanbeny' : 'hrdyS'); C.pocit(p, n < 0 ? 'stud' : 'dojeti', .5); S.zapis(s, 'tajV', { x: p, tk: z.k, l: z.l ? 1 : 0 }, p.id === s.ja ? 4 : 3); }

/* ---------- sliby ---------- */
export const SLIBU = 40; export const najdiSlib = (s, id) => s.sli.find((z) => z.id === id), slibyP = (s, p) => s.sli.filter((z) => z.a === p.id || z.b === p.id);
export function smiSlib(s, a, b, k) { if (!ma(SLIB, k) || !ziv(a) || !ziv(b) || a === b || a.role !== b.role && k !== 'hra_s' && k !== 'prijit' || !smim(SLIB, k, a) || !smim(SLIB, k, b) || s.sli.length >= SLIBU || s.sli.filter((z) => z.a === a.id).length > 5 || s.sli.some((z) => z.a === a.id && z.b === b.id && z.k === k)) return false; const c = SLIB[k]; return k !== 'mlcet_s' && (c.typ !== 'cin' || C.smiCin(a, c.a, b)); }
export function dejSlib(s, a, b, k, tj = 0) {
  if (tj ? s.sli.length >= SLIBU || s.sli.some((z) => z.a === a.id && z.tj === tj) : !smiSlib(s, a, b, k)) return null; const z = { id: ++s.cid, k, a: a.id, b: b.id, ja: jmZ(a), jb: jmZ(b), od: S.den(s), do: S.den(s) + SLIB[k].dni, n: 0 }; if (tj) z.tj = tj; s.sli.push(z); S.zmen(b, a, .04); C.pocit(b, 'nadeje_', .3); S.zapis(s, 'slibD', { x: a, y: b, sl: k }, a.id === s.ja || b.id === s.ja ? 3 : 1); return z;
}
const pryc = (s, z) => { s.sli = s.sli.filter((q) => q !== z); };
function splneno(s, z) { const a = S.cl(s, z.a), b = S.cl(s, z.b); pryc(s, z); if (!a || !b) return; S.zmen(b, a, .2); S.zmen(a, b, .06); C.pocit(b, 'vdecnost', .5); C.pocit(a, 'uleva', .4); a.at[ATR.indexOf('svedomi')] = c100(a.at[ATR.indexOf('svedomi')] + 1); citac(a, 's'); vzpomen(s, b, z.tj ? 'tajU' : 'slibA', a); S.zapis(s, 'slibA', { x: a, y: b, sl: z.k }, a.id === s.ja || b.id === s.ja ? 4 : 1); }
function poruseno(s, z) { const a = S.cl(s, z.a), b = S.cl(s, z.b); pryc(s, z); if (!a || !b) return; const r = styl(b).rani === 'slibZ' ? 1.6 : 1; S.zmen(b, a, -.24 * r); C.pocit(b, 'odpor', .5); if (at(a, 'svedomi') > 45) C.pocit(a, 'vina', .5); if (S.vztah(b, a) < .3) C.pouto(b, 'zklamani', a); vzpomen(s, b, 'slibN', a); S.zapis(s, 'slibN', { x: a, y: b, sl: z.k }, a.id === s.ja || b.id === s.ja ? 4 : 2); }
const zaplat = (s, z) => { const c = SLIB[z.k], a = S.cl(s, z.a), b = S.cl(s, z.b), k = c.a === 'j' ? 'jidlo' : 'drevo'; if (!a || !b || a[k] < c.n) return false; a[k] -= c.n; b[k] += c.n; splneno(s, z); return true; };
export const jdeSplnit = (s, z) => { const c = SLIB[z.k], a = S.cl(s, z.a); return c.typ === 'dej' && !!a && a[c.a === 'j' ? 'jidlo' : 'drevo'] >= c.n; };
function slibyDen(s, D) {
  for (const z of s.sli.slice()) {
    if (!s.sli.includes(z)) continue; const a = S.cl(s, z.a), b = S.cl(s, z.b), c = SLIB[z.k]; if (!ziv(a) || !ziv(b)) { pryc(s, z); continue; } if (a.pryc || b.pryc) { z.do = Math.max(z.do, D + 2); continue; } if (z.tj && !najdiTaj(s, z.tj)) { pryc(s, z); continue; }
    const sam = hrajeSam(s, a), u = (at(a, 'svedomi') + at(a, 'vernost') + at(a, 'pamet')) / 300 + S.vztah(a, b) * .25; if (D > z.do) { if (['ne', 'mlc'].includes(c.typ) || !sam && c.typ !== 'dej' && S.rnd(s) < u + .15 || !sam && c.typ === 'dej' && S.rnd(s) < u + .15 && zaplat(s, z)) { if (s.sli.includes(z)) splneno(s, z); } else poruseno(s, z); } else if (!sam && c.typ === 'dej' && D > z.od && S.rnd(s) < u * .5) zaplat(s, z);
  }
}

/* ---------- zvyky dvojic ---------- */
export const RITUALU = 30; export const ritualyP = (s, p) => s.rit.filter((z) => z.a === p.id || z.b === p.id), ritual = (s, p, q) => s.rit.find((z) => z.a === p.id && z.b === q.id || z.a === q.id && z.b === p.id);
export function novyRitual(s, a, b, k) { if (!ma(RITUAL, k) || !ziv(a) || !ziv(b) || a === b || a.role !== b.role || !smim(RITUAL, k, a) || s.rit.length >= RITUALU || ritual(s, a, b) || ritualyP(s, a).length > 3 || ritualyP(s, b).length > 3) return null; const per = S.kus(s, [3, 4, 5, 7]), z = { id: ++s.cid, k, a: a.id, b: b.id, ja: jmZ(a), jb: jmZ(b), od: S.den(s), per, dal: S.den(s) + per, n: 0, m: 0 }; s.rit.push(z); S.zmen(a, b, .06); S.zmen(b, a, .06); S.zapis(s, 'ritN', { x: a, y: b, ri: k }, a.id === s.ja || b.id === s.ja ? 4 : 1); return z; }
export function zrusRitual(s, z, kdo = null) { s.rit = s.rit.filter((q) => q !== z); const a = S.cl(s, z.a), b = S.cl(s, z.b); if (!a || !b) return; if (kdo) S.zmen(kdo === a ? b : a, kdo, -.08); vzpomen(s, a, 'ritK', b); vzpomen(s, b, 'ritK', a); S.zapis(s, 'ritK', { x: a, y: b, ri: z.k }, a.id === s.ja || b.id === s.ja ? 4 : 1); }
function ritualyDen(s, D) {
  for (const z of s.rit.slice()) {
    const a = S.cl(s, z.a), b = S.cl(s, z.b); if (!ziv(a) || !ziv(b) || a.role !== b.role) { s.rit = s.rit.filter((q) => q !== z); continue; } if (a.pryc || b.pryc) { z.dal = Math.max(z.dal, D + 1); continue; } if (D < z.dal) continue; z.dal = D + z.per;
    const zap = [a, b].find((p) => !hrajeSam(s, p) && S.rnd(s) < .03 + (100 - at(p, 'pamet')) / 700 + Math.max(0, -S.vztah(p, p === a ? b : a)) * .7), me = a.id === s.ja || b.id === s.ja; if (zap) { const o = zap === a ? b : a; z.m++; S.zmen(o, zap, -.07); C.pocit(o, 'osameni', .4); if (z.m > 2 || S.vztah(o, zap) < -.2) zrusRitual(s, z); else S.zapis(s, 'ritM', { x: zap, y: o, ri: z.k }, me ? 3 : 1); continue; }
    z.n++; z.m = 0; S.zmen(a, b, .05); S.zmen(b, a, .05); C.pocit(a, 'radost', .3); C.pocit(b, 'radost', .3); if (z.n % 4 === 0) { vzpomen(s, a, 'ritV', b); vzpomen(s, b, 'ritV', a); C.pouto(a, 'kumpan', b); C.pouto(b, 'kumpan', a); } S.zapis(s, 'ritA', { x: a, y: b, ri: z.k, n: z.n }, me ? 2 : 1);
  }
}

/* ---------- sešlosti ---------- */
export const SESLOSTI = 3, TAKT = 16, MOMENTU = 5; export const najdiSes = (s, id) => s.ses.find((z) => z.id === id), sesP = (s, p) => s.ses.find((z) => z.kdo.includes(p.id));
const volny = (s, q) => ziv(q) && !(q.id === s.ja && q.co) && !q.spi && !q.pryc && !(q.nem?.sila > .4) && !sesP(s, q) && !S.temno(s);
// Kdo má hlad nebo rozdělanou práci, ten na cizí slavnost nejde. Když volá hráč, stačí mít co jíst.
const muzeS = (s, q, p) => q.role === 'dite' || (p.id === s.ja ? q.jidlo >= 2 : q.jidlo >= 7 && !q.co && q.id !== s.ja);
const dojdi = (s, q, z, i) => { const u = i * 2.4, r = 1.2 + (i % 3) * .55; q.spi = 0; q.cek = 0; const v = vedle(s.k, z.x + Math.cos(u) * r, z.y + Math.sin(u) * r * .8, 4); return !!v && S.jdi(s, q, v[0] + .5, v[1] + .5, null, TAKT * (MOMENTU + 1)); };
export function svolej(s, p, k = null) {
  if (!ziv(p) || p.pryc || s.ses.length >= SESLOSTI || sesP(s, p)) return null; if (!k) k = S.kus(s, klice(SES).filter((x) => smim(SES, x, p) && p.jidlo >= SES[x].j + 2)); if (!ma(SES, k) || !smim(SES, k, p) || p.jidlo < SES[k].j) return null; const c = SES[k];
  const V = s.lide.filter((q) => q !== p && q.role === p.role && volny(s, q) && S.vz2(q, p) < 34 && q.co?.typ !== 'cin' && muzeS(s, q, p)).map((q) => [q, S.vztah(q, p) * .7 + (50 - at(q, 'samota')) / 110 + S.rnd(s) * .5 + .1 + (['prijit', 'navstev'].some((x) => s.sli.some((z) => z.k === x && z.a === q.id && z.b === p.id)) ? .5 : 0)]).filter(([q, v]) => v > .05 && q.id !== s.ja).sort((a, b) => b[1] - a[1]).slice(0, 11).map(([q]) => q);
  p.jidlo -= c.j; const z = { id: ++s.cid, k, p: p.id, jm: jmZ(p), kdo: [p.id], x: +p.x.toFixed(2), y: +p.y.toFixed(2), od: S.den(s), dal: s.t + TAKT + 14, v: 0, h: [] }; s.ses.push(z); p.kam = null; p.co = null; p.cek = TAKT * (MOMENTU + 2); V.forEach((q, i) => { if (dojdi(s, q, z, i)) z.kdo.push(q.id); }); citac(p, 'h');
  const me = S.ja(s); S.zapis(s, 'sesU', { x: p, ss: k }, me === p ? 4 : 2); if (me && me !== p && me.role === p.role && !s.karty.some((q) => q.typ === 'mezi') && volny(s, me) && S.vztah(p, me) > -.3) { if (s.autoHlas) { if (s.auto) pridej(s, me, z); } else s.karty.push({ typ: 'mezi', m: 'pozvani', q: p.id, z: z.id, den: S.den(s) }); } return z;
}
export function pridej(s, q, z) { if (!z || !ziv(q) || q.pryc || sesP(s, q) || S.cl(s, z.p)?.role !== q.role || z.kdo.length >= 14) return false; if (!dojdi(s, q, z, z.kdo.length)) return false; z.kdo.push(q.id); const h = S.cl(s, z.p); S.zmen(h, q, .05); if (z.kdo.length > 1) z.dal = Math.max(z.dal, s.t + 10); return true; }
// Kdo mezitím dospěl, do dětské sešlosti už nepatří a naopak.
const tamJsou = (s, z) => { const r = S.cl(s, z.p)?.role; return z.kdo.map((i) => S.cl(s, i)).filter((q) => ziv(q) && q.role === (r || q.role) && !q.pryc && S.vz2(q, z) < 7); };
function konecSes(s, z, jak) {
  s.ses = s.ses.filter((q) => q !== z); s.karty = s.karty.filter((c) => c.typ !== 'mezi' || c.z !== z.id); const L = tamJsou(s, z), p = S.cl(s, z.p), me = z.kdo.includes(s.ja) && !!s.ja, U = L.filter((q) => q.role === 'osadnik'); if (SES[z.k].j) for (const q of U) q.jidlo += SES[z.k].j / U.length; /* co se přineslo, to se sní dohromady */ for (const q of L) if (q.cek > 6 && !q.co) q.cek = 3; if (jak !== 'nic') { const d = jak === 'A' ? .05 : -.02; for (const a of L) { for (const b of L) if (a !== b) S.zmen(a, b, d); C.pocit(a, jak === 'A' ? 'radost' : 'nuda', .5); if (p && a !== p) { S.zmen(a, p, jak === 'A' ? .06 : -.03); vzpomen(s, a, jak === 'A' ? 'sesD' : 'sesZ', p); } }
    if (z.k === 'narozen' && jak === 'A' && p) C.pocit(p, 'dojeti', .6); if (z.k === 'stavebka' && jak === 'A' && p) p.drevo += L.length; if (['souditko', 'smirS_', 'hadkaS'].includes(z.k) && jak === 'A') for (const a of L) for (const b of L) if (a !== b && S.vztah(a, b) < 0) S.zmen(a, b, .18); if (z.k === 'ochutS') for (const a of L) C.stav(s, a, 'opily'); if (z.k === 'stydS' && jak === 'N' && L.length) { const o = S.kus(s, L), t = noveTaj(s, o); if (t) for (const q of L) if (q !== o && !t.vi.includes(q.id)) t.vi.push(q.id); }
  }
  s.sesH.push({ k: z.k, jm: z.jm, d: S.den(s), jak, n: L.length, h: z.h }); if (s.sesH.length > 24) s.sesH.shift(); S.zapis(s, 'ses' + (jak === 'nic' ? 'K' : jak), { x: p || null, ss: z.k, n: L.length, jmS: z.jm, mx: z.x, my: z.y }, me ? 4 : jak === 'nic' ? 1 : 2);
}
function momentSes(s, z) {
  const p = S.cl(s, z.p), L = tamJsou(s, z), c = SES[z.k]; z.dal = s.t + TAKT; delete z.ja; if (!p || p.pryc || S.hod(s) > .9 && L.length < 3) return konecSes(s, z, 'nic'); if (L.length < 2) { z.cek = (z.cek || 0) + 1; if (z.cek > 2) konecSes(s, z, 'nic'); return; } if (z.h.length >= MOMENTU) return konecSes(s, z, z.v >= 0 ? 'A' : 'N');
  const x = S.kus(s, L), y = S.kus(s, L.filter((q) => q !== x)), nl = .55 + S.vztah(x, y) * .3 + (POD(x, y, 'humor') - 50) / 220 + (POD(x, y, 'klidnost') - 50) / 260 - (POD(x, y, 'vznetlivost') - 50) / 260 + z.v * .02 - (L.length < c.min ? .1 : 0), dob = S.rnd(s) < nl, K = klice(MOMENT).filter((k) => MOMENT[k].n > 0 === dob && !z.h.some((h) => h[0] === k)), k = S.kus(s, K), m = MOMENT[k];
  S.zmen(y, x, m.n / 100); S.zmen(x, y, m.n / 160); C.pocit(x, m.a, .4); C.pocit(y, m.b, .4); z.v = mez(z.v + Math.sign(m.n), -9, 9); z.h.push([k, jmZ(x), jmZ(y)]); if (x.id === s.ja || y.id === s.ja) S.zapis(s, 'sesM', { x, y, mo: k }, 2);
}

/* ---------- rozhovory ---------- */
export const KOL = 4; const vyberZ = (K, a, b, n) => { const L = K.slice(), V = []; for (let i = 0; i < n && L.length; i++) V.push(L.splice(Math.floor(sum(a + i * 7, b, 51) * L.length), 1)[0]); return V; };
export const temata = (s, p, q) => vyberZ(klice(TEMA).filter((k) => smim(TEMA, k, p) && smim(TEMA, k, q)), S.den(s) % 997 + p.id % 89, q.id % 9973, 7);
export const tony = (s) => { const r = s.rozh; return r ? vyberZ(klice(TON), S.den(s) % 997 + r.h.length * 31, r.q % 9973, 5) : []; };
export const mluvili = (s, q) => q.rzD === S.den(s);
export function sanceT(s, p, q, te, to, uz = []) { const c = TON[to]; return mez(.44 + prum(p, c.um) / 230 + prum(q, c.rad) / 130 + prum(q, TEMA[te].rad) / 320 + S.vztah(q, p) * .2 + (styl(q).potesi === 'rec' ? .1 : 0) - (styl(q).rani === 'rec' ? .1 : 0) - uz.filter((x) => x === to).length * .18 - (q.cit?.vztek || 0) * .15, .05, .95); }
const DAR = [-.18, -.06, .03, .1, .2];
function dopadR(s, p, q, te, gr) {
  S.zmen(q, p, DAR[gr]); S.zmen(p, q, DAR[gr] * .7); C.pocit(q, ['vztek', 'nuda', 'klid', 'radost', 'dojeti'][gr], .4); C.pocit(p, ['vztek', 'zmatek', 'klid', 'radost', 'dojeti'][gr], .3); if (gr === 4) { vzpomen(s, p, 'rozhD', q); vzpomen(s, q, 'rozhD', p); citac(p, 'r'); citac(q, 'r'); } else if (!gr) vzpomen(s, q, 'rozhZ', p); if (te === 'odpustT' && gr > 2) { p.pam = (p.pam || []).filter((e) => e.q !== q.id); q.pam = (q.pam || []).filter((e) => e.q !== p.id); }
}
// Dobrý rozhovor něco přinese: tajemství, změnu názoru, slib, nebo aspoň lepší náladu.
function plod(s, p, q, gr) {
  if (gr < 3 || S.rnd(s) > (gr > 3 ? .9 : .45)) return {}; const T = p.role === q.role ? [...tajP(s, q), ...svoje(s, q).filter((z) => !z.l)].filter((z) => z.p !== p.id && !z.vi.includes(p.id)) : [], u = S.rnd(s); if (!T.length && u < .3 && p.role === q.role) { const z = noveTaj(s, q); if (z) T.push(z); } if (T.length && u < .55) { const z = S.kus(s, T); povez(s, q, z, p); return { taj: z.k, o: z.jm }; }
  if (u < .8 && p.naz && q.naz) { const i = Math.floor(S.rnd(s) * NAZORY.length), a = Math.round((p.naz[i] + q.naz[i]) / 2); p.naz[i] = Math.round((p.naz[i] + a) / 2); q.naz[i] = Math.round((q.naz[i] + a) / 2); return { naz: NAZORY[i] }; } C.stav(s, q, 'nalada'); return { nal: 1 };
}
function rozhovorAI(s, p, q) {
  const te = S.kus(s, klice(TEMA).filter((k) => smim(TEMA, k, p) && smim(TEMA, k, q))), K = klice(TON).sort((a, b) => prum(p, TON[b].um) - prum(p, TON[a].um)).slice(0, 5); let v = 0; for (let i = 0; i < KOL; i++) v += S.rnd(s) < sanceT(s, p, q, te, S.kus(s, K)) ? 1 : -1; const gr = v / 2 + 2; dopadR(s, p, q, te, gr); if (gr > 1 && p.role === q.role) { const T = [...tajP(s, p), ...(gr > 2 ? svoje(s, p) : [])].filter((z) => z.p !== q.id && !z.vi.includes(q.id)); if (T.length && S.rnd(s) < .12 + (at(p, 'vyrecnost') - at(p, 'tajemnost')) / 260 + (gr > 3 ? .3 : 0)) povez(s, p, S.kus(s, T), q); }
  if (gr === 4 && S.rnd(s) < .15) novyRitual(s, p, q, S.kus(s, klice(RITUAL).filter((k) => smim(RITUAL, k, p)))); const me = p.id === s.ja || q.id === s.ja; S.zapis(s, 'rozhT', { x: p, y: q, te, gr }, me ? 2 : 1); p.rzD = S.den(s); return gr;
}

/* ---------- výzvy a usmiřování ---------- */
export const VYZ_DEN = 2; export const sanceV = (p, k) => mez(.5 + VYZVA[k].um.reduce((a, u, i) => a + (at(p, u) - 50) * VYZVA[k].zn[i], 0) / VYZVA[k].um.length / 75, .08, .95);
export const vyzvy = (s, p, q) => vyberZ(klice(VYZVA).filter((k) => smim(VYZVA, k, p) && smim(VYZVA, k, q)), S.den(s) % 997 + p.id % 83, q.id % 9967, 6);
// Odvážit se je na každém. Kdo výzvu splní, vyroste v očích toho, kdo ji dal. Kdo ne, aspoň pobaví.
function zkusV(s, kdo, od, k) { const ok = S.rnd(s) < sanceV(kdo, k) ? 1 : 0; S.zmen(od, kdo, ok ? .12 : .02); S.zmen(kdo, od, ok ? .06 : -.04); C.pocit(kdo, ok ? 'pycha' : 'trapas', .5); C.pocit(od, 'pobaveni', .4); vzpomen(s, kdo, ok ? 'vyzA' : 'vyzN', od); vzpomen(s, od, ok ? 'vyzA' : 'vyzN', kdo); if (ok) { citac(kdo, 'v'); C.stav(s, kdo, 'napumpov'); } else if (at(kdo, 'stud') > 60) C.stav(s, kdo, 'rozpacity'); S.zapis(s, ok ? 'vyzA' : 'vyzN', { x: kdo, y: od, vy: k }, kdo.id === s.ja || od.id === s.ja ? 4 : 1); return ok; }
const ochotaV = (s, q, p) => .35 + S.vztah(q, p) * .2 + (at(q, 'vzruseni') + at(q, 'hravost') + at(q, 'dravost') - 150) / 260;
export const nepratele = (s, p) => { const L = s.lide.filter((x) => x !== p && x.role === (p ? p.role : 'osadnik') && ziv(x) && !x.pryc), V = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const v = Math.min(S.vztah(L[i], L[j]), S.vztah(L[j], L[i])); if (v < -.15) V.push([L[i], L[j], v]); } return V.sort((a, b) => a[2] - b[2] || a[0].id - b[0].id).slice(0, 8); };
export const sanceM = (s, p, a, b, k) => mez(.42 + prum(p, SMIR[k].um) / 110 + (S.vztah(a, p) + S.vztah(b, p)) * .18 + (Math.min(S.vztah(a, b), S.vztah(b, a)) + .3) * .3 + (prum(a, ['pruznost', 'svedomi']) + prum(b, ['pruznost', 'svedomi'])) / 400, .05, .92);
function usmir(s, p, a, b, k) { const ok = S.rnd(s) < sanceM(s, p, a, b, k) ? 1 : 0, me = [p, a, b].some((x) => x.id === s.ja); for (const [x, y] of [[a, b], [b, a]]) { if (ok) { S.zmen(x, y, Math.max(.35, .1 - S.vztah(x, y))); vzpomen(s, x, 'smirV', y); C.pocit(x, 'uleva', .5); S.zmen(x, p, .12); } else { S.zmen(x, y, -.06); S.zmen(x, p, -.05); C.pocit(x, 'vzdor', .4); } } if (ok) { citac(p, 'm'); C.pouto(p, 'mirotvor', a); } S.zapis(s, ok ? 'smirA' : 'smirN', { x: p, y: a, z: b, sm: k }, me ? 4 : 2); return ok; }

/* ---------- prosby, seznamování, řeči a postoje ---------- */
// Poprosit jde o cokoliv, co ten člověk sám dokáže a smí. Jestli to udělá, je jeho věc.
const NEPOSLU = (q) => (q.role === 'dite' ? ['laska', 'nasili', 'lest'] : ['laska']);
export const muzePoslat = (s, q, k, w) => ma(C.CIN_D, k) && !C.CIN_D[k].laska && !NEPOSLU(q).includes(C.CIN_D[k].g) && C.jdeCin(s, q, k, C.CIN_D[k].s ? null : w);
export function sanceP(s, p, q, k, w) { const g = C.CIN_D[k].g, zle = ['nasili', 'lest'].includes(g); return mez(.42 + S.vztah(q, p) * .45 + (at(q, 'pruznost') + at(q, 'vernost') - at(q, 'tvrdohlavost') - at(q, 'nezavislost')) / 320 + (w && w !== p ? S.vztah(q, w) * (zle ? -.45 : .2) : 0) - (zle ? (at(q, 'svedomi') - 35) / 110 : 0), .04, .95); }
function posli(s, p, q, k, w) {
  const c = C.CIN_D[k], cil = c.s ? null : w, ok = S.rnd(s) < sanceP(s, p, q, k, cil) ? 1 : 0; if (!ok) { S.zmen(q, p, -.04); C.pocit(q, 'vzdor', .3); } else { q.spi = 0; q.cek = 0; q.kam = null; q.co = null; if (!C.jdiNa(s, q, k, cil, 14)) return 2; S.zmen(q, p, .02); vzpomen(s, q, 'poslV', p); if (cil && cil !== p && ['nasili', 'lest'].includes(c.g) && S.rnd(s) < .35 + at(cil, 'bystrost') / 300) { S.zmen(cil, p, -.15); C.pocit(cil, 'podezreni', .4); } }
  S.zapis(s, ok ? 'prosA' : 'prosN', { x: p, y: q, pc: k, ...(cil ? { z: cil } : {}) }, [p, q, cil].some((x) => x?.id === s.ja) ? 3 : 1); return ok;
}
// Seznámit dva lidi: může z toho být přátelství, mezi dospělými občas i jiskra, nebo trapné ticho.
function seznam(s, p, a, b) {
  const ok = S.rnd(s) < mez(.5 + C.shoda(a, b) * .35 + prum(p, ['vyrecnost', 'pozornost']) / 160 + (S.vztah(a, p) + S.vztah(b, p)) * .12, .08, .92) ? 1 : 0, ji = ok && Z.muze(s, a, b) && S.rnd(s) < .22 ? 1 : 0; for (const [x, y] of [[a, b], [b, a]]) { S.zmen(x, y, ok ? .16 + ji * .16 : -.05); C.pocit(x, ji ? 'nadseni' : ok ? 'zvedavost' : 'trapas', .4); S.zmen(x, p, ok ? .06 : -.02); if (ok) vzpomen(s, x, 'seznV', y); }
  S.zapis(s, ji ? 'seznJ' : ok ? 'seznA' : 'seznN', { x: p, y: a, z: b }, [p, a, b].some((x) => x.id === s.ja) ? 4 : 1); return ok + ji;
}
export const posluchaci = (s, p) => s.lide.filter((q) => q !== p && ziv(q) && !q.pryc && !q.spi && S.vz2(q, p) < 14);
export const sanceJ = (s, p, k) => mez(.5 + prum(p, PROJEV[k].um) / 95 + S.povest(s, p) * .25, .06, .94);
export const smiProjev = (p, k) => ma(PROJEV, k) && !(k === 'slavaP' && p.role === 'dite');
function projev(s, p, k) { const L = posluchaci(s, p), c = PROJEV[k]; if (L.length < 2) return null; const ok = S.rnd(s) < sanceJ(s, p, k) ? 1 : 0; for (const q of L) { S.zmen(q, p, (ok ? c.plus : -c.minus) / 100 * (.6 + S.rnd(s) * .8)); C.pocit(q, ok ? c.ok : c.ne, .4); if (ok && S.rnd(s) < .3) vzpomen(s, q, 'ohlasP', p); } C.pocit(p, ok ? 'pycha' : 'trapas', .5); if (ok) p.moc = mez((p.moc || 0) + .01, 0, 1); S.zapis(s, ok ? 'projA' : 'projN', { x: p, pj: k, n: L.length }, p.id === s.ja ? 4 : 2); return { ok, n: L.length }; }
export const POSTOJU = 24; export const postoj = (p, q) => p.pst?.[q.id];
function postojeDen(s) {
  const p = S.ja(s); if (!p?.pst || p.pryc) return; for (const i of Object.keys(p.pst)) { const q = S.cl(s, +i), k = p.pst[i]; if (!ziv(q)) { delete p.pst[i]; continue; } if (q.pryc) continue; if (k === 'bliz') { S.zmen(p, q, .02); S.zmen(q, p, at(q, 'samota') > 70 ? -.02 : .025); } else if (k === 'odstup_') { for (const [a, b] of [[p, q], [q, p]]) if (a.vz[b.id]) a.vz[b.id] *= .94; }
    else if (k === 'oko_') { const u = S.rnd(s); if (u < .1 + at(p, 'pozornost') / 900 && q.role === p.role) { const T = s.taj.filter((z) => z.p === q.id && !z.l && !z.vi.includes(p.id)), z = T[0] || noveTaj(s, q); if (z) { z.vi.push(p.id); S.zapis(s, 'tajO', { x: q, tk: z.k, y: p }, 4); } } else if (u > .97 - at(q, 'smysly') / 1500) { S.zmen(q, p, -.08); C.pocit(q, 'podezreni', .4); S.zapis(s, 'okoN', { x: q, y: p }, 3); } }
    else if (k === 'stitP') { const x = S.kus(s, s.lide.filter((r) => r !== p && r !== q && ziv(r) && r.role === q.role && S.vztah(r, q) < .1)); if (x) S.zmen(x, q, .03 + Math.max(0, S.vztah(x, p)) * .04); S.zmen(q, p, .012); } }
}

/* ---------- nálada celého místa ---------- */
const NAL_C = { vesele: ['radost'], hrave: ['pobaveni', 'nadseni'], klidne: ['klid', 'uleva'], napjate: ['vztek', 'odpor'], smutneN: ['smutek', 'stesk'], ustrasene: ['strach', 'nervozita'], nadsene: ['uzas', 'nadeje_'], unavene: ['unava', 'nuda'], podezrele: ['podezreni', 'zavist'], laskave: ['dojeti', 'vdecnost'], zmatene: ['zmatek', 'trapas'], osamele: ['osameni', 'stud'], vzdorne: ['vzdor', 'pycha'], zvedave: ['zvedavost', 'soustred'] };
export function nalada(s) { const L = s.lide.filter((p) => ziv(p) && !p.pryc); let n = 'klidne', v = L.length * .04; for (const k in NAL_C) { let a = 0; for (const p of L) for (const c of NAL_C[k]) a += p.cit?.[c] || 0; if (a > v) { v = a; n = k; } } return n; }
function naladaDen(s) { const n = nalada(s); if (n !== s.nal) { s.nal = n; S.zapis(s, 'naladaN', { na: n }, 1); } if (s.nast.spolu < 1) return; const L = s.lide.filter((p) => ziv(p) && !p.pryc); for (let i = 0; i < L.length / 12; i++) { const p = S.kus(s, L); if (at(p, 'citlivost') > 50) C.pocit(p, NAL_C[n][0], .25); } }

/* ---------- co se děje samo ---------- */
const CETNOST = [0, .22, .5, .95], CET_S = [0, .006, .016, .06], CET_J = [0, .12, .26, .7];
export function krok(s) {
  if (s.t % 8) return; for (const z of s.ses.slice()) if (s.t >= z.dal) momentSes(s, z); const n = s.nast.spolu; if (!n || S.temno(s) && s.nast.tma !== 1 || s.lide.length < 2) return; if (S.rnd(s) > CETNOST[n] * mez(s.lide.length / 26, .12, 1)) return;
  const V = s.lide.filter((p) => ziv(p) && !p.spi && !p.pryc && !hrajeSam(s, p)); if (V.length < 2) return; const p = S.kus(s, V), q = S.kus(s, V.filter((x) => x !== p && x.role === p.role && S.vz2(x, p) < 9)); if (q && p.rzD !== S.den(s)) rozhovorAI(s, p, q);
  if (s.t % 24 === 0 && S.rnd(s) < CET_S[n] * 6 && s.ses.length < 2 && S.hod(s) > .5 && S.hod(s) < .78) { const h = V.filter((x) => volny(s, x) && !x.co && (x.role === 'dite' || x.jidlo > 9) && !(s.sesP === x.id)), o = h.length > 3 && S.kus(s, h); if (o && at(o, 'samota') < 72) { s.sesP = o.id; svolej(s, o); } }
  if (q && S.rnd(s) < .1) { if (S.vztah(p, q) > .1) { const K = klice(SLIB).filter((k) => smiSlib(s, p, q, k)); if (K.length) dejSlib(s, p, q, S.kus(s, K)); } else if (S.vztah(p, q) < -.25 && at(p, 'svedomi') < 55) { const z = S.kus(s, V.filter((x) => x !== p && x !== q && x.role === p.role)); if (z) { const f = noveTaj(s, q, null, p); if (f) { povez(s, p, f, z); S.zapis(s, 'famaN', { x: q }, 1); } } } }
  if (q && s.t % 16 === 0 && S.rnd(s) < .12 && S.rnd(s) < ochotaV(s, q, p)) { const k = S.kus(s, vyzvy(s, p, q)); if (k) zkusV(s, q, p, k); }
  if (s.t % 40 === 0 && S.rnd(s) < .1 * n && at(p, 'soucit') + at(p, 'vudcovstvi') > 105) { const N = nepratele(s, p).filter(([a, b]) => S.vztah(p, a) + S.vztah(p, b) > -.2 && a.id !== s.ja && b.id !== s.ja), v = S.kus(s, N); if (v) usmir(s, p, v[0], v[1], klice(SMIR).sort((a, b) => prum(p, SMIR[b].um) - prum(p, SMIR[a].um))[0]); }
  if (q && s.t % 32 === 0 && S.rnd(s) < .16 * n) { const w = S.kus(s, V.filter((x) => x !== p && x !== q && x.role === q.role && S.vz2(x, q) < 20)), K = w ? Object.keys(C.CIN_D).filter((x) => !C.CIN_D[x].s && C.CIN_D[x].g !== 'nasili') : []; let k = 0; for (let i = 0; i < 8 && w && !(k && muzePoslat(s, q, k, w)); i++) k = S.kus(s, K); if (w && volny(s, q) && !q.co && (q.role === 'dite' || q.jidlo >= 6) && muzePoslat(s, q, k, w)) posli(s, p, q, k, w); }
  if (q && s.t % 24 === 0 && S.rnd(s) < .05 * n && at(p, 'vyrecnost') > 45) { const w = S.kus(s, V.filter((x) => x !== p && x !== q && x.role === p.role && Math.abs(S.vztah(q, x)) < .15)); if (w) seznam(s, p, q, w); }
  if (s.t % 40 === 0 && S.rnd(s) < .05 * n && at(p, 'pozornost') + at(p, 'vudcovstvi') > 110 && p.role === 'osadnik') projev(s, p, klice(PROJEV).sort((a, b) => prum(p, PROJEV[b].um) - prum(p, PROJEV[a].um))[Math.floor(S.rnd(s) * 4)]);
  for (const z of s.sli.slice()) if (SLIB[z.k].typ === 'cas') { const a = S.cl(s, z.a), b = S.cl(s, z.b); if (a && b && S.den(s) >= z.do && S.vz2(a, b) < 5) splneno(s, z); }
}
// Karty, se kterými přijdou ostatní za hráčem: chtějí slib, svěřit se, zavést zvyk, popovídat si.
function zaMnou(s, me) {
  if (s.karty.some((c) => c.typ === 'mezi') || me.pryc) return; const L = s.lide.filter((q) => q !== me && q.role === me.role && ziv(q) && !q.pryc && S.vz2(q, me) < 45 && postoj(me, q) !== 'odstup_'); if (!L.length) return; const D = S.den(s), u = S.rnd(s), dej = (m, q, o = {}) => s.karty.push({ typ: 'mezi', m, q: q.id, den: D, ...o }), dob = L.filter((q) => S.vztah(q, me) > .15);
  if (S.rnd(s) < .22) { const q = S.kus(s, L), k = S.kus(s, vyzvy(s, me, q)); if (k) return dej('vyzvaZ', q, { k }); }
  if (S.rnd(s) < .16) { const N = nepratele(s, me).filter(([a, b]) => Math.max(S.vztah(a, me), S.vztah(b, me)) > .1), v = S.kus(s, N); if (v) { const [a, b] = S.vztah(v[0], me) > S.vztah(v[1], me) ? v : [v[1], v[0]]; return dej('smirZ', a, { o: b.id }); } }
  if (u < .28 && dob.length) { const q = S.kus(s, dob), K = klice(SLIB).filter((k) => smiSlib(s, me, q, k)); if (K.length) return dej('slibZ', q, { k: S.kus(s, K) }); }
  if (u < .52 && dob.length) { const q = S.kus(s, dob), T = [...tajP(s, q), ...svoje(s, q).filter((z) => !z.l)].filter((z) => z.p !== me.id && !z.vi.includes(me.id)), z = S.kus(s, T) || noveTaj(s, q); if (z) return dej('sverit', q, { z: z.id }); }
  if (u < .7 && dob.length) { const q = S.kus(s, dob.filter((x) => !ritual(s, x, me))); if (q && ritualyP(s, me).length < 3) return dej('ritN', q, { k: S.kus(s, klice(RITUAL).filter((k) => smim(RITUAL, k, me))) }); } const q = S.kus(s, L.filter((x) => !mluvili(s, x))); if (q) dej('rozhN', q, { k: temata(s, me, q)[0] });
}
export function novyDen(s, D) {
  slibyDen(s, D); ritualyDen(s, D); naladaDen(s); postojeDen(s); const n = s.nast.spolu, ids = new Set(s.lide.filter(ziv).map((p) => p.id));
  s.taj = s.taj.filter((z) => { if (!ids.has(z.p)) return false; z.vi = z.vi.filter((i) => ids.has(i)); return !(z.l && !z.vi.length) && !(D - z.od > 60 && S.rnd(s) < .1); }); for (const p of s.lide) if (p.vzp) p.vzp = p.vzp.filter((e) => ids.has(e.q)); if (!n) return;
  for (let i = 0; i < 1 + s.lide.length / 20; i++) if (S.rnd(s) < .3 * n) { const p = S.kus(s, s.lide.filter(ziv)); if (p && s.taj.length < Math.min(TAJEMSTVI - 6, 6 + s.lide.length * .6)) noveTaj(s, p); } const me = S.ja(s); if (me && !s.autoHlas && ziv(me) && S.rnd(s) < CET_J[n]) zaMnou(s, me);
}
// Každý čin může splnit nebo porušit slib a trefit se do toho, co druhého těší nebo bolí.
export function poCinu(s, p, k, q, ok) {
  const g = C.CIN_D[k].g; for (const z of s.sli.filter((x) => x.a === p.id)) { const c = SLIB[z.k]; if (c.typ === 'cin' && c.a === k && q?.id === z.b) splneno(s, z); else if (c.typ === 'sk' && c.a === g) { if (++z.n >= c.n) splneno(s, z); } else if (c.typ === 'ne' && c.a === g) poruseno(s, z); }
  if (!q || !ziv(q)) return null; const t = styl(q); if (t.potesi === g && ok) { S.zmen(q, p, .05); if (S.rnd(s) < .25) vzpomen(s, q, 'potesV', p); return 'potesi'; } if (t.rani === g && !(g === 'rec' && ok) && !(g === 'hra' && ok)) { S.zmen(q, p, -.07); if (S.rnd(s) < .25) vzpomen(s, q, 'raniV', p); return 'rani'; } return null;
}

/* ---------- co může hráč ---------- */
export function hrac(s, a, p) {
  if (!ziv(p) || p.pryc) return { ok: false }; const q = Number.isInteger(a.q) ? S.cl(s, a.q) : null, D = S.den(s), blizko = q && q !== p && ziv(q) && !q.pryc, stejne = blizko && q.role === p.role;
  switch (a.co) {
    case 'mluv': if (!blizko || !ma(TEMA, a.te) || !smim(TEMA, a.te, p) || !smim(TEMA, a.te, q)) return { ok: false }; if (mluvili(s, q)) return { ok: false, uz: 1 }; if (S.odmita(s, q, p)) return { ok: false, nechce: 1 }; q.rzD = D; s.rozh = { q: q.id, jm: jmZ(q), te: a.te, v: 0, h: [], den: D }; if (!q.kam) q.dir = p.x >= q.x ? 1 : -1; q.cek = Math.max(q.cek || 0, 20); return { ok: true };
    case 'ton': { const r = s.rozh, w = r && S.cl(s, r.q); if (!r || r.kon || !ziv(w) || w.pryc) { s.rozh = null; return { ok: false, pryc: 1 }; } if (!ma(TON, a.to) || !tony(s).includes(a.to)) return { ok: false }; const ok = S.rnd(s) < sanceT(s, p, w, r.te, a.to, r.h.map((h) => h[0])) ? 1 : 0; r.v += ok ? 1 : -1; r.h.push([a.to, ok, S.rnd(s) < .5 ? 0 : 1]); w.cek = Math.max(w.cek || 0, 14); if (r.h.length >= KOL) return uzavri(s, p, w); return { ok: true, vy: ok }; }
    case 'dost': { const r = s.rozh, w = r && S.cl(s, r.q); if (!r || r.kon || !ziv(w)) { s.rozh = null; return { ok: false, pryc: 1 }; } return r.h.length ? uzavri(s, p, w) : ((s.rozh = null), { ok: true, nic: 1 }); }
    case 'slib': { if (!blizko || !ma(SLIB, a.k)) return { ok: false }; const z = dejSlib(s, p, q, a.k); return { ok: !!z, id: z?.id }; }
    case 'splnit': { const z = najdiSlib(s, a.z); return { ok: !!z && z.a === p.id && SLIB[z.k].typ === 'dej' && zaplat(s, z) }; }
    case 'vycouvat': { const z = najdiSlib(s, a.z); if (!z || z.a !== p.id) return { ok: false }; const b = S.cl(s, z.b); pryc(s, z); if (b) S.zmen(b, p, -.09); return { ok: true }; }
    case 'povez': { const z = najdiTaj(s, a.z); if (!stejne || !z || !(z.vi.includes(p.id) || z.p === p.id)) return { ok: false }; if (z.p === q.id) { if (z.pv && !z.l) return { ok: false, uz: 1 }; const z0 = z.pv; if (z.l && z.l !== p.id || !z.l) { z.pv = 1; const ok = S.rnd(s) < .35 + at(p, 'uprimnost') / 250 + S.vztah(q, p) * .3; S.zmen(q, p, ok ? .1 : -.06); C.pocit(q, ok ? 'uleva' : 'stud', .4); if (ok) vzpomen(s, q, 'priznV', p); if (z.l && !z0) { const v = S.cl(s, z.l); if (v && v !== p) S.zmen(q, v, -.2); } return { ok: true, sam: 1, vy: ok ? 1 : 0 }; } povez(s, p, z, q); return { ok: true, sam: 1, vy: 0 }; } const moje = z.p === p.id, r = povez(s, p, z, q); if (!r || r.uz) return { ok: false, uz: r?.uz }; if (moje) { const ok = S.vztah(q, p) > 0; S.zmen(q, p, .08); C.pocit(p, 'uleva', .5); if (ok) vzpomen(s, q, 'priznV', p); return { ok: true, vy: 1, moje: 1 }; } return { ok: true, vy: 1, ven: !s.taj.includes(z) }; }
    case 'mlcim': { const z = najdiTaj(s, a.z), w = z && S.cl(s, z.p); if (!z || z.l || !z.vi.includes(p.id) || !ziv(w)) return { ok: false }; const x = dejSlib(s, p, w, 'mlcet_s', z.id); if (x) S.zmen(w, p, .1); return { ok: !!x, uz: x ? 0 : 1 }; }
    case 'vyuzij': { const z = najdiTaj(s, a.z), w = z && S.cl(s, z.p); if (!z || z.l || !z.vi.includes(p.id) || !ziv(w) || w.role !== 'osadnik' || p.role !== 'osadnik' || TAJ[z.k].n > -4) return { ok: false }; if (z.vyd) return { ok: false, uz: 1 }; z.vyd = 1; const ok = S.rnd(s) < .4 + at(w, 'bazlivost') / 260 - TAJ[z.k].n / 90; vzpomen(s, w, 'vydirV', p); S.zmen(w, p, -.3); C.pocit(w, ok ? 'strach' : 'vztek', .6); const n = ok ? Math.min(4, w.jidlo) : 0; w.jidlo -= n; p.jidlo += n; if (ok) p.moc = mez((p.moc || 0) + .03, 0, 1); else for (const x of S.osad(s)) if (x !== p && x !== w && S.vz2(x, p) < 12) S.zmen(x, p, -.08); return { ok: true, vy: ok ? 1 : 0, n }; }
    case 'fama': { const w = Number.isInteger(a.o) ? S.cl(s, a.o) : null; if (!stejne || !ziv(w) || w === p || w === q || w.role !== p.role) return { ok: false }; if (p.faD === D) return { ok: false, uz: 1 }; const z = noveTaj(s, w, ma(TAJ, a.k) ? a.k : null, p); if (!z) return { ok: false }; p.faD = D; const ver = S.rnd(s) < .35 + (at(p, 'vyrecnost') - at(q, 'bystrost')) / 200 + S.vztah(q, p) * .25 - S.vztah(q, w) * .3; if (ver) povez(s, p, z, q); else { s.taj = s.taj.filter((x) => x !== z); S.zmen(q, p, -.1); C.pocit(q, 'podezreni', .5); } return { ok: true, vy: ver ? 1 : 0, tk: z.k }; }
    case 'vyzva': { if (!blizko || !ma(VYZVA, a.k) || !vyzvy(s, p, q).includes(a.k)) return { ok: false }; if (q.vyD !== undefined && D < q.vyD + VYZ_DEN) return { ok: false, uz: 1 }; if (S.odmita(s, q, p)) return { ok: false, nechce: 1 }; q.vyD = D; if (S.rnd(s) > ochotaV(s, q, p) + .25) { C.pocit(q, 'nuda', .3); return { ok: true, vy: 2 }; } return { ok: true, vy: zkusV(s, q, p, a.k) }; }
    case 'smir': { const w = Number.isInteger(a.o) ? S.cl(s, a.o) : null; if (!stejne || !ziv(w) || w.pryc || w === p || w === q || w.role !== p.role || !ma(SMIR, a.k)) return { ok: false }; if (p.smD === D) return { ok: false, uz: 1 }; if (Math.min(S.vztah(q, w), S.vztah(w, q)) >= -.02) return { ok: false, netreba: 1 }; p.smD = D; return { ok: true, vy: usmir(s, p, q, w, a.k) }; }
    case 'posli': { const w = Number.isInteger(a.o) ? S.cl(s, a.o) : null; if (!blizko || !ma(C.CIN_D, a.k)) return { ok: false }; if (!C.CIN_D[a.k].s && (!ziv(w) || w === q || w.pryc)) return { ok: false }; if (q.psD === D) return { ok: false, uz: 1 }; if (S.odmita(s, q, p)) return { ok: false, nechce: 1 }; if (!muzePoslat(s, q, a.k, w)) return { ok: false }; q.psD = D; const vy = posli(s, p, q, a.k, w); return vy === 2 ? { ok: false } : { ok: true, vy }; }
    case 'seznam': { const w = Number.isInteger(a.o) ? S.cl(s, a.o) : null; if (!blizko || !ziv(w) || w === q || w === p || w.pryc || w.role !== q.role) return { ok: false }; if (p.szD === D) return { ok: false, uz: 1 }; p.szD = D; return { ok: true, vy: seznam(s, p, q, w) }; }
    case 'projev': { if (!smiProjev(p, a.k)) return { ok: false }; if (p.pjD === D) return { ok: false, uz: 1 }; const r = projev(s, p, a.k); if (!r) return { ok: false, malo: 1 }; p.pjD = D; return { ok: true, vy: r.ok, n: r.n }; }
    case 'postoj': { if (!q || q === p || !ziv(q)) return { ok: false }; p.pst ||= {}; if (!a.k) { delete p.pst[q.id]; return { ok: true }; } if (!ma(POSTOJ, a.k) || p.pst[q.id] === undefined && Object.keys(p.pst).length >= POSTOJU) return { ok: false }; p.pst[q.id] = a.k; return { ok: true }; }
    case 'svolej': { const z = svolej(s, p, a.k); if (z) { s.auto || (p.cek = TAKT * (MOMENTU + 2)); } return { ok: !!z, z: z?.id, n: z ? z.kdo.length - 1 : 0 }; }
    case 'pridat': return { ok: pridej(s, p, najdiSes(s, a.z)) };
    case 'odejdi': { const z = najdiSes(s, a.z); if (!z || !z.kdo.includes(p.id)) return { ok: false }; p.cek = 0; if (z.p === p.id) { konecSes(s, z, 'nic'); return { ok: true, kon: 1 }; } z.kdo = z.kdo.filter((i) => i !== p.id); S.zmen(S.cl(s, z.p), p, -.03); return { ok: true }; }
    case 'bav': case 'klid': case 'ryp': case 'chval': { const z = najdiSes(s, a.z); if (!z || !z.kdo.includes(p.id) || S.vz2(p, z) > 7) return { ok: false, dal: z ? 1 : 0 }; if (z.ja) return { ok: false, uz: 1 }; z.ja = 1; const L = tamJsou(s, z).filter((x) => x !== p), c = { bav: ['humor', 'vyrecnost'], klid: ['klidnost', 'soucit'], ryp: ['dravost', 'tajemnost'], chval: ['velkorysost', 'uprimnost'] }[a.co], ok = S.rnd(s) < .5 + prum(p, c) / 110; if (a.co === 'ryp') { if (ok && L.length > 1) { const x = S.kus(s, L), y = S.kus(s, L.filter((o) => o !== x)); S.zmen(x, y, -.15); S.zmen(y, x, -.15); C.pocit(x, 'vztek', .4); z.v = mez(z.v - 2, -9, 9); } else for (const x of L) S.zmen(x, p, -.07); } else { z.v = mez(z.v + (ok ? 1 : -1), -9, 9); for (const x of L) { S.zmen(x, p, ok ? .04 : -.02); if (ok) C.pocit(x, a.co === 'klid' ? 'klid' : 'pobaveni', .3); } if (a.co === 'chval' && ok) { const h = S.cl(s, z.p); if (h && h !== p) S.zmen(h, p, .08); } } return { ok: true, vy: ok ? 1 : 0 }; }
    case 'ritual': { if (!stejne || !ma(RITUAL, a.k)) return { ok: false }; if (ritual(s, p, q)) return { ok: false, uz: 1 }; if (S.vztah(q, p) + (50 - at(q, 'samota')) / 300 < .1 + S.rnd(s) * .2) return { ok: false, nechce: 1 }; return { ok: !!novyRitual(s, p, q, a.k) }; }
    case 'konecR': { const z = s.rit.find((x) => x.id === a.z); if (!z || z.a !== p.id && z.b !== p.id) return { ok: false }; zrusRitual(s, z, p); return { ok: true }; }
  } return { ok: false };
}
function uzavri(s, p, q) { const r = s.rozh, gr = mez(Math.round(r.v / 2) + 2, 0, 4); dopadR(s, p, q, r.te, gr); r.kon = { gr, ...plod(s, p, q, gr) }; S.zapis(s, 'rozhT', { x: p, y: q, te: r.te, gr }, 3); return { ok: true, kon: 1 }; }
// Odpovědi na karty: a = ano, b = slušně ne, c = tvrdě ne.
export function karta(s, k, v) {
  const p = S.ja(s), q = S.cl(s, k.q); if (!ziv(p) || !ziv(q) || p.pryc || q.pryc || !['a', 'b', 'c'].includes(v)) return { pryc: 1 }; const r = { ok: true, m: k.m, v, y: jmZ(q) };
  switch (k.m) {
    case 'slibZ': if (v === 'a') { if (!dejSlib(s, p, q, k.k)) return { pryc: 1 }; } else { S.zmen(q, p, v === 'b' ? -.04 : -.12); C.pocit(q, v === 'b' ? 'smutek' : 'vztek', .3); } return r;
    case 'pozvani': { const z = najdiSes(s, k.z); if (!z) return { pryc: 1 }; if (v === 'a') { if (!pridej(s, p, z)) return { pryc: 1 }; s.sli.filter((x) => x.a === p.id && x.b === q.id && SLIB[x.k].typ === 'cas').forEach((x) => splneno(s, x)); r.z = z.id; } else { S.zmen(q, p, v === 'b' ? -.02 : -.1); if (v === 'c') vzpomen(s, q, 'odmitV', p); } return r; }
    case 'sverit': { const z = najdiTaj(s, k.z); if (!z || z.vi.includes(p.id)) return { pryc: 1 }; if (v === 'c') { S.zmen(q, p, -.08); return r; } povez(s, q, z, p); r.tk = z.k; r.o = z.jm; r.id = z.id; if (z.p === q.id) { S.zmen(q, p, .08); if (v === 'a' && s.taj.includes(z)) dejSlib(s, p, q, 'mlcet_s', z.id); } return r; }
    case 'ritN': if (v === 'a') { if (!novyRitual(s, q, p, k.k)) return { pryc: 1 }; } else S.zmen(q, p, v === 'b' ? -.03 : -.1); return r;
    case 'rozhN': if (v !== 'a') { S.zmen(q, p, v === 'b' ? -.02 : -.09); return r; } if (mluvili(s, q)) return { pryc: 1 }; q.rzD = S.den(s); s.rozh = { q: q.id, jm: jmZ(q), te: ma(TEMA, k.k) && smim(TEMA, k.k, p) ? k.k : temata(s, p, q)[0], v: 1, h: [], den: S.den(s) }; q.cek = Math.max(q.cek || 0, 20); return r;
    case 'vyzvaZ': if (!ma(VYZVA, k.k)) return { pryc: 1 }; if (v === 'a') { r.vy = zkusV(s, p, q, k.k); r.k = k.k; } else { S.zmen(q, p, v === 'b' ? -.02 : -.08); C.pocit(q, v === 'b' ? 'nuda' : 'vztek', .3); } return r;
    case 'smirZ': { const w = S.cl(s, k.o); if (!ziv(w) || w.pryc || w === q || w === p) return { pryc: 1 }; if (v === 'a') { r.o = jmZ(w); r.sm = klice(SMIR).reduce((a, b) => (sanceM(s, p, q, w, b) > sanceM(s, p, q, w, a) ? b : a)); r.vy = usmir(s, p, q, w, r.sm); } else { S.zmen(q, p, v === 'b' ? -.03 : -.1); if (v === 'c') S.zmen(w, p, .05); } return r; }
    case 'krik': { const u = S.rnd(s); if (v === 'a') { S.zmen(q, p, .12 + at(p, 'uprimnost') / 900); vzpomen(s, q, 'priznV', p); r.vy = 1; } else if (v === 'b') { r.vy = u < .3 + at(p, 'tajemnost') / 250 - at(q, 'bystrost') / 400 ? 1 : 0; S.zmen(q, p, r.vy ? .15 : -.18); } else { S.zmen(q, p, -.12); p.moc = mez((p.moc || 0) + .01, 0, 1); r.vy = 0; C.pocit(q, 'vztek', .5); } return r; }
  } return { pryc: 1 };
}
/* ---------- zásahy ---------- */
export function zasah(s, typ) {
  const L = s.lide.filter((p) => ziv(p) && !p.pryc); if (typ === 'seslostiV') { let n = 0; for (const p of L.sort((a, b) => at(a, 'samota') - at(b, 'samota'))) if (!hrajeSam(s, p) && s.ses.length < SESLOSTI && !sesP(s, p) && svolej(s, p)) n++; return n > 0; } if (typ === 'tajVen') { if (!s.taj.length) return false; for (const z of s.taj.slice()) { const p = S.cl(s, z.p); if (p) verejne(s, z, p); } s.taj = []; return true; }
  if (typ === 'slibyV') { let n = 0; for (const p of L) { if (hrajeSam(s, p)) continue; const q = S.kus(s, L.filter((x) => x !== p && x.role === p.role)), K = q ? klice(SLIB).filter((k) => smiSlib(s, p, q, k)) : []; if (K.length && dejSlib(s, p, q, S.kus(s, K))) n++; } return n > 0; } if (typ === 'zvestiV') { let n = 0; for (const p of L) { const q = S.kus(s, L.filter((x) => x !== p && x.role === p.role && x.id !== s.ja)); if (q && noveTaj(s, p, null, q)) n++; } return n > 0; }
  const dvoj = (f) => { let n = 0; for (const p of L) { if (hrajeSam(s, p)) continue; const q = S.kus(s, L.filter((x) => x !== p && x.role === p.role && !hrajeSam(s, x))); if (q && f(p, q)) n++; } return n > 0; };
  if (typ === 'vyzvyV') return dvoj((p, q) => { const k = S.kus(s, vyzvy(s, p, q)); if (k) zkusV(s, p, q, k); return !!k; }); if (typ === 'ritualyV') return dvoj((p, q) => novyRitual(s, p, q, S.kus(s, klice(RITUAL).filter((k) => smim(RITUAL, k, p))))); if (typ === 'rozhovoryV') return dvoj((p, q) => { rozhovorAI(s, p, q); return true; });
  if (typ === 'smirV') { let n = 0; for (const p of L) for (const i of Object.keys(p.vz)) if (p.vz[i] < 0) { p.vz[i] = .05; n++; } return n > 0; } return undefined;
}
/* ---------- uložené hry ---------- */
export function dopln(s) { for (const k of ['taj', 'sli', 'ses', 'sesH', 'rit']) s[k] ||= []; }
const jmeno = (j) => Array.isArray(j) && typeof j[0] === 'string' && j.length === 3;
export function oprav(s) {
  const L = new Map(s.lide.map((p) => [p.id, p])), Z_ = cele, /* koho mezitím ztratili, toho uklidí nový den, stejně jako bez načtení */ pole = (a) => (Array.isArray(a) ? a : []), ids = new Set(), jed = (z) => obj(z) && cele(z.id) && !ids.has(z.id) && ids.add(z.id);
  s.taj = pole(s.taj).filter((z) => jed(z) && ma(TAJ, z.k) && Z_(z.p) && (!L.has(z.p) || smim(TAJ, z.k, L.get(z.p))) && jmeno(z.jm) && Array.isArray(z.vi) && cele(z.od) && (z.l === undefined || cele(z.l))).slice(0, TAJEMSTVI); for (const z of s.taj) z.vi = z.vi.filter((i, j) => Z_(i) && i !== z.p && z.vi.indexOf(i) === j);
  s.sli = pole(s.sli).filter((z) => jed(z) && ma(SLIB, z.k) && Z_(z.a) && Z_(z.b) && z.a !== z.b && jmeno(z.ja) && jmeno(z.jb) && cele(z.od) && cele(z.do) && cele(z.n) && (z.k === 'mlcet_s') === (z.tj !== undefined) && (z.tj === undefined || s.taj.some((t) => t.id === z.tj))).slice(0, SLIBU); s.rit = pole(s.rit).filter((z) => jed(z) && ma(RITUAL, z.k) && Z_(z.a) && Z_(z.b) && z.a !== z.b && jmeno(z.ja) && jmeno(z.jb) && [z.od, z.dal, z.n, z.m].every(cele) && z.per > 0 && cele(z.per)).slice(0, RITUALU);
  const hist = (H) => Array.isArray(H) && H.length <= MOMENTU && H.every((h) => Array.isArray(h) && ma(MOMENT, h[0]) && jmeno(h[1]) && jmeno(h[2])), byl = new Set(); s.ses = pole(s.ses).filter((z) => { if (!(jed(z) && ma(SES, z.k) && Z_(z.p) && jmeno(z.jm) && Array.isArray(z.kdo) && [z.x, z.y, z.dal, z.v].every(Number.isFinite) && cele(z.od) && hist(z.h))) return false; z.kdo = z.kdo.filter((i) => Z_(i) && (!L.has(i) || !L.has(z.p) || L.get(i).role === L.get(z.p).role) && !byl.has(i) && byl.add(i)); return z.kdo.includes(z.p); }).slice(0, SESLOSTI);
  s.sesH = pole(s.sesH).filter((z) => obj(z) && ma(SES, z.k) && jmeno(z.jm) && cele(z.d) && cele(z.n) && ['A', 'N', 'nic'].includes(z.jak) && hist(z.h)).slice(-24); const r = s.rozh; if (r !== undefined && r !== null && !(obj(r) && ma(TEMA, r.te) && jmeno(r.jm) && L.has(r.q) && Number.isFinite(r.v) && Array.isArray(r.h) && r.h.length <= KOL && r.h.every((h) => Array.isArray(h) && ma(TON, h[0]) && [0, 1].includes(h[1]) && [0, 1].includes(h[2])) && (!r.kon || obj(r.kon) && r.kon.gr >= 0 && r.kon.gr <= 4 && Number.isInteger(r.kon.gr) && (!r.kon.taj || ma(TAJ, r.kon.taj) && jmeno(r.kon.o)) && (!r.kon.naz || NAZORY.includes(r.kon.naz))))) s.rozh = null;
  for (const p of s.lide) { if (p.vzp !== undefined) p.vzp = pole(p.vzp).filter((e) => obj(e) && ma(VZP, e.k) && Z_(e.q) && e.q !== p.id && jmeno(e.jm) && cele(e.d) && cele(e.n)).slice(-VZPOMINEK); if (p.mz !== undefined) p.mz = obj(p.mz) ? Object.fromEntries(Object.entries(p.mz).filter(([k, n]) => ['s', 'h', 'r', 'v', 'm'].includes(k) && cele(n))) : {}; for (const k of ['rzD', 'faD', 'vyD', 'smD', 'psD', 'szD', 'pjD']) if (p[k] !== undefined && !cele(p[k])) delete p[k]; }
  for (const p of s.lide) if (p.pst !== undefined) p.pst = obj(p.pst) ? Object.fromEntries(Object.entries(p.pst).filter(([i, k]) => ma(POSTOJ, k) && Z_(+i) && +i !== p.id).slice(0, POSTOJU)) : {};
  const T = { slibZ: (c) => ma(SLIB, c.k), pozvani: (c) => s.ses.some((z) => z.id === c.z), sverit: (c) => s.taj.some((z) => z.id === c.z), ritN: (c) => ma(RITUAL, c.k), rozhN: (c) => ma(TEMA, c.k), krik: (c) => ma(TAJ, c.tj), vyzvaZ: (c) => ma(VYZVA, c.k), smirZ: (c) => L.has(c.o) && c.o !== c.q }; if (s.nal !== undefined && !ma(NALADA, s.nal)) delete s.nal; s.karty = s.karty.filter((c) => c.typ !== 'mezi' || ma(T, c.m) && L.has(c.q) && T[c.m](c));
}
