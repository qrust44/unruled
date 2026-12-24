// Unruled – svět za obzorem: okolní osady s vlastním životem, výpravy, poselstva a příběh hráčovy postavy.
// Naše osada nikoho nemá, kdo by za ni mluvil. Jak se na nás jinde dívají, vzniká z toho, co udělali jednotliví lidé.
import * as S from './sim.js';
import * as Z from './zivot.js';
import * as O from './osudy.js';
import * as C from './ciny.js';
import * as PR from './prihody.js';
import { MW, MH, volno, vedle } from './krajina.js';
import { ATR, VECU } from './povahy.js';
import { ZBOZI, NADANI } from './veci.js';
const AI = Object.fromEntries(ATR.map((k, i) => [k, i])), c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : Math.round(x * 100) / 100), c1 = (x) => (x < -1 ? -1 : x > 1 ? 1 : x), ma = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), obj = (o) => o && typeof o === 'object' && !Array.isArray(o);
export const OSAD = 8, JMEN = ['Tarn', 'Velmo', 'Isk', 'Orba', 'Lunden', 'Mirava', 'Keld', 'Sorrel', 'Vesk', 'Halma', 'Ostra', 'Imbra', 'Kaveh', 'Norrin', 'Zelva', 'Akari', 'Dovra', 'Pellin', 'Selka', 'Toran', 'Ylva', 'Bresno', 'Fenwick', 'Oruk', 'Lipka', 'Marrow', 'Talin'];
// Jak se kde žije. Je to popis, ne známka; kde se tak žije, tam to může vyjít i nevyjít.
export const ZPUSOBU = 14, ZB = ['jidlo', 'drevo', ...ZBOZI];
// Proč se vydat na cestu: ikona, barva, které vlastnosti pomůžou, základní šance, kolik to stojí jídla, d = jen dospělí.
export const UCELY = {
  obchod: ['vymena', 'dar', 'vyrecnost hromadeni', 72, 5], navsteva: ['lide', 'mluv', 'vyrecnost pohodli', 78, 0], uceni: ['kniha', 'klid', 'bystrost zvedavost', 66, 0], dar: ['dar', 'dar', 'velkorysost', 90, 4], slavnost: ['nota', 'zabava', 'hravost humor', 80, 0], pozvat: ['dvere', 'mluv', 'vyrecnost krasa', 52, 0],
  pomoc: ['ruce', 'dar', 'soucit pracovitost', 72, 3], smir: ['svitek', 'klid', 'trpelivost vyrecnost', 55, 3], krast: ['pytel', 'zle', 'tajemnost -svedomi', 48, 0], hrozit: ['mece', 'zle', 'dravost sebejistota', 45, 0, 1], pruzkum: ['lupa', 'svet', 'zvedavost vydrz', 74, 0],
};
// Poselstva odjinud. Odpovědi: a = vyhovět, n = odmítnout, třetí možnost má jen něco.
export const POSLU = { pozvani: ['nota', 'zabava', ['jit', 'ne']], prosba: ['jidlo', 'dar', ['dat', 'ne']], vymena: ['vymena', 'dar', ['menit', 'ne']], stiznost: ['vztek', 'zle', ['vratit', 'zaprit', 'ne']], hrozba: ['mece', 'zle', ['zaplatit', 'smlouvat', 'ne']], mir: ['svitek', 'klid', ['prijmout', 'ne']] };
export const UDAL = ['uroda', 'neuroda', 'nemoc', 'slavnost', 'hadka', 'pozar', 'prirustek', 'odchod', 'stavba', 'zmena', 'spor', 'smireni', 'rozkol', 'zanik', 'vznik'];
const STAVU = { neuroda: 9, nemoc: 8, slavnost: 4, hadka: 6, pozar: 7 };

/* ---------- osady ---------- */
export const osada = (s, id) => s.okoli?.o.find((o) => o.id === id) || null, zname = (s) => (s.okoli?.o || []).filter((o) => o.zn);
export const vyprava = (s, p) => (p && s.okoli?.v.find((v) => v.kdo.includes(p.id))) || null;
export const vztahO = (o, d) => { if (o) o.vz = Math.round(c1(o.vz + d) * 1000) / 1000; };
const vzO = vztahO;
function nova(s, r, o = {}) { const J = JMEN.filter((k) => !s.okoli.o.some((q) => q.jm === k)), i = ++s.okoli.n; return { id: i, jm: J[Math.floor(r() * J.length)] || 'Osada ' + i, kr: Math.floor(r() * 12), zp: Math.floor(r() * ZPUSOBU), n: 6 + Math.floor(r() * 30), bl: Math.round((.3 + r() * .5) * 100) / 100, zb: ZB[Math.floor(r() * ZB.length)], vz: Math.round((r() - .5) * 30) / 100, dal: 1 + Math.floor(r() * 3), uh: 0, zn: 0, st: null, pr: [], cs: 0, cesta: 0, ...o }; }
// Úhel, kde je mezi osadami nejvíc místa, ať na mapě neleží přes sebe.
const volnyUhel = (s, r) => { let b = 0, bv = -1; for (let i = 0; i < 24; i++) { const a = (i + r() * .6) / 24 * 6.283, v = Math.min(9, ...s.okoli.o.map((o) => Math.abs(Math.atan2(Math.sin(a - o.uh), Math.cos(a - o.uh))))); if (v > bv) { bv = v; b = a; } } return Math.round(b * 100) / 100; };
export function dopln(s) {
  if (s.okoli) return; let x = (s.seed ^ 0x2f6e2b1) >>> 0; const r = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; r(); r(); s.okoli = { o: [], v: [], n: 0 };
  for (let i = 0; i < 6; i++) { const o = nova(s, r); o.uh = Math.round((i + r() * .5) / 6 * 628) / 100; o.dal = 1 + i % 3; o.zn = i < 2 ? 1 : 0; s.okoli.o.push(o); }
}

