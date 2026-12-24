// Unruled – povahy v pohybu: kdo jaký je, co ho napadne, co se z toho stane a co mu z toho zůstane.
// Čin není příkaz: každý si z náhodné hrsti možností vybere tu, která mu sedí. Data jsou v povahy.js.
import { ix, sum, volno } from './krajina.js';
import * as S from './sim.js';
import * as Z from './zivot.js';
import * as O from './osudy.js';
import { ATR, RYSY, RYSU, PROTI, RYS_MAX, CITY, NAZORY, STRACHY, SNY, VECI, VECU, VEC_MAX, POUTA, PARTY, PARTY_DETI, SKUPINY, CINY, CINU, VRSTEVNICI } from './povahy.js';
import { NADANI, PODOBA, DILA } from './veci.js';
const DEN = 240, cl01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), c100 = (x) => (x < 0 ? 0 : x > 100 ? 100 : Math.round(x)), AI = Object.fromEntries(ATR.map((k, i) => [k, i])), ma = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const posuny = (t) => t.split(' ').filter((q) => /[+-]\d/.test(q)).map((q) => { const m = q.match(/^(\w+?)([+-]\d+)$/); return [AI[m[1]], +m[2]]; });
const RM = Object.fromEntries(RYSU.map((k) => [k, posuny(RYSY[k])])), VM = Object.fromEntries(VECU.map((k) => [k, posuny(VECI[k])])), CI = Object.keys(CITY);
export const rysSk = (k) => RYSY[k].split(' ')[0], rysPosun = (k) => RM[k].map(([i, n]) => [ATR[i], n]), vecPosun = (k) => VM[k].map(([i, n]) => [ATR[i], n]);

/* ---------- rozebrané činy ---------- */
export const CIN_D = Object.fromEntries(CINU.map((k) => {
  const [a, w, u] = CINY[k].split('|'), [g, zn, ik, poza] = a.split(' '), e = { v: [0, 0] };
  for (const t of u.split(' ')) { let m; if (!t) continue; if ((m = t.match(/^v([+-]\d+)([+-]\d+)$/))) e.v = [+m[1] / 100, +m[2] / 100]; else if ((m = t.match(/^(ok|no|c|e|u|f):(\w+)$/))) e[m[1]] = m[2]; else if ((m = t.match(/^([aA]):(\w+?)([+-]\d+)$/))) e[m[1] === 'a' ? 'at' : 'at2'] = [AI[m[2]], +m[3]]; else if ((m = t.match(/^\?(\w+)$/))) e.kdyz = m[1]; else if ((m = t.match(/^>(-?\d+)$/))) e.od = +m[1] / 100; else if ((m = t.match(/^<(-?\d+)$/))) e.do = +m[1] / 100; else if ((m = t.match(/^([wjdbgozZiI])([+-]?\d+)$/))) e[{ w: 'w', j: 'j', d: 'dr', b: 'ber', g: 'dej', o: 'sv', z: 'zran', Z: 'zranS', i: 'duv', I: 'duv2' }[m[1]]] = +m[2]; else throw new Error('čin ' + k + ': ' + t); }
  return [k, { k, g, s: zn[0] === 's', deti: zn.includes('k'), jenDeti: zn.includes('K'), laska: zn.includes('l'), nas: zn.includes('n'), zprava: zn.includes('!'), ik, poza, vahy: w.split(' ').map((q) => (q[0] === '-' ? [AI[q.slice(1)], -1] : [AI[q], 1])), e }];
}));
const SAM = CINU.filter((k) => CIN_D[k].s), DVA = CINU.filter((k) => !CIN_D[k].s), proDeti = (L) => L.filter((k) => CIN_D[k].deti || CIN_D[k].jenDeti), proDosp = (L) => L.filter((k) => !CIN_D[k].jenDeti), SAM_O = proDosp(SAM), DVA_O = proDosp(DVA), SAM_D = proDeti(SAM), DVA_D = proDeti(DVA);
// Co jde udělat s kým. Milostné a násilné věci jsou jen mezi dospělými, některé jen mezi vrstevníky.
export function smiCin(p, k, q = null) {
  const c = ma(CIN_D, k) && CIN_D[k]; if (!c || !p || !['osadnik', 'dite'].includes(p.role)) return false; const D = p.role === 'dite'; if (D ? !(c.deti || c.jenDeti) : c.jenDeti) return false; if (c.s) return true;
  if (!q || q === p || !['osadnik', 'dite'].includes(q.role)) return false; const Q = q.role === 'dite'; if (!D && !Q) return c.laska ? O.smi(p, q) : !c.jenDeti; if (c.laska || c.nas) return false; if (k === 'odmlouvat') return D && !Q; if (c.jenDeti || VRSTEVNICI.includes(k)) return D && Q; return c.deti;
}
const reka = (s, p) => { const r = S.kReceS(s, p); return r && r.d < 14 ? r : null; };
const KDYZ = { jidlo: (s, p) => p.jidlo >= 3, zasoba: (s, p) => p.jidlo >= 10, vec: (s, p) => !!p.vs?.length, dluh: (s, p, q) => (q?.dluh || []).some((d) => d.komu === p.id), dest: (s) => !!s.dest, sucho: (s) => !s.dest, zima: (s) => S.obdobi(s) === 3, reka, dum: (s, p) => !!S.dumOf(s, p)?.pole.length, par: (s, p, q) => !!q && p.par === q.id, drevo: (s, p) => p.drevo >= 3 };
const KDYZ_F = { parta: (s, p) => !p.pt && s.party.length < 12, pozvi: (s, p, q) => { const P = partaP(s, p); return !!P && !q.pt && P.kdo.length < 14; }, odejdi: (s, p) => !!p.pt, prsteny: (s, p, q) => !(p.pou || []).some((v) => v.k === 'prsteny' && v.q === q.id), kapsy: (s, p, q) => q.jidlo >= 1, odpust: (s, p, q) => S.vztah(p, q) < .4, toulej: (s, p) => p.role === 'dite' && !!p.doma, schovej: (s, p, q) => !!q.vs?.length || q.drevo >= 1, dovednost: (s, p) => p.role === 'osadnik' || true, strecha: (s, p, q) => !!S.dumOf(s, q), podupej: (s, p, q) => !!S.dumOf(s, q)?.pole.length, hnuj: (s, p) => !!S.dumOf(s, p)?.pole.length, studna: (s) => s.studny.some((w) => w.hot >= 1), pomoc: () => true, ohen: () => true };
export function jdeCin(s, p, k, q = null) { if (!smiCin(p, k, q)) return false; const c = CIN_D[k]; if (k === 'poprat' && p.role !== 'dite') return false; if (c.e.kdyz && !KDYZ[c.e.kdyz](s, p, q)) return false; if (ma(KDYZ_F, c.e.f) && !KDYZ_F[c.e.f](s, p, q)) return false; return true; }

/* ---------- z čeho se člověk skládá ---------- */
export const at = (p, k) => { const i = AI[k]; return vlI(p, i); };
function vlI(p, i) { let v = p.at?.[i] ?? 50; if (p.vs) for (const k of p.vs) for (const [j, n] of VM[k]) if (j === i) v += n; return v < 0 ? 0 : v > 100 ? 100 : v; }
export const zaklad = (p, k) => p.at?.[AI[k]] ?? 50;
const POSUVY = { ch: 'hromadeni+44 soucit-34 pohodli+14 pycha+14', po: 'uprimnost+44 vernost+34 poradek+20 pomstychtivost-14', od: 'bazlivost-50 vzruseni+34 vudcovstvi+24 stud-16', dr: 'samota-46 vyrecnost+28 soucit+24 humor+14', si: 'vydrz+48 zdravi+24 hlas+12', vi: 'pomstychtivost-24 trpelivost+18' }, PS = Object.fromEntries(Object.entries(POSUVY).map(([k, t]) => [k, posuny(t)]));
const dve = (a, b, c) => (sum(a, b, c) + sum(a + 7, b + 31, c + 3)) / 2;
export const protiRys = (L, k) => L.includes(PROTI[k]) || L.some((q) => PROTI[q] === k);
export function dejRys(p, k) { p.ry ||= []; if (!ma(RYSY, k) || p.ry.includes(k) || p.ry.length >= RYS_MAX || protiRys(p.ry, k)) return false; p.ry.push(k); for (const [i, n] of RM[k]) p.at[i] = c100(p.at[i] + n); return true; }
export function uberRys(p, k) { const j = (p.ry || []).indexOf(k); if (j < 0) return false; p.ry.splice(j, 1); for (const [i, n] of RM[k]) p.at[i] = c100(p.at[i] - n); return true; }
// Povaha vzniká ze semínka světa a z člověka samotného, takže je u každého stálá a nestojí žádnou náhodu simulace.
export function novaPovaha(s, p, o = {}) {
  const Q = (s.seed % 9973) + (o.sul || 0) * 131, A = ATR.map((_, i) => 50 + (dve(p.id, i * 3 + 1, Q) - .5) * 70); for (const k in PS) for (const [i, n] of PS[k]) A[i] += ((p[k] ?? .5) - .5) * n; p.at = A.map(c100); p.ry = [];
  if (o.rodic?.length) { const R = o.rodic.filter((r) => r?.at); if (R.length) { p.at = p.at.map((v, i) => c100(v * .45 + R[Math.floor(sum(p.id, i, Q) * R.length)].at[i] * .55)); for (const r of R) for (const k of r.ry || []) if (sum(p.id, RYSU.indexOf(k) + 5, Q) < .35 && p.ry.length < 3) { if (!p.ry.includes(k) && !protiRys(p.ry, k)) p.ry.push(k); } } }
  if (o.ry) { for (const k of o.ry) dejRys(p, k); } else { const n = 3 + Math.floor(sum(p.id, 71, Q) * 3.99); for (let i = 0; i < 24 && p.ry.length < n; i++) dejRys(p, RYSU[Math.floor(sum(p.id, i * 5 + 90, Q) * RYSU.length)]); }
  p.naz = NAZORY.map((_, i) => Math.round((dve(p.id, i * 7 + 5, Q + 1) - .5) * 260)).map((v) => Math.max(-100, Math.min(100, v))); if (o.rodic?.length) p.naz = p.naz.map((v, i) => Math.round((v + (o.rodic[0]?.naz?.[i] ?? v)) / 2));
  if (!o.nech || !p.sen) novySen(s, p, sum(p.id, 13, Q)); p.cit ||= {}; p.vs ||= sum(p.id, 17, Q) > .55 ? [VECU[Math.floor(sum(p.id, 19, Q) * VECU.length)]] : []; return p;
}
export const strachyP = (p) => { const a = Math.floor(sum(p.id, 201, 9) * STRACHY.length), b = Math.floor(sum(p.id, 203, 11) * STRACHY.length); return a === b ? [STRACHY[a]] : [STRACHY[a], STRACHY[b]]; };
export const zalibyP = (p) => { const h = (i, n) => Math.floor(sum(p.id, 300 + i, 13) * n); return { pocasi: h(1, 3), obdobi: h(2, 4), barva: h(3, 12), jidlo: h(4, 12), misto: h(5, 10), zvuk: h(6, 10) }; };
export const shoda = (p, q) => { if (!p.naz || !q.naz) return 0; let a = 0; for (let i = 0; i < NAZORY.length; i++) a += p.naz[i] * q.naz[i]; return Math.max(-1, Math.min(1, a / NAZORY.length / 2600)); };
export const nazor = (p, k) => (p.naz?.[NAZORY.indexOf(k)] ?? 0) / 100;
export const vyrazne = (p, n = 5) => ATR.map((k) => [k, at(p, k)]).sort((a, b) => Math.abs(b[1] - 50) - Math.abs(a[1] - 50)).slice(0, n);

/* ---------- pocity ---------- */
export function pocit(p, k, n = .5) { if (!ma(CITY, k) || !(n > 0)) return; if (!CITY[k] || !p) return; p.cit ||= {}; p.cit[k] = Math.round(Math.min(1, (p.cit[k] || 0) + n) * 100) / 100; const K = Object.keys(p.cit); if (K.length > 4) delete p.cit[K.reduce((a, b) => (p.cit[b] < p.cit[a] ? b : a))]; }
export const hlavniCit = (p) => { let b = null, v = .24; for (const k in p.cit || {}) if (p.cit[k] > v) { v = p.cit[k]; b = k; } return b; };

/* ---------- pouta a party ---------- */
export const partaP = (s, p) => (p.pt ? s.party.find((q) => q.id === p.pt) : null);
export const maPouto = (p, k, q) => (p.pou || []).some((v) => v.k === k && v.q === q.id);
export function pouto(p, k, q) { if (!p || !q || p === q || !POUTA[k]) return false; p.pou ||= []; if (maPouto(p, k, q)) return false; const pr = { pritel: 'nepritel', nepritel: 'pritel' }[k]; p.pou = p.pou.filter((v) => !(v.q === q.id && v.k === pr)); p.pou.push({ k, q: q.id }); if (p.pou.length > 8) p.pou.splice(p.pou.findIndex((v) => v.k !== 'prsteny'), 1); return true; }
const zrusPouto = (p, k, q) => { if (p.pou) p.pou = p.pou.filter((v) => !(v.k === k && v.q === q.id)); };
export function zalozPartu(s, p, typ = null) {
  if (p.pt || s.party.length >= 12) return null; const D = p.role === 'dite', L = D ? PARTY_DETI : Object.keys(PARTY); if (!typ || !L.includes(typ)) typ = L.reduce((a, b) => (at(p, PARTY[b][2]) + S.rnd(s) * 30 > at(p, PARTY[a][2]) + 15 ? b : a), L[Math.floor(S.rnd(s) * L.length)]);
  const P = { id: ++s.cid, typ, a: Math.floor(S.rnd(s) * 16), b: Math.floor(S.rnd(s) * 16), ved: p.id, kdo: [p.id], od: S.den(s) }; if (D) P.deti = 1; s.party.push(P); p.pt = P.id; return P;
}
export function doParty(s, P, q) { if (!P || q.pt || P.kdo.length >= 14 || !!P.deti !== (q.role === 'dite')) return false; P.kdo.push(q.id); q.pt = P.id; for (const i of P.kdo) { const r = S.cl(s, i); if (r && r !== q) { S.zmen(r, q, .04); S.zmen(q, r, .04); } } return true; }
export function zParty(s, p) { const P = partaP(s, p); p.pt = 0; if (!P) return false; P.kdo = P.kdo.filter((i) => i !== p.id); if (P.ved === p.id) P.ved = P.kdo[0] || 0; if (P.kdo.length < 1) s.party = s.party.filter((q) => q !== P); return true; }
function partyDen(s, D) {
  for (const P of s.party.slice()) {
    P.kdo = P.kdo.filter((i) => { const q = S.cl(s, i); return q && q.pt === P.id && (q.role === 'dite') === !!P.deti && ['dite', 'osadnik'].includes(q.role); }); if (!P.kdo.includes(P.ved)) P.ved = P.kdo[0] || 0;
    if (!P.kdo.length || P.kdo.length < 2 && D - P.od > 6) { P.kdo.forEach((i) => { const q = S.cl(s, i); if (q) q.pt = 0; }); s.party = s.party.filter((q) => q !== P); S.zapis(s, 'partaK', { pa: [P.typ, P.a, P.b], mx: s.stred.x, my: s.stred.y }, 2); continue; }
    if (P.kdo.length < 12 && S.rnd(s) < .16) { const V = S.cl(s, P.ved), n = V && okoli(s, V, 40).filter((q) => q.id !== s.ja && !q.pt && (q.role === 'dite') === !!P.deti && S.vztah(q, V) > .1).sort((a, b) => S.vztah(b, V) - S.vztah(a, V))[0]; if (n) doParty(s, P, n); }
    if (P.kdo.length < 3 || S.rnd(s) > .11) continue; const L = P.kdo.map((i) => S.cl(s, i)), V = S.cl(s, P.ved) || L[0], kol = s.lide.filter((r) => !L.includes(r) && r.role === 'osadnik' && S.vz2(r, V) < 16);
    for (const a of L) { pocit(a, 'nadseni', .4); for (const b of L) if (a !== b) a.vz[b.id] = Math.max(-1, Math.min(1, (a.vz[b.id] || 0) + .03)); }
    if (['kapela', 'herci', 'sport'].includes(P.typ)) kol.forEach((r) => { pocit(r, 'radost', .3); S.zmen(r, V, .04); }); else if (P.typ === 'lovci' && !P.deti) L.forEach((a) => { a.jidlo += 2; }); else if (P.typ === 'kuchari') kol.slice(0, 8).forEach((r) => { r.jidlo += .5; S.zmen(r, V, .05); }); else if (P.typ === 'opravari') s.domy.filter((d) => d.maj && d.plot === 0 && S.vz2(d, V) < 20).slice(0, 3).forEach((d) => { const m = S.cl(s, d.maj); if (m) { S.zmen(m, V, .06); pocit(m, 'vdecnost', .3); } });
    else if (P.typ === 'strazci') kol.forEach((r) => S.vic(r, .01)); else if (P.typ === 'gang') { const o = S.kus(s, kol.filter((r) => r.jidlo > 4 && r.id !== s.ja)); if (o) { const n = Math.min(4, o.jidlo * .3); o.jidlo -= n; L.forEach((a) => { a.jidlo += n / L.length; }); S.zmen(o, V, -.3); pocit(o, 'strach', .6); } } else if (P.typ === 'badatele') { const a = S.kus(s, L); dejVs(s, a, S.kus(s, VECU)); } else if (P.typ === 'kult_') O.prej(s, V.id, S.kus(s, ['dest', 'slunce', 'mlha']), .3, 2, [V.jm, V.look.z, V.id]);
    S.zapis(s, 'partaH', { x: V, pa: [P.typ, P.a, P.b], n: L.length }, L.some((a) => a.id === s.ja) ? 3 : 1);
  }
}