/* ---------- výpravy ---------- */
export const cena = (uc) => UCELY[uc][4];
const kolik = (p) => ({ jidlo: p.jidlo, drevo: p.drevo });
export function smi(s, p, uc, o) {
  if (!p || !ma(UCELY, uc) || p.pryc || p.vyr || !['osadnik', 'dite'].includes(p.role) || vyprava(s, p)) return false; if (UCELY[uc][5] && p.role === 'dite') return false; if (uc === 'pruzkum') return true; if (!o || !o.zn) return false;
  if (kolik(p).jidlo < cena(uc) + (p.role === 'dite' ? 0 : 1)) return false; return uc === 'slavnost' ? o.st?.k === 'slavnost' : uc === 'pomoc' ? !!o.st && o.st.k !== 'slavnost' : uc === 'smir' ? o.vz < -.05 : true;
}
export const sance = (p, uc, o, n = 1) => { const [, , w, z] = UCELY[uc]; let v = 0; const W = w.split(' '); for (const q of W) { const m = q[0] === '-' ? -1 : 1; v += m * (C.at(p, m < 0 ? q.slice(1) : q) - 50); } return Math.max(.05, Math.min(.95, z / 100 + v / W.length / 160 + (o && !['krast', 'hrozit'].includes(uc) ? o.vz * .25 : 0) + (n - 1) * .04)); };
// Kdo by šel s sebou: má tě rád, není na cestě a nic ho netrápí.
export const jdeS = (s, p, q) => !!q && q !== p && !q.pryc && !q.vyr && ['osadnik', 'dite'].includes(q.role) && !(q.nem?.sila > .4) && (S.vztah(q, p) > .3 || q.par === p.id || q.rodic?.includes(p.id));
export function vyraz(s, p, o, uc, L = []) {
  o = uc === 'pruzkum' ? null : o; if (!s.nast.okoli || !smi(s, p, uc, o) || s.okoli.v.length > 11) return { ok: false };
  const K = [p, ...new Set(L)].filter((q, i) => !i || jdeS(s, p, q) && !(UCELY[uc][5] && q.role === 'dite') && !vyprava(s, q)).slice(0, 4), v = { id: ++s.cid, kdo: K.map((q) => q.id), o: o ? o.id : 0, uc, od: S.den(s), stav: 'jde', do: 0, dal: o ? o.dal : 2, uh: o ? o.uh : Math.round(S.rnd(s) * 628) / 100, ok: 0 };
  p.jidlo -= cena(uc); s.okoli.v.push(v); S.zapis(s, o ? 'vypD' : 'vypDN', { x: p, uc, ...(o ? { o: o.jm } : {}), n: K.length }, p.id === s.ja ? 4 : 2); for (const q of K) { q.vyr = v.id; q.spi = 0; q.cek = 0; q.co = null; q.kam = null; if (q.id === s.ja) s.karty = []; jdiPryc(s, q, v); } return { ok: true, v };
}
function jdiPryc(s, p, v) { const pr = Math.cos(v.uh) > 0; for (const x of pr ? [MW - .6, .6] : [.6, MW - .6]) for (const d of [0, 5, -5, 12, -12]) { const y = p.y + d; if (y > 1 && y < MH - 1 && volno(s.k, x | 0, y | 0) && S.jdi(s, p, x, y, { typ: 'vyrazi' })) return; } odesel(s, p); }
// Došel na kraj mapy. Od teď je na cestě: zůstává v seznamu lidí, ale nic mimo tenhle soubor s ním nehýbe.
export function odesel(s, p) { const v = vyprava(s, p); if (!v) { delete p.vyr; return; } delete p.vyr; p.pryc = v.id; p.x = p.y = .5; p.co = p.kam = null; p.cek = p.spi = p.jde = 0; if (!v.do) v.do = S.den(s) + v.dal; }
function domu(s, p, v) {
  delete p.pryc; delete p.vyr; if (!s.idx.has(p.id)) return; const x = Math.cos(v?.uh ?? 0) > 0 ? MW - 2 : 1; let y = Math.floor(s.stred.y); for (let i = 0; i < 40 && !volno(s.k, x, y); i++) y = 4 + Math.floor(S.rnd(s) * (MH - 8)); const m = volno(s.k, x, y) ? [x + .5, y + .5] : vedle(s.k, s.stred.x, s.stred.y + 3, 20) || [s.stred.x, s.stred.y + 3];
  p.x = m[0]; p.y = m[1]; p.co = p.kam = null; p.cek = 2; p.spi = 0; const d = s.didx.get(p.dum || p.doma); if (d) S.jdi(s, p, ...S.dvere(d)); else S.jdi(s, p, s.stred.x + 1, s.stred.y + 3);
}
export function zrus(s, p) { const v = vyprava(s, p); if (!v || p.pryc) return false; v.kdo = v.kdo.filter((i) => i !== p.id); delete p.vyr; p.co = p.kam = null; p.cek = 2; uklidV(s); return true; }
// Kdo na cestě umře, odejde nebo zmizí, z výpravy vypadne hned.
export function vypadl(s, p) { if (!p.pryc && !p.vyr) return; const v = vyprava(s, p); if (v) v.kdo = v.kdo.filter((i) => i !== p.id); if (p.pryc) { const x = p.x < 1 && Math.cos(v?.uh ?? 0) > 0 ? MW - 1.5 : .5; let y = Math.floor(s.stred.y); for (let i = 0; i < MH && !volno(s.k, x | 0, y); i++) y = (y + 1) % MH; p.x = x; p.y = y + .5; } delete p.pryc; delete p.vyr; if (s.okoli) uklidV(s); }
const uklidV = (s) => { s.okoli.v = s.okoli.v.filter((v) => v.kdo.length); };
// Jak dopadl účel cesty.
export function vCili(s, v, uc = v.uc) {
  const o = osada(s, v.o), L = v.kdo.map((i) => S.cl(s, i)).filter(Boolean), p = L[0]; v.uc = uc; v.stav = 'zpet'; v.do = S.den(s) + v.dal; if (!p) return null; const dosp = L.filter((q) => q.role === 'osadnik'), ok = S.rnd(s) < sance(p, uc, o, L.length), r = { uc, ok: ok ? 1 : 0, o: o?.jm || '' }; v.ok = r.ok; v.vy = r;
  const cit = (k) => L.forEach((q) => C.pocit(q, k, .6)), rana = (n) => { const q = S.kus(s, dosp); if (q && S.rnd(s) < n) { Z.onemocni(s, q, .24, 'rana'); r.rana = 1; } }, vec = () => { const k = S.kus(s, VECU); if (C.dejVs(s, p, k)) r.ve = k; };
  if (!o && uc !== 'pruzkum') { r.ok = v.ok = 0; return r; } if (o) for (const q of L) q.byl = [...new Set([...(q.byl || []), o.id])].slice(-12);
  switch (uc) {
    case 'obchod': if (ok) { o.cs++; vzO(o, .07); if (o.zb === 'jidlo') p.jidlo += 11; else if (o.zb === 'drevo') p.drevo += 11; else O.dejVec(p, o.zb, 1 + Math.floor(S.rnd(s) * 2)); r.zb = o.zb; if (S.rnd(s) < .3) vec(); cit('radost'); if (o.cs >= 3 && !o.cesta) { o.cesta = 1; o.dal = Math.max(1, o.dal - 1); S.zapis(s, 'stezka', { o: o.jm }, 4); } } else { p.jidlo += 3; cit('stesk'); } break;
    case 'navsteva': vzO(o, ok ? .09 : -.02); cit(ok ? 'nadseni' : 'nuda'); if (ok) o.bl = c01(o.bl + .01); break;
    case 'uceni': if (ok) { if (p.role === 'osadnik') { const k = S.kus(s, NADANI); O.umi(p, k, 3); r.um = k; } p.at[AI.bystrost] = Math.min(100, p.at[AI.bystrost] + 3); vzO(o, .03); cit('uzas'); } else cit('stud'); break;
    case 'dar': o.bl = c01(o.bl + .03); vzO(o, ok ? .2 : .06); cit(ok ? 'radost' : 'zmatek'); break;
    case 'slavnost': vzO(o, .08); if (ok) { cit('pobaveni'); L.forEach((q) => L.forEach((x) => S.zmen(q, x, .08))); dosp.forEach((q) => { if (S.rnd(s) < .3) C.stav(s, q, 'kocovina'); }); } else cit('unava'); break;
    case 'pozvat': if (ok && o.n > 4) { const n = 1 + Math.floor(S.rnd(s) * Math.min(3, o.n / 5)); const pr = S.den(s); if (Z.prijdou(s, n)) { o.n -= n; r.n = n; s.lide.forEach((q) => { if (q.prisel === pr && q.puv === undefined && q.role === 'osadnik') { q.puv = o.id; S.zmen(q, p, .25); } }); } else r.ok = v.ok = 0; } else { r.ok = v.ok = 0; vzO(o, -.02); } break;
    case 'pomoc': if (ok) { vzO(o, .28); o.bl = c01(o.bl + .12); if (o.st) o.st = null; cit('pycha'); } else { vzO(o, .08); cit('unava'); if (o.st?.k === 'nemoc' && s.nast.nemoci && dosp.length && S.rnd(s) < .4) { Z.onemocni(s, S.kus(s, dosp), .22, 'horecka'); r.nem = 1; } } break;
    case 'smir': vzO(o, ok ? .4 : -.04); cit(ok ? 'uleva' : 'stesk'); break;
    case 'krast': if (ok) { p.jidlo += 7; vec(); vzO(o, -.05); o.bl = c01(o.bl - .05); o.krad = 1; cit('nervozita'); } else { vzO(o, -.35); cit('strach'); if (p.role === 'osadnik') rana(.35); } break;
    case 'hrozit': if (ok) { p.jidlo += 8; vzO(o, -.3); p.moc = c01((p.moc || 0) + .08); o.bl = c01(o.bl - .06); cit('pycha'); } else { vzO(o, -.38); rana(.4); cit('vztek'); } break;
    case 'pruzkum': { const N = s.okoli.o.filter((q) => !q.zn).sort((a, b) => a.dal - b.dal)[0]; if (ok && N) { N.zn = 1; r.nov = N.jm; vzO(N, .04); v.o = N.id; r.o = N.jm; } else if (ok) vec(); cit(ok ? 'uzas' : 'unava'); break; }
  } return r;
}
function navrat(s, v) {
  const L = v.kdo.map((i) => S.cl(s, i)).filter(Boolean), o = osada(s, v.o), r = v.vy || { uc: v.uc, ok: 0 }; for (const a of L) { a.vp = (a.vp || 0) + 1; for (const b of L) if (a !== b) S.zmen(a, b, .1); }
  for (const p of L) { const sam = p.role === 'osadnik' && p.id !== s.ja && !p.par && !Z.deti(s, p).some((c) => c.role === 'dite'); if (o && sam && o.vz > -.3 && p.vi < .34 && S.rnd(s) < .2) { S.zapis(s, 'zustalTam', { x: p, o: o.jm }, 4); o.n++; s.poc.odesel++; delete p.pryc; Z.osir(s, p, false); S.uklid(s, p); S.odstran(s, p); } else domu(s, p, v); }
  const p = L.find((q) => s.idx.has(q.id)); if (p) S.zapis(s, 'vypZ', { x: L.some((q) => q.id === s.ja) ? S.ja(s) || p : p, uc: r.uc, vyO: r.ok, o: r.o || o?.jm || '', ...(r.nov ? { nov: 1 } : {}) }, L.some((q) => q.id === s.ja) ? 5 : 2); s.okoli.v = s.okoli.v.filter((q) => q !== v);
}
// Co by koho z lidí táhlo na cestu.
function napad(s, p) {
  const V = [], a = (k) => C.at(p, k), sc = (u, uc, o) => { if (smi(s, p, uc, o)) V.push([u + S.rnd(s) * .5, uc, o]); }; sc((a('zvedavost') + a('vydrz')) / 200 - .1, 'pruzkum', null);
  for (const o of zname(s)) { const z = o.vz * .25 + (p.puv === o.id ? .3 : 0) - o.dal * .06; sc((a('hromadeni') + a('vyrecnost')) / 220 + z, 'obchod', o); sc((100 - a('samota')) / 170 + z, 'navsteva', o); sc((a('bystrost') + a('zvedavost')) / 260 + z, 'uceni', o); sc(a('velkorysost') / 190 + z - .1, 'dar', o); sc(a('hravost') / 130 + z, 'slavnost', o); sc(a('soucit') / 140 + z, 'pomoc', o); sc(a('trpelivost') / 170 - o.vz * .4, 'smir', o); sc(a('vudcovstvi') / 240 + z, 'pozvat', o); if (p.po < .4) sc((100 - a('svedomi')) / 190 - o.vz * .2, 'krast', o); if (p.po < .45 && p.od > .6) sc(a('dravost') / 200 - o.vz * .2, 'hrozit', o); }
  return V.sort((x, y) => y[0] - x[0])[0] || null;
}
export function vyslat(s, p) { const n = napad(s, p); if (!n) return false; const L = S.osad(s).concat(s.lide.filter((q) => q.role === 'dite')).filter((q) => q.id !== s.ja && jdeS(s, p, q) && S.rnd(s) < .35).slice(0, 2); return vyraz(s, p, n[2], n[1], L).ok; }