/* ---------- osobní věci ---------- */
export function dejVs(s, p, k) { if (!ma(VECI, k)) return false; p.vs ||= []; if (p.vs.includes(k) || p.vs.length >= VEC_MAX) return false; p.vs.push(k); return true; }
export function vezmiVs(p, k) { const i = (p.vs || []).indexOf(k); if (i < 0) return false; p.vs.splice(i, 1); return true; }
const predejVs = (s, p, q) => { const L = (p.vs || []).filter((k) => !(q.vs || []).includes(k)); if (!L.length || (q.vs || []).length >= VEC_MAX) return null; const k = S.kus(s, L); vezmiVs(p, k); dejVs(s, q, k); return k; };

/* ---------- sny ---------- */
const pocetV = (p, min) => Object.keys(p.vz).filter((i) => p.vz[i] > min).length, sk = (p, g) => p.cg?.[g] || 0;
const SEN = {
  zasoby: (s, p) => p.jidlo / 45, drevo: (s, p) => p.drevo / 45, laska: (s, p) => (p.par ? 1 : .2), deti: (s, p) => s.lide.filter((c) => c.rodic?.includes(p.id)).length / 3, pratele: (s, p) => pocetV(p, .5) / 5, slava: (s, p) => S.povest(s, p) / .4, moc: (s, p) => Math.max((p.moc || 0) / .7, (p.pou || []).filter((v) => v.k === 'vudce').length / 3), dila: (s, p) => s.dila.filter((d) => d.aut[2] === p.id).length / 5, sbirka: (s, p) => (p.vs || []).length / 6, stavba: (s, p) => (s.stavby.some((b) => b.kdo === p.id && b.hot >= 1 && !S.CENY[b.typ].deko) ? 1 : 0), zverinec: (s, p) => s.zver.filter((z) => z.maj === p.id).length / 4,
  smir: (s, p) => (S.den(s) - (p.sen?.od ?? 0) < 12 ? (S.den(s) - (p.sen?.od ?? 0)) / 13 : Object.values(p.vz).some((v) => v < -.2) ? .5 : 1), parta: (s, p) => { const P = partaP(s, p); return P?.ved === p.id ? P.kdo.length / 4 : 0; }, znami: (s, p) => Object.keys(p.vz).length / 15, mistr: (s, p) => Math.max(0, ...Object.values(p.um || {})) / 25, zlato: (s, p) => (p.veci?.zlato || 0) / 5, krystal: (s, p) => (p.veci?.krystal || 0) / 3, telefon: (s, p) => (p.mobil ? 1 : 0), stari: (s, p) => Z.vek(s, p) / 8.5, svatyne: (s, p) => (s.stavby.some((b) => b.typ === 'svatyne' && b.maj === p.id && b.hot >= 1) ? 1 : 0), prezdivka: (s, p) => (p.prz ? 1 : 0),
  hrdina: (s, p) => (sk(p, 'dobro') - (p.sen?.z || 0)) / 15, zlosyn: (s, p) => (sk(p, 'nasili') + sk(p, 'lest') - (p.sen?.z || 0)) / 15, komik: (s, p) => (sk(p, 'hra') - (p.sen?.z || 0)) / 18, blazen: (s, p) => (sk(p, 'divne') - (p.sen?.z || 0)) / 15, drina: (s, p) => (sk(p, 'prace') - (p.sen?.z || 0)) / 15, recnik: (s, p) => (sk(p, 'rec') - (p.sen?.z || 0)) / 20, nepritel: (s, p) => (p.sen?.q ? (s.idx.has(p.sen.q) ? .3 : 1) : 0), klid: (s, p) => (S.den(s) - (p.sen?.od ?? 0)) / 20 * (hlavniCit(p) === 'vztek' ? .5 : 1), veci3: (s, p) => (p.vs || []).length / 3, zapomen: (s, p) => (S.den(s) - (p.sen?.od ?? 0) < 8 ? .2 : (p.pam || []).length ? .5 : 1), umelec: (s, p) => (s.dila.some((d) => d.aut[2] === p.id && d.typ === 'pisen') ? 1 : 0),
}, SEN_G = { hrdina: ['dobro'], zlosyn: ['nasili', 'lest'], komik: ['hra'], blazen: ['divne'], drina: ['prace'], recnik: ['rec'], parta: ['moc'], moc: ['moc'], laska: ['laska'], pratele: ['rec', 'dobro'], sbirka: ['hlava'], veci3: ['hlava'], slava: ['dobro', 'hra'], prezdivka: ['divne'], znami: ['rec'], mistr: ['hlava'] };
export const senKolik = (s, p) => (p.sen ? cl01(SEN[p.sen.k](s, p)) : 0);
export function novySen(s, p, u = S.rnd(s)) {
  const D = p.role === 'dite', ne = D ? ['laska', 'deti', 'zlosyn', 'nepritel', 'stari', 'svatyne', 'moc', 'stavba', 'zasoby', 'drevo'] : ['laska']; let i = Math.floor(u * SNY.length), k = null;
  for (let n = 0; n < SNY.length && !k; n++, i++) { const q = SNY[(i * 7 + n) % SNY.length]; if (q === p.sen?.k || (q !== 'laska' || p.par || D) && ne.includes(q)) continue; const st = p.sen; p.sen = { k: q, od: S.den(s) }; if (q === 'nepritel') { const v = Object.keys(p.vz).filter((j) => s.idx.has(+j)).sort((a, b) => p.vz[a] - p.vz[b])[0]; if (!v || p.vz[v] > -.2) { p.sen = st; continue; } p.sen.q = +v; } const g = SEN_G[q]; if (g) p.sen.z = g.reduce((a, r) => a + sk(p, r), 0); if (SEN[q](s, p) < 1) k = q; else p.sen = st; } if (!k) p.sen = { k: 'klid', od: S.den(s) }; return p.sen;
}
export function splnSen(s, p) { if (!p.sen) return false; const k = p.sen.k; p.senu = (p.senu || 0) + 1; pocit(p, 'radost', 1); S.vic(p, .06); S.zapis(s, 'sen', { x: p, sn: k }, p.id === s.ja ? 5 : 2); novySen(s, p); return true; }

/* ---------- co koho napadne ---------- */
const vhod = (s, p, c, q, h) => {
  let v = 0; for (const [i, z] of c.vahy) v += z * (vlI(p, i) - 50) / 50; v = v / c.vahy.length * .8; const e = c.e; if (e.e && p.cit?.[e.e]) v += .4 * p.cit[e.e]; if (h && c.e.c === 'radost' && h === 'radost') v += .08; if (p.cn?.[c.k]) v += Math.min(.14, p.cn[c.k] * .015); if (p.sen && SEN_G[p.sen.k]?.includes(c.g)) v += .2; if (p.cinKol === c.k) v -= .5;
  if (c.jenDeti) v += .3; if (c.g === 'nasili') v -= c.jenDeti ? 0 : .06 + Math.max(0, .5 - p.od) * .3 - nazor(p, 'sila') * .12 - (p.cit?.vztek || 0) * .2; else if (c.g === 'lest') v += .1 - p.po * .22; else if (c.g === 'divne') v -= .05;
  if (q) { const w = S.vztah(p, q); if (e.od !== undefined) { if (w < e.od) return -9; v += (w - e.od) * .3; } if (e.do !== undefined) { if (w > e.do) return -9; v += (e.do - w) * .35; } if (e.v[0] >= 0 && c.g !== 'lest') { v += w * .35; if (w < -.35 && !['omluvit', 'odpustit', 'hadat', 'pravdu'].includes(c.k)) v -= .5; } if (c.laska && p.par && p.par !== q.id && !['kos'].includes(c.k)) v -= .15 + at(p, 'vernost') / 220; if (c.laska && p.par === q.id) v += .12; if (c.k === 'zPartyPryc') v -= .3; if (c.k === 'zarlit') v += q.mil || p.cit?.zavist ? .2 : -.15; }
  return v;
};
const okoli = (s, p, r = 13) => s.lide.filter((q) => q !== p && ['osadnik', 'dite'].includes(q.role) && !q.spi && S.vz2(p, q) < r);
export function vyber(s, p, prah = .2) {
  const D = p.role === 'dite', L = okoli(s, p), h = hlavniCit(p); let b = null, bv = prah; const Q = []; if (L.length) { Q.push(S.kus(s, L), S.kus(s, L), S.kus(s, L)); let n = null, a = null; for (const q of L) { const v = S.vztah(p, q); if (!n || v > S.vztah(p, n)) n = q; if (!a || v < S.vztah(p, a)) a = q; } Q.push(n, a); }
  for (let i = 0; i < 13; i++) { const d = Q.length && S.rnd(s) < .68, k = S.kus(s, d ? (D ? DVA_D : DVA_O) : (D ? SAM_D : SAM_O)), c = CIN_D[k], q = d ? Q[Math.floor(S.rnd(s) * Q.length)] : null; if (c.nas && !s.nast.krev || !jdeCin(s, p, k, q) || q && S.odmita(s, q, p)) continue; const v = vhod(s, p, c, q, h) + S.rnd(s) * .3 * (.6 + at(p, 'podivinstvi') / 120); if (v > bv) { bv = v; b = { k, q, v }; } }
  return b;
}
const jdiNa = (s, p, k, q, cek) => { const c = CIN_D[k], o = { typ: 'cin', k }; if (q) { o.q = q.id; return S.jdi(s, p, q.x + (p.x > q.x ? .8 : -.8), q.y + .15, o, cek); } if (c.e.kdyz === 'reka') { const r = reka(s, p); return !!r && S.jdi(s, p, r.x + .5, r.y + .5, o, cek); } let x = p.x, y = p.y; for (let i = 0; i < 6; i++) { const a = p.x + (S.rnd(s) - .5) * 7, b = p.y + (S.rnd(s) - .5) * 5; if (volno(s.k, a | 0, b | 0) && !s.k.pole[ix(a | 0, b | 0)]) { x = a; y = b; break; } } return S.jdi(s, p, x, y, o, cek); };
const CASTO = [.08, .4, .9];
export function napady(s, p, add) { const u = s.silene === S.den(s) ? .9 : CASTO[s.nast.ciny]; if (S.rnd(s) > u * (.7 + at(p, 'vzruseni') / 160) || p.nem?.sila > .5) return; const n = vyber(s, p, s.silene === S.den(s) ? -.2 : .2); if (n) add(s.nast.ciny > 1 || s.silene === S.den(s) ? 1.8 : 1.05 + n.v * .4, () => jdiNa(s, p, n.k, n.q, 12 + Math.floor(S.rnd(s) * 8))); }
export function detsky(s, c) { if (S.rnd(s) > [.05, .22, .6][s.nast.ciny]) return false; const n = vyber(s, c, .14); return !!n && jdiNa(s, c, n.k, n.q, 12 + Math.floor(S.rnd(s) * 8)); }
export function vecer(s, p) { if (S.rnd(s) > [.1, .3, .7][s.nast.ciny]) return false; const n = vyber(s, p, .2); return !!n && jdiNa(s, p, n.k, n.q, 12); }
// Když se dojde na místo: druhý chvíli postojí, nebo se za ním ještě popojde.
export function zacni(s, p) {
  const c = p.co; if (c.z) return true; const q = c.q && S.cl(s, c.q); if (!c.q) { c.z = s.t; return true; } if (!q || !smiCin(p, c.k, q)) { p.co = null; p.cek = 0; return false; }
  if (S.vz2(p, q) > 1.9 && (c.n || 0) < 4) { const n = (c.n || 0) + 1, cek = p.cek; if (S.jdi(s, p, q.x + (p.x > q.x ? .8 : -.8), q.y + .15, { ...c, n }, cek)) return false; } c.z = s.t; p.dir = q.x >= p.x ? 1 : -1; if (q.id !== s.ja && s.t > (q.drz || 0) + 30 && !(q.co?.typ === 'cin' && q.co.z)) { q.drz = s.t + p.cek; if (!q.kam) q.dir = -p.dir; } return true;
}