/* ---------- každý den ---------- */
function ud(s, o, k, x = '') { o.pr.push([S.den(s), k, x]); if (o.pr.length > 7) o.pr.shift(); if (STAVU[k]) o.st = { k, do: S.den(s) + STAVU[k] }; if (o.zn && ['nemoc', 'slavnost', 'pozar', 'zmena', 'rozkol', 'zanik', 'spor', 'hadka'].includes(k)) S.zapis(s, 'osada', { o: o.jm, ud: k, o2: x }, ['zanik', 'rozkol'].includes(k) ? 4 : 1); }
function zivot(s, o, D) {
  if (o.st && o.st.do <= D) o.st = null; o.vz = Math.round(o.vz * 9970) / 10000; const u = S.rnd(s), r = () => S.rnd(s); if (r() > [0, .05, .13][s.nast.okoli]) return;
  if (u < .13) { o.bl = c01(o.bl + .1); ud(s, o, 'uroda'); } else if (u < .22) { o.bl = c01(o.bl - .12); ud(s, o, 'neuroda'); } else if (u < .3) { if (s.nast.nemoci) { o.n = Math.max(1, o.n - 1 - Math.floor(r() * 4)); ud(s, o, 'nemoc'); } } else if (u < .4) ud(s, o, 'slavnost'); else if (u < .48) { o.bl = c01(o.bl - .05); ud(s, o, 'hadka'); if (r() < .3) uprchlici(s, o); } else if (u < .53) { o.bl = c01(o.bl - .15); ud(s, o, 'pozar'); if (r() < .4) uprchlici(s, o); }
  else if (u < .68) { o.n = Math.min(90, o.n + 2 + Math.floor(o.bl * 4)); ud(s, o, 'prirustek'); } else if (u < .75) { o.n = Math.max(1, o.n - 1 - Math.floor((1 - o.bl) * 4)); ud(s, o, 'odchod'); } else if (u < .83) { o.bl = c01(o.bl + .05); ud(s, o, 'stavba'); } else if (u < .86) { o.zp = (o.zp + 1 + Math.floor(r() * (ZPUSOBU - 1))) % ZPUSOBU; ud(s, o, 'zmena'); }
  else { const q = S.kus(s, s.okoli.o.filter((x) => x !== o)); if (q) { const k = u < .93 ? 'spor' : 'smireni'; ud(s, o, k, q.jm); q.pr.push([D, k, o.jm]); if (q.pr.length > 7) q.pr.shift(); } }
  if (o.n > 34 && s.okoli.o.length < OSAD && r() < .2) { const q = nova(s, r, { n: Math.floor(o.n / 3), kr: o.kr, dal: 1 + Math.floor(r() * 3), zn: o.zn, vz: o.vz }); q.uh = volnyUhel(s, r); o.n -= q.n; s.okoli.o.push(q); ud(s, o, 'rozkol', q.jm); q.pr.push([D, 'vznik', o.jm]); }
  if (o.n < 3 && s.okoli.o.length > 3 && !s.okoli.v.some((v) => v.o === o.id)) { ud(s, o, 'zanik'); s.okoli.o = s.okoli.o.filter((q) => q !== o); if (s.karty.some((k) => k.o === o.id)) s.karty = s.karty.filter((k) => k.o !== o.id); }
}
function uprchlici(s, o) { const n = Math.min(3, o.n - 2), D = S.den(s); if (n < 1 || !o.zn || !Z.prijdou(s, n, 1)) return; o.n -= n; s.lide.forEach((q) => { if (q.prisel === D && q.puv === undefined && q.role === 'osadnik') q.puv = o.id; }); S.zapis(s, 'uprch', { o: o.jm, n }, 3); }
function poselK(s, o) { const r = S.rnd(s); if (o.vz < -.5 && s.nast.krev) return 'hrozba'; if (o.krad && r < .7) return 'stiznost'; if (o.st?.k === 'slavnost') return 'pozvani'; if (o.st || o.bl < .25) return 'prosba'; if (o.vz < -.15) return r < .5 ? 'mir' : 'stiznost'; return r < .8 ? 'vymena' : 'prosba'; }
export function posel(s, o, k = poselK(s, o)) {
  const J = S.ja(s); if (!ma(POSLU, k)) return false; if (k === 'stiznost') o.krad = 0; if (J && !J.pryc && !J.vyr && !s.autoHlas) { if (s.karty.some((q) => q.typ === 'posel')) return false; s.karty.push({ typ: 'posel', k, o: o.id, den: S.den(s) }); return true; }
  const p = S.kus(s, S.osad(s).filter((q) => q.id !== s.ja)); if (!p) return false; const dobr = p.po + p.dr + S.rnd(s) - p.ch * .6, V = POSLU[k][2]; odpovez(s, p, o, k, dobr > .9 && p.jidlo > 6 ? V[0] : V[V.length - 1]); return true;
}
// Odpověď je jen za toho, kdo ji dal. Jinde si ji ale spojí s celou osadou.
export function odpovez(s, p, o, k, v) {
  if (!ma(POSLU, k) || !POSLU[k][2].includes(v)) return { ok: false }; const plat = (n) => { if (p.jidlo < n) return false; p.jidlo -= n; return true; }, r = { ok: true, v }; const zle = () => { r.ok = false; return r; };
  switch (k + ' ' + v) {
    case 'pozvani jit': if (!vyraz(s, p, o, o.st?.k === 'slavnost' ? 'slavnost' : 'navsteva').ok) return zle(); vzO(o, .03); break; case 'pozvani ne': vzO(o, -.02); break; case 'prosba dat': if (!plat(5)) return zle(); vzO(o, .2); o.bl = c01(o.bl + .08); C.pocit(p, 'pycha', .4); break; case 'prosba ne': vzO(o, -.06); break;
    case 'vymena menit': if (!plat(5)) return zle(); if (o.zb === 'jidlo') p.jidlo += 9; else if (o.zb === 'drevo') p.drevo += 9; else O.dejVec(p, o.zb, 1); r.zb = o.zb; o.cs++; vzO(o, .06); break; case 'stiznost vratit': if (!plat(4)) return zle(); vzO(o, .22); break; case 'stiznost zaprit': if (S.rnd(s) < .3 + C.at(p, 'vyrecnost') / 250 - C.at(p, 'uprimnost') / 500) vzO(o, .04); else { vzO(o, -.18); r.ok = false; } break; case 'stiznost ne': vzO(o, -.12); break;
    case 'hrozba zaplatit': if (!plat(6)) return zle(); vzO(o, .12); s.vykupu = (s.vykupu || 0) + 1; break; case 'hrozba smlouvat': if (S.rnd(s) < .25 + C.at(p, 'vyrecnost') / 200) { vzO(o, .25); break; } r.ok = false; // smlouvání nevyšlo, bere se to jako odmítnutí
    case 'hrozba ne': vzO(o, -.05); if (!s.tabor && S.rnd(s) < .45 && S.lupiciPrijdou(s)) r.lup = 1; break; case 'mir prijmout': vzO(o, .3); break; case 'mir ne': vzO(o, -.1); break;
  } if (p.id !== s.ja || k !== 'pozvani') S.zapis(s, 'posel', { x: p, o: o.jm, po: k, od: v }, p.id === s.ja ? 3 : 2); return r;
}
export function krokKaret(s) { const J = S.ja(s); if (J && (J.pryc || J.vyr)) { const L = s.karty.filter((k) => k.typ === 'vcili' || k.typ === 'prihoda' && J.pryc); if (L.length !== s.karty.length) s.karty = L; } }
export function novyDen(s) {
  const D = S.den(s), K = s.okoli; for (const p of s.lide) if ((p.pryc || p.vyr) && !vyprava(s, p)) { if (p.pryc) domu(s, p, null); else delete p.vyr; }
  for (const v of K.v.slice()) {
    v.kdo = v.kdo.filter((i) => { const p = S.cl(s, i); if (!p || !['osadnik', 'dite'].includes(p.role)) { if (p) delete p.vyr; return false; } if (p.pryc) return true; if (p.id === s.ja && p.co?.typ !== 'vyrazi') { delete p.vyr; return false; } if (D > v.od) odesel(s, p); return true; }); if (!v.kdo.length) continue;
    const L = v.kdo.map((i) => S.cl(s, i)), J = L.find((p) => p.id === s.ja), p = J || L[0]; for (const q of L) if (q.pryc) { q.hlad = 0; q.zizen = 0; if (q.nem) q.nem.sila = Math.max(.05, q.nem.sila - .03); } if (!v.do) continue; if (v.o && !osada(s, v.o)) v.o = 0;
    if (v.stav === 'jde' && D >= v.do) { v.stav = 'tam'; v.tam = D; if (J && !s.autoHlas) { s.karty = s.karty.filter((k) => k.typ !== 'vcili'); s.karty.push({ typ: 'vcili', v: v.id, den: D }); continue; } }
    if (v.stav === 'tam') { if (!J || s.autoHlas || D > v.tam) { vCili(s, v); s.karty = s.karty.filter((k) => k.typ !== 'vcili' || k.v !== v.id); } continue; }
    if (v.stav === 'zpet' && D >= v.do) { navrat(s, v); continue; } if (p.pryc && s.nast.prihody && S.rnd(s) < (J ? .6 : .25)) PR.potkej(s, p);
  } uklidV(s); if (!s.nast.okoli) return;
  if (K.o.length < 6 && S.rnd(s) < .02) { const u = () => S.rnd(s), q = nova(s, u); q.uh = volnyUhel(s, u); q.pr.push([D, 'vznik', '']); K.o.push(q); } // prázdné místo v kraji časem někdo osídlí
  const zn = zname(s); for (const o of K.o.slice()) zivot(s, o, D); const L = S.osad(s), n = L.length;
  for (const p of L) if (p.puv === undefined && p.id !== s.ja) { const o = p.prisel >= D - 1 && D > 1 && S.rnd(s) < .5 ? S.kus(s, K.o.filter((q) => q.n > 6)) : null; p.puv = o ? o.id : 0; if (o) { o.n--; } } // odkud kdo přišel
  if (n > 3 && K.v.length < 1 + n / 10 && S.rnd(s) < [0, .09, .22][s.nast.okoli]) { const p = S.kus(s, L.filter((q) => q.id !== s.ja && !(q.nem?.sila > .3) && !q.vyr && q.dum)); if (p) vyslat(s, p); }
  if (D > 4 && n && zn.length && S.rnd(s) < [0, .045, .12][s.nast.okoli]) { const o = S.kus(s, zn.filter((q) => s.okoli.o.includes(q))); if (o) posel(s, o); }
}
// Kupec odněkud je. Kdo s ním mluví, dozví se o jeho osadě.
export function kupecOd(s, p) { if (!s.nast.okoli) return; const o = S.kus(s, s.okoli.o.filter((q) => q.vz > -.4)); if (o) { p.puv = o.id; if (!o.zn) { o.zn = 1; S.zapis(s, 'poznali', { o: o.jm }, 3); } } }
export const smena = (s, q) => vzO(osada(s, q.puv), .02);