/* ---------- co se stane ---------- */
const pokles = (p, k) => { if (p.cinD !== k) { p.cinD = k; p.cinN = 0; } return 1 / (1 + (p.cinN++) * .12); };
export function sance(s, p, k, q) { const c = CIN_D[k]; if (c.s) return .95; let v = .47, w = 0; const V = S.vztah(q, p); for (const [i, z] of c.vahy) w += z * (vlI(p, i) - 50) / 100; v += w / c.vahy.length * .6 + (at(p, 'stesti') - 50) / 500; if (c.g === 'lest') v += (50 - at(q, 'bystrost')) / 200 + (50 - at(q, 'smysly')) / 300 + V * .1; else if (c.g === 'nasili') v += (p.si - q.si) * .5; else v += V * .45 + shoda(p, q) * .08; if (c.e.od !== undefined && V < c.e.od) v -= .25 + (c.e.od - V) * .5; if (c.laska) { v += (at(p, 'krasa') - 50) / 260; if (q.par && q.par !== p.id) v -= at(q, 'vernost') / 320; if (q.par === p.id) v += .2; } return Math.max(.03, Math.min(.97, v)); }
export function hotovo(s, p, a) {
  const k = a.k, c = ma(CIN_D, k) && CIN_D[k], q = a.q ? S.cl(s, a.q) : null; if (!c || a.q && (!q || S.vz2(p, q) > 4.5) || !jdeCin(s, p, k, q)) { if (p.id === s.ja && S.posluch.cin) S.posluch.cin(p, k, q, null); return null; }
  const e = c.e, ok = S.rnd(s) < sance(s, p, k, q), ja = p.id === s.ja || q && q.id === s.ja, pp = pokles(p, S.den(s)), r = { ok, k };
  p.cn ||= {}; p.cn[k] = (p.cn[k] || 0) + 1; const K = Object.keys(p.cn); if (K.length > 22) { let m = null; for (const j of K) if (j !== k && (!m || p.cn[j] < p.cn[m])) m = j; delete p.cn[m]; } p.cg ||= {}; p.cg[c.g] = (p.cg[c.g] || 0) + 1; p.cinKol = k;
  if (e.c) pocit(p, e.c, .35); if (e.u) O.umi(p, e.u, .3); if (e.duv) S.vic(p, e.duv / 100); if (e.j) p.jidlo = Math.max(0, p.jidlo + e.j * (e.j > 0 ? .5 + s.plody * .5 : 1) * pp); if (e.dr) p.drevo += e.dr * pp; if (e.at && S.rnd(s) < .16) p.at[e.at[0]] = c100(p.at[e.at[0]] + e.at[1]);
  if (e.zranS && p.role === 'osadnik' && S.rnd(s) * 100 < e.zranS) { Z.onemocni(s, p, .22, 'rana'); r.rana = 1; }
  if (q) {
    S.zmen(q, p, e.v[ok ? 0 : 1] * pp * (.7 + q.dr * .6)); if (e.w || e.v[0] > 0) S.zmen(p, q, ((e.w ?? e.v[0] * 40) / 100) * (ok ? 1 : .2) * pp); const ci = ok ? e.ok : e.no; if (ci) { pocit(q, ci, ok ? .4 : .35); r.cit = ci; } if (e.duv2 && ok) S.vic(q, e.duv2 / 100); if (e.at2 && ok && S.rnd(s) < .16) q.at[e.at2[0]] = c100(q.at[e.at2[0]] + e.at2[1]);
    if (e.dej) { const n = Math.min(e.dej, p.jidlo); p.jidlo -= n; q.jidlo += n; } if (e.ber && ok) { const n = Math.min(e.ber, q.jidlo); q.jidlo -= n; p.jidlo += n; } if (e.zran && ok && c.nas && S.rnd(s) * 100 < e.zran) { Z.onemocni(s, q, .28, 'rana'); r.rana = 1; if (c.k !== 'souboj_') S.pamatuj(q, 'rvacka', p); }
    const n = S.vztah(q, p), m = S.vztah(p, q); if (n > .6 && m > .6 && S.rnd(s) < .3) { pouto(p, 'pritel', q); pouto(q, 'pritel', p); } else if (n < -.55 && S.rnd(s) < .35) pouto(q, 'nepritel', p);
  }
  if (e.sv) { const sv = S.osad(s).filter((x) => x !== p && x !== q && !x.spi && S.vz2(x, p) < 7).slice(0, 8); for (const x of sv) if (S.rnd(s) < .6) S.zmen(x, p, e.sv / 100 * (e.sv < 0 && q ? 1 - S.vztah(x, p) * .5 - (S.vztah(x, q) < -.3 ? 1 : 0) : 1)); }
  if (ma(F, e.f)) { const w = F[e.f](s, p, q, ok, r); if (w && typeof w === 'object') Object.assign(r, w); }
  p.nal = { k, ok: ok ? 1 : 0, t: s.t }; if (q) p.nal.j = [q.jm, q.look.z, q.id]; if (r.cit) p.nal.c = r.cit;
  if (!p.prz && p.cg[c.g] > 11 && S.rnd(s) < .05) prezdivka(s, p, c.g + Math.floor(S.rnd(s) * 2));
  if (s.idx.has(p.id) && (ja || c.zprava && zpravDen(s) && S.rnd(s) < .4)) { const d = { x: p, ci: k }; if (q) { d.y = q; if (r.cit) d.cit = r.cit; } S.zapis(s, q ? 'cinD' : 'cinS', d, ja ? 2 : 1); }
  if (p.id === s.ja && S.posluch.cin) S.posluch.cin(p, k, q, r); return r;
}
const zpravDen = (s) => { const D = S.den(s); if (s.cinDen?.[0] !== D) s.cinDen = [D, 0]; return s.cinDen[1]++ < 14; };
export function prezdivka(s, p, k = null) { p.prz = k || 'dana' + Math.floor(S.rnd(s) * 10); S.zapis(s, 'prezdivkaE', { x: p, prz: p.prz }, p.id === s.ja ? 3 : 1); return p.prz; }
const L_ = (s, p, r = 9) => S.osad(s).filter((x) => x !== p && !x.spi && S.vz2(x, p) < r), moc = (p, n) => { p.moc = cl01((p.moc || 0) + n); };
// Zvláštní děje, které se do krátkého zápisu nevejdou.
const F = {
  nazor(s, p, q) { const w = shoda(p, q); S.zmen(p, q, w * .1 - .02); S.zmen(q, p, w * .1 - .02); if (w > .1) pocit(q, 'radost', .2); }, presvedci(s, p, q, ok) { if (!ok || !p.naz || !q.naz) return; let i = 0; for (let j = 1; j < p.naz.length; j++) if (Math.abs(p.naz[j]) * (.5 + S.rnd(s)) > Math.abs(p.naz[i]) * .9) i = j; q.naz[i] = Math.round(q.naz[i] + (p.naz[i] - q.naz[i]) * .4); return { naz: NAZORY[i] }; },
  prezdivka(s, p, q, ok) { if (ok && (!q.prz || S.rnd(s) < .2)) prezdivka(s, q, S.rnd(s) < .3 && q.cg ? Object.keys(q.cg).reduce((a, b) => (q.cg[b] > q.cg[a] ? b : a)) + Math.floor(S.rnd(s) * 2) : null); }, utes(s, p, q, ok) { if (ok) for (const k of ['smutek', 'strach', 'vina', 'osameni']) if (q.cit) delete q.cit[k]; }, slib(s, p, q, ok) { if (ok && S.rnd(s) * 100 > at(p, 'uprimnost') + 25) { S.zmen(q, p, -.16); pocit(q, 'odpor', .4); } },
  odpust(s, p, q) { p.pam = (p.pam || []).filter((e) => e.q !== q.id); zrusPouto(p, 'nepritel', q); }, darVec(s, p, q) { const k = predejVs(s, p, q); if (k) { S.pamatuj(q, 'dal', p); return { vec: k }; } }, dluh(s, p, q) { q.dluh = (q.dluh || []).filter((d) => d.komu !== p.id); S.pamatuj(q, 'dal', p); }, strecha(s, p, q) { const d = S.dumOf(s, q); if (d && d.hot < 1) d.hot = Math.min(1, d.hot + .15); O.umi(p, 'stavba', .3); }, ochran(s, p, q, ok) { if (ok) { pouto(p, 'chranenec', q); pouto(q, 'ochrance', p); moc(p, .02); } }, zastat(s, p, q) { for (const x of L_(s, p, 12)) if (x !== q) { if (S.vztah(x, q) < 0) S.zmen(x, q, .08); if (S.vztah(x, q) < -.4) S.zmen(x, p, -.06); } },
  rozdat(s, p) { let n = 0; for (const x of s.lide) if (x !== p && ['osadnik', 'dite'].includes(x.role) && S.vz2(x, p) < 10 && n < 6 && p.jidlo > 5) { n++; p.jidlo -= 1; x.jidlo += 1; S.zmen(x, p, .09); pocit(x, 'vdecnost', .3); } return { n }; }, kvetiny(s, p) { const x = Math.floor(p.x), y = Math.floor(p.y) - 1; if (s.stavby.filter((b) => b.typ === 'kvetiny').length < 60 && S.rnd(s) < .3 && S.lzeStavet(s, 'kvetiny', x, y)) { const b = S.postav(s, 'kvetiny', x, y, p); if (b) { b.hot = 1; b.dr = 1; } } },
  souboj(s, p, q, ok) { const V = ok ? p : q, P = ok ? q : p; pocit(V, 'pycha', .35); pocit(P, 'stud', .2); if (CIN_D[p.cinKol]?.nas && S.rnd(s) < .2) pouto(P, 'sok', V); if (p.cinKol === 'souboj_') moc(V, .05); return { vyhra: ok ? 1 : 0 }; }, hazard(s, p, q, ok) { const V = ok ? p : q, P = ok ? q : p, n = Math.min(3, P.jidlo); P.jidlo -= n; V.jidlo += n; pocit(V, 'nadseni', .3); if (S.rnd(s) < .2) predejVs(s, P, V); return { vyhra: ok ? 1 : 0 }; }, piknik(s, p) { p.jidlo = Math.max(0, p.jidlo - 4); for (const x of L_(s, p, 12).slice(0, 8)) { x.jidlo += .5; S.zmen(x, p, .08); S.zmen(p, x, .05); pocit(x, 'radost', .4); } },
  sila(s, p) { p.si = cl01(Math.min(1, p.si + .004)); }, strih(s, p) { p.look = { ...p.look, uces: Math.floor(S.rnd(s) * PODOBA.uces[0]) }; }, barva(s, p) { p.look = { ...p.look, vlasy: 8 + Math.floor(S.rnd(s) * (PODOBA.vlasy[0] - 8)) }; }, saty(s, p) { p.look = { ...p.look, saty: Math.floor(S.rnd(s) * PODOBA.saty[0]), vzor: Math.floor(S.rnd(s) * PODOBA.vzor[0]) }; }, hlina(s, p) { p.look = { ...p.look, vzor: Math.floor(S.rnd(s) * PODOBA.vzor[0]) }; },
  vynalez(s, p) { if (S.rnd(s) < .18 + at(p, 'bystrost') / 500) { if (S.rnd(s) < .5) p.nastroj = s.t + DEN * 14; else { const k = S.kus(s, VECU); if (dejVs(s, p, k)) return { vec: k }; } } else if (S.rnd(s) < .04 && p.role === 'osadnik') Z.onemocni(s, p, .2, 'rana'); }, dovednost(s, p) { O.umi(p, O.cimJe(p)[0] || S.kus(s, NADANI), 1); }, sen(s, p) { if (S.rnd(s) < .04) novySen(s, p); }, vyrob(s, p) { p.drevo -= 2; const k = S.kus(s, VECU); if (S.rnd(s) < .75 && dejVs(s, p, k)) { if (p.id === s.ja || S.rnd(s) < .1) S.zapis(s, 'nasel', { x: p, ve: k }, 1); return { vec: k }; } },
  najdi(s, p) { if (S.rnd(s) < .16 + at(p, 'stesti') / 400) { const k = S.kus(s, VECU); if (dejVs(s, p, k)) { if (p.id === s.ja || S.rnd(s) < .1) S.zapis(s, 'nasel', { x: p, ve: k }, 1); return { vec: k }; } } }, kamen(s, p) { if (S.rnd(s) < .15 && dejVs(s, p, 'kaminek')) return { vec: 'kaminek' }; if (p.role === 'osadnik' && S.rnd(s) < .4) O.dejVec(p, 'kamen'); }, polevka(s, p) { p.jidlo -= 3; for (const x of L_(s, p, 12).slice(0, 7)) { x.jidlo += .8; S.zmen(x, p, .07); pocit(x, 'vdecnost', .3); } }, cesta(s, p) { for (let y = -1; y < 2; y++) for (let x = -2; x < 3; x++) { const X = (p.x | 0) + x, Y = (p.y | 0) + y; if (volno(s.k, X, Y) && !s.k.pole[ix(X, Y)]) s.k.slap[ix(X, Y)] = Math.min(100, Math.round((s.k.slap[ix(X, Y)] + 12) * 100) / 100); } }, hnuj(s, p) { const d = S.dumOf(s, p); if (d) d.ur = Math.min(1.15, d.ur + .03); }, nastroj(s, p) { p.nastroj = Math.max(p.nastroj || 0, s.t + DEN * 4); }, studna(s, p) { const w = s.studny.filter((x) => x.hot >= 1).sort((a, b) => S.vz2(a, p) - S.vz2(b, p))[0]; if (w) w.hl = Math.min(w.max, w.hl + 5); },
  pomoc(s, p, q) { if (q.role === 'osadnik') q.drevo += 1; S.pamatuj(q, 'pomohl', p); }, predej(s, p, q) { const k = O.cimJe(p)[0] || S.kus(s, NADANI); O.umi(q, k, .6); if (S.vztah(q, p) > .3) { pouto(p, 'zak', q); pouto(q, 'ucitel', p); } return { um: k }; },
  vyznani(s, p, q, ok) { if (!ok || !O.smi(p, q)) return; if (!p.par && !q.par && Z.muze(s, p, q) && q.id !== s.ja) { Z.spoj(s, p, q); return { par: 1 }; } if (p.par !== q.id && p.id !== s.ja && q.id !== s.ja) O.zacniPomer(s, p, q); }, prsteny(s, p, q, ok) { if (ok) { pouto(p, 'prsteny', q); pouto(q, 'prsteny', p); } },
  rozkaz(s, p, q, ok) { if (ok) { moc(p, .02); if (S.rnd(s) < .4) { p.jidlo += Math.min(1, q.jidlo); q.jidlo = Math.max(0, q.jidlo - 1); } } }, parta(s, p) { const P = zalozPartu(s, p); if (!P) return; for (const x of okoli(s, p, 16)) if (x.id !== s.ja && P.kdo.length < 6 && S.vztah(x, p) > .15 && S.rnd(s) < .5) doParty(s, P, x); S.zapis(s, 'partaE', { x: p, pa: [P.typ, P.a, P.b] }, 2); return { parta: P.id }; }, pozvi(s, p, q, ok) { if (ok) return { parta: doParty(s, partaP(s, p), q) ? p.pt : 0 }; }, odejdi(s, p) { zParty(s, p); },
  rec(s, p) { let n = 0; for (const x of L_(s, p, 14)) { const w = shoda(p, x) + (at(p, 'vyrecnost') - 50) / 100 + S.rnd(s) * .4 - .15; S.zmen(x, p, w * .12); pocit(x, w > 0 ? 'nadseni' : 'nuda', .3); if (w > 0) n++; } moc(p, n * .006); return { n }; }, moc(s, p, q, ok) { if (ok && S.vztah(q, p) > .25) { pouto(p, 'vudce', q); pouto(q, 'verny_', p); moc(p, .02); } }, soutez(s, p) { const L = [p, ...L_(s, p, 14)].slice(0, 9), V = L.reduce((a, b) => (at(b, 'hbitost') + b.si * 40 + S.rnd(s) * 60 > at(a, 'hbitost') + a.si * 40 + 30 ? b : a)); L.forEach((x) => { pocit(x, 'nadseni', .3); if (x !== p) S.zmen(x, p, .04); }); pocit(V, 'pycha', .6); dejVs(s, V, 'medaile'); return { vyhral: [V.jm, V.look.z, V.id] }; }, prisaha(s, p, q, ok) { if (ok) { pouto(p, 'verny_', q); pouto(q, 'vudce', p); moc(q, .03); if (S.vztah(p, q) > .7 && S.rnd(s) < .4) { pouto(p, 'pokrevni', q); pouto(q, 'pokrevni', p); } } },
  protest(s, p) { for (const x of S.osad(s)) if (x.moc > .4 && x !== p) { x.moc = cl01(x.moc - .03); S.zmen(x, p, -.08); } for (const x of L_(s, p)) if (x.cit?.vztek) S.zmen(x, p, .06); }, stavka(s, p) { p.cek = 40; for (const x of L_(s, p)) if (x.moc > .4) S.zmen(x, p, -.1); }, kapsy(s, p, q, ok) { if (ok) { const k = S.rnd(s) < .35 ? predejVs(s, q, p) : null, n = k ? 0 : Math.min(1.5, q.jidlo); q.jidlo -= n; p.jidlo += n; s.poc.kradez++; return { vec: k, n }; } S.pamatuj(q, 'ukradl', p); if (p.role === 'osadnik' && q.role === 'osadnik') S.pripad(s, 'kradez', p, q, .9, []); }, drb(s, p, q, ok) { const x = S.kus(s, S.osad(s).filter((r) => r !== p && r !== q)); if (!x) return; if (ok) S.zmen(q, x, -.1); if (S.rnd(s) < .25) { S.zmen(x, p, -.2); S.pamatuj(x, 'pomluva', p); } return { kdo: [x.jm, x.look.z, x.id] }; }, krivda(s, p, q, ok) { for (const x of L_(s, p, 12)) if (x !== q) S.zmen(x, ok ? q : p, -.12); S.pamatuj(q, 'pomluva', p); }, tajemstvi(s, p, q, ok) { if (ok && q.mil && q.par && p.role === 'osadnik') return { ta: 'pomer' }; if (ok && q.sen) return { ta: 'sen', sn: q.sen.k }; }, schovej(s, p, q, ok) { if (q.vs?.length && ok && S.rnd(s) < .5) { const k = S.kus(s, q.vs); vezmiVs(q, k); dejVs(s, p, k); return { vec: k }; } const n = Math.min(1, q.drevo); q.drevo -= n; }, postvi(s, p, q, ok) { const x = S.kus(s, S.osad(s).filter((r) => r !== p && r !== q && S.vztah(p, r) < .2)); if (x && ok) { S.zmen(q, x, -.18); return { kdo: [x.jm, x.look.z, x.id] }; } },
  zakop(s, p) { const n = Math.min(5, p.jidlo); p.jidlo -= n; p.skrys = Math.min(30, (p.skrys || 0) + n); }, rozbij(s, p, q) { if (q.vs?.length) { const k = S.kus(s, q.vs); vezmiVs(q, k); return { vec: k }; } q.drevo = Math.max(0, q.drevo - 2); }, zavri(s, p, q, ok) { if (ok) { q.kam = null; q.co = null; q.cek = 60; q.spi = 0; S.pamatuj(q, 'hrozil', p); S.pripad(s, 'hrozba', p, q, .85, []); } }, podupej(s, p, q) { const d = S.dumOf(s, q); if (d) { d.ur = Math.max(0, d.ur - .15); s.zmena.add(d); } }, otrava(s, p, q, ok) { if (ok) { if (Z.onemocni(s, q, .3, null, 1) && S.rnd(s) < .3) { S.pamatuj(q, 'napadl', p); S.pripad(s, 'napadeni', p, q, .5, []); } } else { S.pamatuj(q, 'napadl', p); S.pripad(s, 'napadeni', p, q, .8, []); } }, donut(s, p, q, ok) { if (ok) { p.drevo += 2; p.jidlo += Math.min(2, q.jidlo); q.jidlo = Math.max(0, q.jidlo - 2); moc(p, .03); S.pamatuj(q, 'hrozil', p); } },
  toulej(s, p) { const x = Math.max(3, Math.min(105, p.x + (S.rnd(s) - .5) * 44)), y = Math.max(3, Math.min(75, p.y + (S.rnd(s) - .5) * 34)); if (S.jdi(s, p, x, y, null, 60)) { p.toul = S.den(s); for (const i of p.rodic || []) pocit(S.cl(s, i), 'strach', .6); } }, dest(s, p) { O.prej(s, p.id, 'dest', .35, 2, [p.jm, p.look.z, p.id]); }, kult(s, p) { for (const x of L_(s, p)) if (at(x, 'duchovno') > 60) { S.zmen(x, p, .1); pouto(x, 'vzor', p); } }, duchy(s, p) { const h = S.kus(s, s.hroby); if (h && s.zver.filter((z) => z.typ === 'duch').length < 8) s.zver.push({ id: ++s.cid, typ: 'duch', maj: 0, x: Math.max(.5, Math.min(107, p.x + 1)), y: Math.max(.5, Math.min(77, p.y)), dir: 1, do: S.den(s) + 1 }); for (const x of L_(s, p)) if (at(x, 'bazlivost') > 55) pocit(x, 'strach', .5); }, kletba(s, p, q, ok) { if (ok) q.at[AI.stesti] = c100(q.at[AI.stesti] - 6); if (S.rnd(s) < .1) Z.onemocni(s, q, .2); },
};
export const DEJE = Object.keys(F);

/* ---------- každý den ---------- */
export function novyDen(s) {
  const D = S.den(s), nem = s.lide.some((p) => p.nem?.sila > .3), cizi = s.lide.some((p) => ['kupec', 'lupic', 'vyberci'].includes(p.role)), o = S.obdobi(s), duch = s.zver.some((z) => z.typ === 'duch'), hori = s.domy.some((d) => d.hori > s.t - DEN * 2), hrob = s.hroby.length && D - (s.hrobu?.[1] ?? -9) < 2; if ((s.hrobu?.[0] ?? 0) !== s.hroby.length) s.hrobu = [s.hroby.length, D];
  const boj = { tma: S.temno(s) && s.nast.tma === 1 || s.tmaDo > s.t, bourka: s.strhlo === D, ohen_: hori, davy: s.lide.length > 45, cizich: cizi, nemoci_: nem, smrti: hrob, duchu: duch, zimy: o === 3, mlhy: s.mlha, zvirat: s.zver.length > 25, krve: !!s.poc.zabito };
  for (const p of s.lide.slice()) {
    if (!['osadnik', 'dite'].includes(p.role) || !p.at) continue; for (const k in p.cit) { p.cit[k] = Math.round(p.cit[k] * (k === 'smutek' || k === 'vztek' ? 58 + at(p, 'pomstychtivost') * .2 : 55)) / 100; if (p.cit[k] < .1) delete p.cit[k]; } p.cinN = 0;
    if (p.hlad) pocit(p, 'vztek', .2); if (p.nem?.sila > .3) pocit(p, 'unava', .3); for (const k of strachyP(p)) if (boj[k] || k === 'hladu' && p.role === 'osadnik' && p.jidlo < 4 || k === 'samoty' && Object.keys(p.vz).length < 2) { if (S.rnd(s) < .5) pocit(p, 'strach', .3 + at(p, 'bazlivost') / 300); }
    const z = zalibyP(p); if (S.rnd(s) < .3) { if (z.obdobi === o || (z.pocasi === 1 ? s.dest : z.pocasi === 2 ? s.mlha : !s.dest)) pocit(p, 'radost', .25); } const u = S.rnd(s); if (u < .05) pocit(p, 'nuda', .4); else if (u < .08 && at(p, 'samota') < 45 && pocetV(p, .2) < 2) pocit(p, 'osameni', .5); else if (u < .1) pocit(p, 'zvedavost', .4);
    if (p.skrys && p.jidlo < 2) { p.jidlo += p.skrys; p.skrys = 0; } if (p.toul !== undefined && D > p.toul) { delete p.toul; S.zapis(s, 'toulka', { x: p }, 2); } if (p.pou) p.pou = p.pou.filter((v) => s.idx.has(v.q)); if (p.sen && senKolik(s, p) >= 1) splnSen(s, p); else if (p.sen && D - p.sen.od > 90 && S.rnd(s) < .05) novySen(s, p);
    if (p.pt && !s.party.some((P) => P.id === p.pt && P.kdo.includes(p.id))) p.pt = 0;
  }
  partyDen(s, D);
}
// Názor trochu hýbe hlasováním. Nikdy sám nerozhodne.
const HLAS = { limit: 'sdileni', sypka: 'sdileni', straz: 'vedeni', rozhodci: 'tresty', nahrada: 'tresty', vyhnat: 'tresty', bojkot: 'tresty', nacelnik: 'vedeni', stavba: 'zmena', spolecne: 'sdileni', pomsta: 'sila', mir: 'sliby', dilo: 'majetek', zrusit: 'zmena', volnost: 'riziko', detiHra: 'prace_' };
export const hlas = (p, typ) => (HLAS[typ] ? nazor(p, HLAS[typ]) * (typ === 'detiHra' ? -.07 : .07) : 0);