/* ---------- karty hráče ---------- */
export function karta(s, k, volba) {
  const p = S.ja(s); if (!p) return { pryc: 1 }; if (k.typ === 'posel') { const o = osada(s, k.o); return o && ma(POSLU, k.k) && POSLU[k.k][2].includes(volba) ? { ok: true, posel: odpovez(s, p, o, k.k, volba) } : { pryc: 1 }; }
  const v = s.okoli.v.find((q) => q.id === k.v); if (!v || v.stav !== 'tam' || !v.kdo.includes(p.id)) return { pryc: 1 }; v.kdo = [p.id, ...v.kdo.filter((i) => i !== p.id)]; const o = osada(s, v.o); return { ok: true, cil: vCili(s, v, ma(UCELY, volba) && vCiliMoznosti(s, p, v).includes(volba) && (o || volba === 'pruzkum') ? volba : v.uc) };
}
export const vCiliMoznosti = (s, p, v) => { const o = osada(s, v.o); return [v.uc, ...(o ? ['navsteva', 'uceni', o.st?.k === 'slavnost' ? 'slavnost' : '', o.st && o.st.k !== 'slavnost' ? 'pomoc' : '', o.vz < -.05 ? 'smir' : '', 'krast', p.role === 'osadnik' ? 'hrozit' : ''] : [])].filter((k, i, A) => k && A.indexOf(k) === i); };
export function hrac(s, a, p) { switch (a.typ) { case 'vyraz': return vyraz(s, p, osada(s, a.o), a.uc, (Array.isArray(a.s) ? a.s : []).map((i) => S.cl(s, i)).filter(Boolean)); case 'zrusCestu': return { ok: zrus(s, p) }; } return null; }
export const ZASAHY6 = ['vypravaV', 'poselV', 'osadaV', 'vsechnyV', 'spratelV', 'znepratelV'];
export function zasah(s, k) {
  if (!ZASAHY6.includes(k)) return undefined; if (!s.nast.okoli) return false; const O_ = s.okoli.o, uz = { mx: s.stred.x, my: s.stred.y }; switch (k) {
    case 'vypravaV': { const p = S.kus(s, S.osad(s).filter((q) => q.id !== s.ja && !q.vyr)); return !!p && vyslat(s, p); } case 'poselV': { const o = S.kus(s, zname(s)); return !!o && posel(s, o); }
    case 'osadaV': { if (O_.length >= OSAD) return false; const r = () => S.rnd(s), q = nova(s, r, { zn: 1 }); q.uh = volnyUhel(s, r); q.pr.push([S.den(s), 'vznik', '']); O_.push(q); S.zapis(s, 'poznali', { o: q.jm, ...uz }, 4); return true; }
    case 'vsechnyV': { if (O_.every((o) => o.zn)) return false; O_.forEach((o) => { o.zn = 1; }); break; } case 'spratelV': O_.forEach((o) => vzO(o, .8)); break; case 'znepratelV': O_.forEach((o) => vzO(o, -.8)); break;
  } S.zapis(s, k, uz, 4); return true;
}