/* ---------- hráč ---------- */
export function hrac(s, a, p, q) {
  const D = S.den(s); switch (a.typ) {
    case 'cin': { if (!ma(CIN_D, a.k)) return { ok: false }; const c = CIN_D[a.k]; if (c.s) q = null; if (!jdeCin(s, p, a.k, q)) return { ok: false, nejde: 1 }; if (p.cinH?.[0] !== D) p.cinH = [D]; const z = a.k + (q ? q.id : ''); if (p.cinH.includes(z)) return { ok: false, uz: 1 }; p.cek = 0; p.spi = 0; if (!jdiNa(s, p, a.k, q, 14)) return { ok: false }; p.cinH.push(z); return { ok: true, jde: 1 }; }
    case 'odloz': return { ok: vezmiVs(p, a.k) }; case 'dejVs': { if (!q || q === p || !['osadnik', 'dite'].includes(q.role) || !(p.vs || []).includes(a.k) || !dejVs(s, q, a.k)) return { ok: false }; vezmiVs(p, a.k); S.zmen(q, p, .14); pocit(q, 'radost', .5); return { ok: true }; }
    case 'jinySen': if (p.senDen === D) return { ok: false, uz: 1 }; p.senDen = D; novySen(s, p); return { ok: true };
  } return null;
}