/* ---------- příběh postavy ---------- */
export function pribeh(s, e) { if (!s.ja || !['x', 'y', 'z'].some((k) => Array.isArray(e[k]) && e[k][2] === s.ja)) return; if (s.pribeh?.id !== s.ja) { const p = S.ja(s); s.pribeh = { id: s.ja, jm: p?.jm || '', z: p?.look?.z ? 1 : 0, od: S.den(s), L: [], n: {} }; } const P = s.pribeh; P.n[e.typ] = (P.n[e.typ] || 0) + 1; P.L.push({ ...e }); if (P.L.length > 220) { const i = P.L.findIndex((q) => q.v < 4); P.L.splice(i < 0 ? 0 : i, 1); } }

/* ---------- poškozená hra ---------- */
export function oprav(s) {
  if (s.nast && !Number.isInteger(s.nast.okoli)) delete s.nast.okoli; const cis = (o, ...K) => K.every((k) => Number.isFinite(o[k])), L = new Map(s.lide.map((p) => [p.id, p]));
  if (s.okoli !== undefined && !(obj(s.okoli) && Array.isArray(s.okoli.o) && Array.isArray(s.okoli.v))) delete s.okoli; if (s.okoli) {
    const K = s.okoli, id = new Set(); K.o = K.o.filter((o) => obj(o) && Number.isInteger(o.id) && o.id > 0 && !id.has(o.id) && typeof o.jm === 'string' && id.add(o.id)).slice(0, OSAD); K.n = Math.max(0, ...K.o.map((o) => o.id), Number.isInteger(K.n) ? K.n : 0); if (!K.o.length) delete s.okoli;
    for (const o of K.o) { const m = (k, a, b, z) => { if (!(Number.isInteger(o[k]) && o[k] >= a && o[k] <= b)) o[k] = z; }; m('kr', 0, 11, 0); m('zp', 0, ZPUSOBU - 1, 0); m('n', 1, 90, 8); m('dal', 1, 3, 2); m('cs', 0, 1e6, 0); m('zn', 0, 1, 0); m('cesta', 0, 1, 0); if (!(o.vz >= -1 && o.vz <= 1)) o.vz = 0; if (!(o.bl >= 0 && o.bl <= 1)) o.bl = .5; if (!Number.isFinite(o.uh)) o.uh = 0; if (!ZB.includes(o.zb)) o.zb = 'jidlo'; if (!(obj(o.st) && ma(STAVU, o.st.k) && Number.isFinite(o.st.do))) o.st = null; o.pr = (Array.isArray(o.pr) ? o.pr : []).filter((e) => Array.isArray(e) && Number.isFinite(e[0]) && UDAL.includes(e[1]) && typeof e[2] === 'string').slice(-7); }
    const byl = new Set(); K.v = K.v.filter((v) => { if (!obj(v) || !Array.isArray(v.kdo) || !cis(v, 'id', 'od', 'do', 'dal', 'uh', 'o') || !ma(UCELY, v.uc) || !['jde', 'tam', 'zpet'].includes(v.stav)) return false; v.kdo = v.kdo.filter((i) => L.has(i) && !byl.has(i) && byl.add(i)); if (v.o && !K.o.some((o) => o.id === v.o)) v.o = 0; if (!obj(v.vy) || !ma(UCELY, v.vy.uc)) delete v.vy; if (v.stav === 'tam' && !Number.isFinite(v.tam)) v.tam = v.do; return v.kdo.length; });
  }
  const v = new Map((s.okoli?.v || []).flatMap((q) => q.kdo.map((i) => [i, q.id]))); for (const p of s.lide) { for (const k of ['pryc', 'vyr']) if (p[k] !== undefined && v.get(p.id) !== p[k]) { if (k === 'pryc') { p.x = s.stred.x; p.y = s.stred.y + 3; p.co = p.kam = null; } delete p[k]; } if (p.pryc) { p.x = p.y = .5; p.co = p.kam = null; } if (p.puv !== undefined && !Number.isInteger(p.puv)) delete p.puv; if (p.byl !== undefined && !(Array.isArray(p.byl) && p.byl.every(Number.isInteger))) delete p.byl; if (p.vp !== undefined && !(p.vp >= 0)) delete p.vp; }
  for (const q of s.okoli?.v || []) q.kdo = q.kdo.filter((i) => L.get(i).pryc || L.get(i).vyr); if (s.okoli) uklidV(s);
  s.karty = s.karty.filter((k) => (k.typ !== 'posel' || ma(POSLU, k.k) && s.okoli?.o.some((o) => o.id === k.o)) && (k.typ !== 'vcili' || s.okoli?.v.some((q) => q.id === k.v)));
  if (s.pribeh !== undefined) { const P = s.pribeh; if (!(obj(P) && Number.isFinite(P.id) && Number.isFinite(P.od) && typeof P.jm === 'string' && Array.isArray(P.L) && obj(P.n))) delete s.pribeh; else { P.L = P.L.filter((e) => obj(e) && typeof e.typ === 'string' && Number.isFinite(e.t)); for (const k in P.n) if (!(P.n[k] > 0)) delete P.n[k]; } }
}