/* ---------- zásahy ---------- */
export function spust(s, typ) {
  const L = s.lide.filter((p) => ['osadnik', 'dite'].includes(p.role) && p.at), uz = { mx: s.stred.x, my: s.stred.y }, vsem = (f) => L.forEach(f); if (!L.length) return ['obrat', 'stejni', 'prohodP', 'extremy', 'novePovahy', 'radostVsem', 'vztekVsem', 'panika', 'smutekVsem', 'nudaVsem', 'snySplnene', 'noveSny', 'partyVsude', 'bezPart', 'veciVsem', 'veciProhod', 'silenyDen', 'prezdivkyV', 'shodaV', 'hadkaV'].includes(typ) ? false : null; const CV = { radostVsem: 'radost', vztekVsem: 'vztek', panika: 'strach', smutekVsem: 'smutek', nudaVsem: 'nuda' }, cit = ma(CV, typ) ? CV[typ] : null;
  if (cit) vsem((p) => { p.cit = {}; pocit(p, cit, 1); }); else switch (typ) {
    case 'obrat': vsem(obrat); break; case 'stejni': { const v = S.kus(s, L); vsem((p) => { p.at = v.at.slice(); p.ry = v.ry.slice(); p.naz = v.naz.slice(); }); break; }
    case 'prohodP': { if (L.length < 2) return false; const V = L.map((p) => [p.at, p.ry, p.naz]); L.forEach((p, i) => { [p.at, p.ry, p.naz] = V[(i + 1) % V.length]; }); break; } case 'extremy': vsem(vyhrot); break; case 'novePovahy': vsem((p) => novaPovaha(s, p, { sul: 1 + Math.floor(S.rnd(s) * 999), nech: 1 })); break;
    case 'snySplnene': vsem((p) => { p.senu = (p.senu || 0) + 1; pocit(p, 'radost', 1); novySen(s, p); }); break; case 'noveSny': vsem((p) => novySen(s, p)); break;
    case 'partyVsude': { let n = 0; for (let i = 0; i < 6; i++) { const p = S.kus(s, L.filter((q) => !q.pt)); if (p && zalozPartu(s, p)) n++; } vsem((p) => { if (p.pt || p.id === s.ja) return; const P = S.kus(s, s.party.filter((r) => !!r.deti === (p.role === 'dite'))); if (doParty(s, P, p)) n++; }); if (!n) return false; break; }
    case 'bezPart': if (!s.party.length) return false; s.party = []; vsem((p) => { p.pt = 0; }); break; case 'veciVsem': vsem((p) => { for (let i = 0; i < 9; i++) if (dejVs(s, p, S.kus(s, VECU))) break; }); break; case 'veciProhod': { if (L.length < 2) return false; const V = L.map((p) => p.vs || []); L.forEach((p, i) => { p.vs = V[(i + 1) % V.length]; }); break; }
    case 'silenyDen': s.silene = S.den(s); break; case 'prezdivkyV': vsem((p) => { p.prz = 'dana' + Math.floor(S.rnd(s) * 10); }); break; case 'shodaV': { const v = S.kus(s, L).naz; vsem((p) => { p.naz = v.slice(); }); break; } case 'hadkaV': vsem((p) => { const z = S.rnd(s) < .5 ? 1 : -1; p.naz = p.naz.map((_, i) => z * (i % 2 ? 90 : -90)); }); break;
    default: return null;
  } S.zapis(s, typ, uz, 5); return true;
}
const obrat = (p) => { p.at = p.at.map((v) => 100 - v); p.ry = p.ry.map((k) => PROTI[k]).filter((k, i, a) => k && a.indexOf(k) === i); }, vyhrot = (p) => { p.at = p.at.map((v) => (v >= 50 ? Math.min(100, 80 + v / 5) : v / 5) | 0); };
export function kouzlo(s, p, k) {
  if (!['osadnik', 'dite'].includes(p.role) || !p.at) return null; switch (k) {
    case 'povahaN': novaPovaha(s, p, { sul: 1 + Math.floor(S.rnd(s) * 999), nech: 1 }); return true; case 'obrat': obrat(p); return true; case 'vyhrotit': vyhrot(p); return true; case 'rozveselit': p.cit = {}; pocit(p, 'radost', 1); return true; case 'nastvat': p.cit = {}; pocit(p, 'vztek', 1); return true; case 'vydesit': p.cit = {}; pocit(p, 'strach', 1); return true;
    case 'sen': return splnSen(s, p); case 'vec': { const L = VECU.filter((v) => !(p.vs || []).includes(v)); return dejVs(s, p, S.kus(s, L)); } case 'prezdivka': prezdivka(s, p); return true;
  } return null;
}

/* ---------- uložené hry ---------- */
export function dopln(s) { s.party ||= []; for (const p of s.lide) if (!p.at) novaPovaha(s, p); }
export function oprav(s) {
  const L = new Map(s.lide.map((p) => [p.id, p])), obj = (o) => o && typeof o === 'object' && !Array.isArray(o); s.party = (Array.isArray(s.party) ? s.party : []).filter((P) => obj(P) && ma(PARTY, P.typ) && Array.isArray(P.kdo) && Number.isFinite(P.id) && Number.isFinite(P.od) && P.a >= 0 && P.a < 16 && P.b >= 0 && P.b < 16); const PI = new Set(s.party.map((P) => P.id)); if (s.cinDen !== undefined && !(Array.isArray(s.cinDen) && s.cinDen.every(Number.isFinite))) delete s.cinDen; if (s.hrobu !== undefined && !(Array.isArray(s.hrobu) && s.hrobu.every(Number.isFinite))) delete s.hrobu;
  const pocty = (o, K) => { const r = {}; for (const k in o) if (K(k) && Number.isFinite(o[k])) r[k] = o[k]; return r; }; for (const p of s.lide) {
    if (p.at !== undefined && !(Array.isArray(p.at) && p.at.length === ATR.length && p.at.every((v) => v >= 0 && v <= 100)) || p.at && (!Array.isArray(p.ry) || !Array.isArray(p.naz) || p.naz.length !== NAZORY.length || !p.naz.every(Number.isFinite))) { delete p.at; delete p.ry; delete p.naz; } if (p.ry) { const R = p.ry.filter((k, i) => ma(RYSY, k) && p.ry.indexOf(k) === i).slice(0, RYS_MAX); p.ry = R; }
    if (p.vs !== undefined) p.vs = Array.isArray(p.vs) ? p.vs.filter((k, i) => ma(VECI, k) && p.vs.indexOf(k) === i).slice(0, VEC_MAX) : []; if (p.cit !== undefined) p.cit = obj(p.cit) ? pocty(p.cit, (k) => ma(CITY, k)) : {}; for (const k in p.cit) p.cit[k] = cl01(p.cit[k]); if (p.sen !== undefined && !(obj(p.sen) && ma(SEN, p.sen.k) && Number.isFinite(p.sen.od))) delete p.sen; if (p.pou !== undefined) p.pou = Array.isArray(p.pou) ? p.pou.filter((v) => obj(v) && ma(POUTA, v.k) && L.has(v.q)).slice(0, 8) : []; if (p.cn !== undefined) p.cn = obj(p.cn) ? pocty(p.cn, (k) => ma(CINY, k)) : {}; if (p.cg !== undefined) p.cg = obj(p.cg) ? pocty(p.cg, (k) => ma(SKUPINY, k)) : {}; if (p.pt && !PI.has(p.pt)) p.pt = 0;
    if (p.nal !== undefined && !(obj(p.nal) && ma(CINY, p.nal.k) && Number.isFinite(p.nal.t) && (!p.nal.j || Array.isArray(p.nal.j) && typeof p.nal.j[0] === 'string') && (!p.nal.c || ma(CITY, p.nal.c)))) delete p.nal; if (p.prz !== undefined && !(typeof p.prz === 'string' && (/^dana\d$/.test(p.prz) || ma(SKUPINY, p.prz.slice(0, -1)) && /[01]$/.test(p.prz)))) delete p.prz; if (p.cinH !== undefined && !Array.isArray(p.cinH)) delete p.cinH; if (p.skrys !== undefined && !(p.skrys >= 0)) delete p.skrys; if (p.co?.typ === 'cin' && !ma(CINY, p.co.k)) { p.co = null; p.kam = null; }
    if (p.at && !p.sen) p.sen = { k: 'klid', od: 0 };
  }
  for (const P of s.party) P.kdo = P.kdo.filter((i, j) => L.get(i)?.pt === P.id && P.kdo.indexOf(i) === j);
}
