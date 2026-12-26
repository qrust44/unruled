// Unruled – co přibylo ve verzi 1.0: co kdo umí a dělá, díla, nevěra, násilí, cizí věci, dětská práce, instituce a přetahování o počasí.
// Nic z toho není příkaz světa. Každá věc je možnost, po které někdo sáhne podle povahy, vztahů a příležitosti.
import { MW, SKALA, ix, uvnitr, volno, sum } from './krajina.js';
import * as S from './sim.js';
import * as Z from './zivot.js';
import * as N from './navic.js';
import * as C from './ciny.js';
import { ZBOZI, DILA, NADANI, NEMOCI, INSTITUCE, PODOBA, MOTIVU } from './veci.js';
const DEN = 240, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), blizko = (s, b, r) => S.osad(s).filter((p) => S.vz2(b, p) < r), stoji = (s, t) => s.stavby.filter((b) => b.typ === t && b.hot >= 1);
const jmeno = (p) => [p.jm, p.look.z, p.id];

/* ---------- co kdo umí a čím vlastně je ---------- */
// Vloha k věci je vrozená, zvyk vzniká děláním. Nikdo nemá povolání napořád.
export const nadani = (p, k) => sum(p.id, NADANI.indexOf(k) + 3, 37);
export const umi = (p, k, n = 1) => { p.um ||= {}; p.um[k] = Math.min(999, (p.um[k] || 0) + n); };
export const cimJe = (p) => Object.keys(p.um || {}).filter((k) => p.um[k] > 2 && NADANI.includes(k)).sort((a, b) => p.um[b] - p.um[a]).slice(0, 3);
export const maVec = (p, k) => p.veci?.[k] || 0;
export const dejVec = (p, k, n = 1) => { p.veci ||= {}; p.veci[k] = Math.round(((p.veci[k] || 0) + n) * 10) / 10; if (p.veci[k] <= 0) delete p.veci[k]; };
// Co se komu líbí, je jeho věc: žádná společná cena neexistuje.
export const chut = (p, k) => sum(p.id, ZBOZI.indexOf(k) + 11, 53);

/* ---------- díla ---------- */
export function noveDilo(s, p, typ, mot = null, naz = '') {
  if (!DILA.includes(typ)) return null; const d = { id: ++s.cid, typ, mot: Number.isInteger(mot) && mot >= 0 && mot < MOTIVU ? mot : Math.floor(S.rnd(s) * MOTIVU), sm: Math.floor(S.rnd(s) * 9999), naz: String(naz || '').slice(0, 40), aut: jmeno(p), hl: jmeno(p), maj: p.id, den: S.den(s), kop: 0 };
  s.dila.push(d); orez(s); umi(p, typ); const L = blizko(s, p, 16).filter((r) => r !== p); let n = 0; for (const r of L) if (libi(r, d)) { S.zmen(r, p, .05); n++; } S.zapis(s, 'dilo' + typ, { x: p, n }, p.id === s.ja ? 3 : 2); return d;
}
export const libi = (r, d) => sum(r.id, d.mot * 7 + DILA.indexOf(d.typ), 61) > .45;
function orez(s) { while (s.dila.length > 90) { const i = s.dila.findIndex((d) => !d.maj), j = i >= 0 ? i : s.dila.findIndex((d) => d.kop); s.dila.splice(j >= 0 ? j : 0, 1); } }
// Kdokoliv s telefonem si dílo vyfotí. Jestli ho vydává za své a jestli to někomu vadí, je na lidech.
export function vyfot(s, p, d, zaSve = null) {
  if (!d || !s.dila.includes(d) || !p.mobil || s.dila.some((q) => q.maj === p.id && q.kop === d.id)) return null; const lze = zaSve ?? ((1 - p.po) * .7 + p.ch * .4 > .52), k = { ...d, id: ++s.cid, maj: p.id, den: S.den(s), kop: d.id, hl: lze ? jmeno(p) : d.hl }; s.dila.push(k); orez(s); umi(p, 'foto'); S.zapis(s, lze ? 'opsal' : 'vyfotil', { x: p, y: d.aut }, 2); if (lze) ozvySe(s, p, d); return k;
}
// Co na to autor. Komu to vadí a komu ne, je jeho vlastní cit pro spravedlnost.
export const vadi = (p) => p.po * .3 + p.ch * .45 + sum(p.id, 77, 5) * .5 > .62;
function ozvySe(s, p, d) {
  const A = S.cl(s, d.aut[2]); if (!A || A === p || A.role !== 'osadnik') return; const D = s.dohody.find((q) => q.typ === 'dilo' && q.kdo.includes(p.id) && q.kdo.includes(A.id)); if (S.rnd(s) > (D ? .8 : .45)) return;
  if (A.id === s.ja) { s.karty.push({ typ: 'opis', kdo: p.id, den: S.den(s) }); return; }
  if (D || vadi(A)) { S.zmen(A, p, D ? -.4 : -.25); S.pamatuj(A, 'opsal', p); S.pripad(s, 'opsal', p, A, .75, []); if (D) D.kdo = D.kdo.filter((i) => i !== p.id); } else { S.zmen(A, p, .04); S.zapis(s, 'opsalNev', { x: A, y: p }, 2); }
}

/* ---------- drobné výměny věcí podle chuti ---------- */
export function vymen(s, p, q) {
  let a = null, b = null, va = 0, vb = 0; for (const k of ZBOZI) { if (maVec(p, k) >= 1 && chut(q, k) - chut(p, k) > va) { va = chut(q, k) - chut(p, k); a = k; } if (maVec(q, k) >= 1 && chut(p, k) - chut(q, k) > vb) { vb = chut(p, k) - chut(q, k); b = k; } }
  if (a && b) { dejVec(p, a, -1); dejVec(q, a); dejVec(q, b, -1); dejVec(p, b); } else if (a && q.jidlo > 9 && va > .25) { dejVec(p, a, -1); dejVec(q, a); q.jidlo -= 4; p.jidlo += 4; } else if (b && p.jidlo > 9 && vb > .25) { dejVec(q, b, -1); dejVec(p, b); p.jidlo -= 4; q.jidlo += 4; } else return false;
  S.zmen(p, q, .05); S.zmen(q, p, .05); s.poc.vymen = (s.poc.vymen || 0) + 1; return true;
}

/* ---------- počasí jako přetahovaná ---------- */
// Každé přání má původce, sílu a konec. Kdo přepíná pořád dokola, tomu síla slábne, takže se nikdo nepřetahuje donekonečna.
export function prej(s, kdo, co, sila = 1, dni = 3, jm = null) {
  if (!['dest', 'slunce', 'mlha'].includes(co)) return false; s.unava ||= {}; const u = s.unava[kdo] || 0, D = S.den(s); s.prani = s.prani.filter((q) => q.kdo !== kdo || q.co === co); const m = s.prani.find((q) => q.kdo === kdo), v = sila / (1 + u);
  if (m) { m.sila = Math.max(m.sila, v); m.do = Math.max(m.do, D + dni); } else s.prani.push({ kdo, jm, co, sila: v, do: D + dni }); s.unava[kdo] = Math.min(8, u + 1); if (s.prani.length > 60) s.prani.shift(); const V = vaha(s); if (V.dest - V.slunce > .2) s.dest = true; else if (V.slunce - V.dest > .2) s.dest = false; if (V.mlha > .5) s.mlha = true; return true;
}
export const vaha = (s) => { const o = { dest: 0, slunce: 0, mlha: 0 }; for (const q of s.prani || []) o[q.co] += q.sila; return o; };
// Vrací šanci na déšť, když se do přirozeného počasí opřou přání.
export function pocasi(s, sance) {
  const D = S.den(s); s.prani = s.prani.filter((q) => q.do > D); for (const k in s.unava) { s.unava[k] *= .72; if (s.unava[k] < .05) delete s.unava[k]; } const V = vaha(s); s.mlha = S.rnd(s) < clamp(.05 + V.mlha * .8);
  if (Math.min(V.dest, V.slunce) > .8 && S.rnd(s) < .3) s.strhlo = D; return clamp(sance + Math.tanh((V.dest - V.slunce) * 1.1) * .95);
}

/* ---------- lásky, nevěry a tajemství ---------- */
// Jen mezi dospělými. Nikdo z toho není vyňatý, ani ten, kdo vede svatyni nebo školu.
const volny = (s, p, q) => s.dohody.some((d) => d.typ === 'volnost' && d.kdo.includes(p.id) && d.kdo.includes(q.id));
export const smi = (p, q) => p && q && p !== q && p.role === 'osadnik' && q.role === 'osadnik' && !Z.pribuzni(p, q);
export function zacniPomer(s, p, q) { if (!smi(p, q) || p.mil || q.mil || p.par === q.id) return false; p.mil = q.id; q.mil = p.id; p.milOd = q.milOd = S.den(s); S.zmen(p, q, .25); S.zmen(q, p, .25); return true; }
export function ukonciPomer(s, p) { const q = S.cl(s, p.mil); p.mil = 0; if (q && q.mil === p.id) q.mil = 0; return q; }
function pokuseni(s, p, q) { const r = p.par && S.cl(s, p.par); return (1 - p.po) * .5 + p.od * .2 + sum(p.id, 19, 7) * .35 + (r ? (.6 - S.vztah(p, r)) * .4 : .25) + S.vztah(p, q) * .3; }
export function odhal(s, X, jak = 'nahoda') {
  const M = S.cl(s, X.mil), R = X.par && S.cl(s, X.par); if (!M) { X.mil = 0; return false; } if (!R || R === M) return false; if (R.id === s.ja) { if (!s.karty.some((k) => k.typ === 'nevera')) s.karty.push({ typ: 'nevera', kdo: X.id, s: M.id, den: S.den(s) }); X.vi_ = 1; return true; }
  const kr = [0, 1, 3][s.nast.krev], u = S.rnd(s); let r; if (volny(s, X, R) || sum(R.id, 23, 9) > .86) r = 'nevadi'; else if (S.vztah(R, X) * .5 + R.dr * .3 + R.po * .2 + u * .4 > .85) r = 'odpustil'; else if (R.od > .6 && R.po < .4 && kr && S.rnd(s) < .22 * kr) r = 'zamer'; else if (R.od + R.si > 1.1 && u < .4) r = 'rvacka'; else r = 'rozchod';
  S.zapis(s, 'nevera', { x: X, y: M, z: R, jak: 'nv' + r }, 5); if (r !== 'nevadi') { S.pamatuj(R, 'nevera', X); S.zmen(R, M, -.5); S.zmen(R, X, r === 'odpustil' ? -.15 : -.5); }
  if (r === 'rozchod' || r === 'rvacka' || r === 'zamer') { Z.rozejdi(s, X); if (r === 'rvacka') Z.onemocni(s, M, .32, 'rana'); if (r === 'zamer') R.zamer = { q: S.rnd(s) < .5 ? M.id : X.id, proc: 'zarlivost' }; } if (r === 'odpustil') ukonciPomer(s, X);
  const sv = s.stavby.find((b) => b.typ === 'svatyne' && b.hot >= 1 && b.maj === X.id); if (sv && r !== 'nevadi') { let n = 0; for (const p of S.osad(s)) if (p.nauka === sv.id && p !== X) { n++; S.zmen(p, X, -.15 - p.po * .15); if (S.rnd(s) < .35) p.nauka = 0; } S.zapis(s, 'skandal', { x: X, n }, 5); } return true;
}
function laskyDen(s, D) {
  const L = S.osad(s); for (const p of L) {
    if (p.mil) { const q = S.cl(s, p.mil); if (!q || q.role !== 'osadnik' || q.mil !== p.id || p.par === q.id) { p.mil = 0; continue; } S.zmen(p, q, .012); if (p.par && S.rnd(s) < .035 + (stoji(s, 'tiskarna').length ? .012 : 0)) { odhal(s, p); continue; } if (S.vztah(p, q) < 0 || S.rnd(s) < .012) { ukonciPomer(s, p); continue; }
      if (!p.par && !q.par && p.id < q.id && p.id !== s.ja && q.id !== s.ja && S.rnd(s) < .03) { ukonciPomer(s, p); Z.spoj(s, p, q); continue; }
      if (p.look.z === 1 && q.look.z === 0 && !p.par && p.dum && Z.vek(s, p) < 7 && S.rnd(s) < .006) Z.narod(s, p, q); continue; }
    if (p.id === s.ja || S.rnd(s) > .05) continue; const q = L.filter((r) => smi(p, r) && !r.mil && r.id !== p.par && (r.look.z !== p.look.z || (p.id + r.id) % 9 === 0) && S.vztah(p, r) > .3 && S.vztah(r, p) > .25 && (p.par || r.par) && S.vz2(p, r) < 45).sort((a, b) => S.vztah(p, b) - S.vztah(p, a))[0]; if (!q || pokuseni(s, p, q) < .72) continue;
    if (q.id === s.ja) { if (!s.karty.some((k) => k.typ === 'svadi')) s.karty.push({ typ: 'svadi', kdo: p.id, den: D }); } else if (pokuseni(s, q, p) > .66) zacniPomer(s, p, q);
  }
  for (const c of s.lide) if (c.prav && S.rnd(s) < .0045) pravyRodic(s, c);
}
export function pravyRodic(s, c) { const O = S.cl(s, c.prav), R = (c.rodic || []).map((i) => S.cl(s, i)).filter((r) => r?.role === 'osadnik'); c.prav = 0; if (!O || !R.length) return false; const m = R.find((r) => r.look.z === 1) || R[0], o = R.find((r) => r !== m); S.zapis(s, 'jinyRodic', { x: c, y: O }, 5); S.zmen(O, c, .4); S.zmen(c, O, .15); if (o) { S.zmen(o, m, -.45); S.zmen(o, O, -.5); S.pamatuj(o, 'nevera', m); } c.rodic = [m.id, O.id]; return true; }

/* ---------- násilí ---------- */
export function utok(s, p, q, proc) {
  if (!smiZabit(s, p, q)) return { ok: false }; const hl = N.hlida(s, q) ? .35 : 0, ok = p.si + p.od * .25 + S.rnd(s) * .8 > q.si + hl + (q.spi ? .1 : .4) + S.rnd(s) * .6, sv = S.svedci(s, p, 7).filter((r) => r !== q), Q = { id: q.id, jm: q.jm, look: q.look, x: q.x, y: q.y }, komu = blizci(s, q).filter((r) => r !== p); p.zamer = 0;
  if (!ok) { Z.onemocni(s, q, .5, 'rana'); S.zmen(q, p, -1); S.pamatuj(q, 'napadl', p); sv.forEach((r) => S.zmen(r, p, -.4)); S.pripad(s, 'napadeni', p, q, .95, sv); if (q.id !== s.ja && q.od > .6 && s.nast.krev && S.rnd(s) < .3) q.zamer = { q: p.id, proc: 'pomsta' }; return { ok: false, videli: sv.length }; }
  let vin = p, duk = .9; if (!sv.length) { duk = .25; vin = null; const r = komu[0]; if (r) { let b = -.25; for (const o of S.osad(s)) if (o !== r && o !== q && S.vztah(r, o) < b) { b = S.vztah(r, o); vin = o; } } } umi(p, 'zabijeni'); s.poc.zabito = (s.poc.zabito || 0) + 1; Z.zemri(s, q, 'vrazda'); if (s.tabor && !s.lide.some((r) => r.role === 'lupic')) s.tabor = null; S.zapis(s, vin ? 'zabil' : 'zabilN', vin ? { x: jmeno(Q), y: vin, jak: 'zp' + proc } : { x: jmeno(Q), mx: +Q.x.toFixed(1), my: +Q.y.toFixed(1) }, 6);
  for (const r of S.osad(s)) if (r !== p) r.vi = clamp(r.vi - .03); if (vin) { sv.forEach((r) => S.zmen(r, vin, -.6)); for (const r of komu) { if (!s.idx.has(r.id) || r === vin) continue; S.zmen(r, vin, -1); S.pamatuj(r, 'zabil', vin); const msta = s.dohody.some((d) => d.typ === 'pomsta' && d.kdo.includes(r.id)); if (r.id !== s.ja && s.nast.krev && S.rnd(s) < (msta ? .6 : r.od * .25 * (1.2 - r.po)) * s.nast.krev) r.zamer = { q: vin.id, proc: 'pomsta' }; }
    const k = komu.find((r) => s.idx.has(r.id) && r !== vin); if (s.idx.has(vin.id) && (k || sv.length)) { const c = S.pripad(s, 'vrazda', p, k || null, duk, sv.filter((r) => s.idx.has(r.id)), 0, 0, vin); if (c) c.nech = 1; } } return { ok: true, videli: sv.length };
}
export const smiZabit = (s, p, q) => !!(p && q && p !== q && p.role === 'osadnik' && ['osadnik', 'lupic', 'kupec', 'vyberci'].includes(q.role));
export const blizci = (s, q) => S.osad(s).filter((r) => r !== q && (r.par === q.id || Z.pribuzni(r, q) || S.vztah(r, q) > .45)).sort((a, b) => (b.par === q.id) - (a.par === q.id) || S.vztah(b, q) - S.vztah(a, q));
function nasiliDen(s) {
  const kr = [0, 1, 4][s.nast.krev]; for (const p of S.osad(s)) { if (p.zamer && (!smiZabit(s, p, S.cl(s, p.zamer.q)) || S.rnd(s) < .12)) p.zamer = 0; if (!kr || p.zamer || p.id === s.ja || p.nauka && naukaTe(s, p) === 8) continue; const u = S.rnd(s); if (u > .03 * kr) continue; let q = null, proc = 'zast';
    if (p.od * .6 + (1 - p.po) * .8 > .85) { let b = -.62; for (const i in p.vz) if (p.vz[i] < b && smiZabit(s, p, S.cl(s, +i))) { b = p.vz[i]; q = S.cl(s, +i); } } if (!q && p.ch > .68 && p.po < .32 && S.rnd(s) < .25) { q = S.osad(s).filter((r) => r !== p && (r.par === p.id || Z.pribuzni(p, r)) && r.jidlo + r.drevo > 34 && S.vztah(p, r) < .55)[0] || null; proc = 'dedictvi'; } if (q) p.zamer = { q: q.id, proc }; }
}

/* ---------- cizí věci ---------- */
// Vlastnictví tu je, ale platí jen tak daleko, jak ho druzí respektují nebo jak ho kdo ubrání.
const obrana = (s, m, p) => m.si + m.od * .4 + (m.moc || 0) * .3 + Math.min(.9, S.osad(s).filter((r) => r !== m && r !== p && S.vztah(r, m) > .4 && S.vz2(r, m) < 22).length * .22) + (N.hlida(s, m) ? .25 : 0);
export function zaberDum(s, p, d) {
  const m = d && d.maj && S.cl(s, d.maj); if (!m || !s.domy.includes(d) || p.role !== 'osadnik' || d.maj === p.id || p.dum === d.id || d.hot < 1) return { ok: false }; const ok = p.si + p.od * .4 + (p.moc || 0) * .3 + S.rnd(s) * .7 > obrana(s, m, p) + S.rnd(s) * .3, sv = S.svedci(s, p, 9); S.zmen(m, p, -.6); S.pamatuj(m, 'zabral', p); sv.forEach((r) => { if (r !== m) S.zmen(r, p, -.18); });
  if (!ok) { S.zapis(s, 'nezabral', { x: p, y: m }, 4); return { ok: false, bran: 1 }; } const st = S.dumOf(s, p), par = p.par && S.cl(s, p.par); for (const r of s.lide) if (r.dum === d.id) r.dum = 0; if (st && st.maj === p.id) { st.maj = 0; st.pust = S.den(s); s.zmena.add(st); } if (par && (!par.dum || st && par.dum === st.id)) par.dum = d.id; p.dum = d.id; d.maj = p.id; s.zmena.add(d); S.zapis(s, 'zabral', { x: p, y: m, co: 'dum' }, 5); S.pripad(s, 'zabral', p, m, .95, sv.filter((r) => r !== m)); return { ok: true };
}
export function zaberStavbu(s, p, b) {
  if (!b || !s.stavby.includes(b) || b.hot < 1 || b.typ === 'most' || b.maj === p.id || p.role !== 'osadnik') return { ok: false }; const m = b.maj && S.cl(s, b.maj); if (m) { S.zmen(m, p, -.5); S.pamatuj(m, 'zabral', p); if (!(p.si + p.od * .4 + (p.moc || 0) * .3 + S.rnd(s) * .7 > obrana(s, m, p) + S.rnd(s) * .3)) { S.zapis(s, 'nezabral', { x: p, y: m }, 4); return { ok: false, bran: 1 }; } } else (b.spolu || []).forEach((i) => { const r = S.cl(s, i); if (r && r !== p) S.zmen(r, p, -.3); });
  const sp = !m && b.spolu?.length; b.maj = p.id; b.spolu = null; b.pusto = 0; s.zmena.add(b); if (m || sp) S.zapis(s, 'zabralS', { x: p, co: b.typ }, 5); else S.zapis(s, 'ujalSe', { x: p, co: b.typ }, 2); if (m) S.pripad(s, 'zabral', p, m, .95, []); return { ok: true };
}

/* ---------- co člověka napadne během dne ---------- */
// uv = číslo domu nebo stavby, ve které člověk právě je. Kreslení i okna podle toho ukazují, kdo je uvnitř.
const doDomu = (s, p, d, co, c) => S.jdi(s, p, ...S.dvere(d), { ...co, uv: d.id }, c);
export const kdoUvnitr = (s, id) => s.lide.filter((p) => !p.kam && (p.co?.uv === id || p.spi && (p.dum || p.doma) === id && uDveri(s, p, id)));
const uDveri = (s, p, id) => { const d = s.didx.get(id); if (!d) return false; const [x, y] = S.dvere(d); return Math.hypot(p.x - x, p.y - y) < 1; };
export const jeUvnitr = (s, p) => !p.kam && (!!p.co?.uv || p.spi && uDveri(s, p, p.dum || p.doma));
const NAVSTEVY = ['hospoda', 'trh', 'lazne', 'knihovna', 'divadlo', 'arena', 'palirna', 'herna', 'svatyne', 'laborator', 'galerie', 'pekarna', 'podium', 'hvezdarna', 'sapito', 'vetes', 'sin', 'bylinkar', 'osetrovna', 'skola', 'majak', 'nadrazi', 'fotokomora', 'tiskarna', 'sklenik', 'cajovna', 'rybarna', 'hrncirna', 'krejci', 'kino', 'koupaliste', 'utulek', 'posta', 'holic', 'muzeum', 'rampa', 'bludiste'];
function navstevy(s, p, add, u) {
  if (u < .5) { const b = S.kus(s, s.stavby.filter((q) => q.hot >= 1 && NAVSTEVY.includes(q.typ) && S.vz2(q, p) < 34)); if (b && (b.typ !== 'svatyne' || p.nauka === b.id || S.rnd(s) < .3)) add(.86, () => doDomu(s, p, b, { typ: 'uvnitr', b: b.id }, 32)); }
  else if (u < .8) { const q = S.kus(s, S.osad(s)), d = q && q !== p && S.dumOf(s, q); if (d && d.hot >= 1 && S.vztah(p, q) > .12 && S.vztah(q, p) > 0 && S.vz2(d, p) < 26) add(.84, () => { if (doDomu(s, p, d, { typ: 'navsteva', q: q.id }, 24) && !q.spi && !q.co && q.id !== s.ja) { q.cek = 0; doDomu(s, q, d, { typ: 'doma' }, 34); } }); }
  else { const d = S.dumOf(s, p); if (d && d.hot >= 1) add(.8, () => doDomu(s, p, d, { typ: 'doma' }, 20)); }
}
function uSkaly(s, p) { for (let i = 0; i < 46; i++) { const x = Math.floor(p.x + (S.rnd(s) - .5) * 44), y = Math.floor(p.y + (S.rnd(s) - .5) * 38); if (!volno(s.k, x, y)) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (uvnitr(x + a, y + b) && s.k.ter[ix(x + a, y + b)] === SKALA) return [x + .5, y + .5]; } return null; }
export function dulKde(s, p) { const d = stoji(s, 'dul').sort((a, b) => S.vz2(a, p) - S.vz2(b, p))[0]; return d && S.vz2(d, p) < 45 ? S.dvere(d) : uSkaly(s, p); }
const tezCo = (s, m) => { const d = stoji(s, 'dul').find((q) => { const [x, y] = S.dvere(q); return Math.hypot(x - m[0], y - m[1]) < .1; }); return d ? { typ: 'tezi', uv: d.id } : { typ: 'tezi' }; };
export function napady(s, p, add) {
  const u = S.rnd(s); if (p.nem?.sila > .4) return; if (u > .34) { if (u > .68 && p.jidlo > 3) navstevy(s, p, add, (u - .68) / .32); return; } const J = (x, y, co, c) => () => S.jdi(s, p, x, y, co, c), klid = p.jidlo > 5, D = S.den(s);
  if (p.mil && u < .05) { const q = S.cl(s, p.mil); if (q && !q.co && !q.spi) add(1, () => { const D2 = [S.dumOf(s, p), S.dumOf(s, q)].find((d) => d && d.hot >= 1 && !s.lide.some((r) => r !== p && r !== q && r.dum === d.id && S.vz2(r, d) < 6)); if (D2) { if (doDomu(s, p, D2, { typ: 'schuzka', q: q.id }, 26) && q.id !== s.ja) { q.cek = 0; doDomu(s, q, D2, { typ: 'schuzkaS' }, 30); } } else S.jdi(s, p, q.x + .6, q.y + .3, { typ: 'schuzka', q: q.id }, 12); }); }
  else if (u < .1 && klid && nadani(p, 'tezba') > (stoji(s, 'dul').length ? .45 : .62)) { const m = dulKde(s, p); if (m) add(.72 + nadani(p, 'tezba') * .25, J(...m, tezCo(s, m), 20)); }
  else if (u < .16 && klid && p.tvDen !== D) { const k = DILA.reduce((a, b) => (nadani(p, b) + sum(p.id, D, DILA.indexOf(b)) * .4 > nadani(p, a) + sum(p.id, D, DILA.indexOf(a)) * .4 ? b : a)); if (nadani(p, k) > .5 && S.rnd(s) < .4 + (p.nauka && naukaTe(s, p) === 4 ? .4 : 0)) add(.7 + nadani(p, k) * .3, () => { p.tvDen = D; S.jdi(s, p, p.x + (S.rnd(s) - .5) * 5, p.y + S.rnd(s) * 3, { typ: 'tvori', d: k }, 26); }); }
  else if (u < .19 && nadani(p, 'lov') > .6 && p.nauka !== -1) { const t = S.najdiStrom(s, p.x + (S.rnd(s) - .5) * 20, p.y + (S.rnd(s) - .5) * 20); if (t) add(.7 + nadani(p, 'lov') * .2, J(t.x + .5, t.y + .95, { typ: 'lovi' }, 18)); }
  else if (u < .215 && p.mobil) { const d = S.kus(s, s.dila), m = d && d.maj !== p.id && S.cl(s, d.maj); if (m && S.vz2(m, p) < 36) add(.8, J(m.x + .6, m.y + .3, { typ: 'foti', i: d.id }, 4)); }
  else if (u < .245 && nadani(p, 'leceni') > .6) { const q = S.osad(s).filter((r) => r !== p && r.nem && S.vz2(r, p) < 34 && S.vztah(p, r) > -.3)[0]; if (q) add(1, J(q.x + .5, q.y + .3, { typ: 'leci', q: q.id }, 8)); }
  else if (u < .27 && p.veci) { const q = S.kus(s, S.osad(s)); if (q && q !== p && S.vz2(p, q) < 30 && S.vztah(q, p) > -.3) add(.66, J(q.x + .6, q.y + .2, { typ: 'vymena', q: q.id }, 5)); }
  else if (u < .285) { const n = naukaTe(s, p), sucho = s.sucho > .6 && !s.dest; if ((n === 0 || n === 1 || sucho && p.vi > .4 || nadani(p, 'kazani') > .85) && p.prDen2 !== (D / 4 | 0)) add(.75, () => { p.prDen2 = D / 4 | 0; const b = stoji(s, 'svatyne')[0]; S.jdi(s, p, ...(b && S.vz2(b, p) < 40 ? S.dvere(b) : [p.x, p.y + 1]), { typ: 'prosi', co: n === 0 ? 'slunce' : n === 1 || sucho ? 'dest' : s.dest ? 'slunce' : 'dest' }, 14); }); }
  else if (u < .3 && p.ch > .55 && p.po < .45) { const d = S.kus(s, s.dila), m = d && d.maj !== p.id && S.cl(s, d.maj); if (m && S.vz2(m, p) < 34 && S.vztah(p, m) < .4) add(.8, J(m.x + 1, m.y + .4, { typ: 'bereDilo', i: d.id }, 3)); }
  else if (u < .32 && !p.dum && !p.par && p.po < .45 && p.od > .5) { const d = s.domy.filter((q) => q.maj && q.hot >= 1 && S.vz2(q, p) < 40).sort((a, b) => S.cl(s, a.maj).si - S.cl(s, b.maj).si)[0]; if (d) add(1.9, J(...S.dvere(d), { typ: 'zabira', d: d.id }, 4)); }
  else if (u < .34 && nadani(p, 'uceni') > .6) { const c = s.lide.find((r) => r.role === 'dite' && S.vz2(r, p) < 24); if (c) add(.66, J(c.x + .5, c.y + .2, { typ: 'uci', q: c.id }, 12)); }
}
// Noční cesta za někým, komu chce ublížit.
export function vNoci(s, p) { const q = p.zamer && S.cl(s, p.zamer.q); if (!q || S.vz2(p, q) > 60) return false; return S.jdi(s, p, q.x + .5, q.y + .3, { typ: 'utoci', q: q.id }, 1); }
export function dokonci(s, p, c) {
  const q = c.q && S.cl(s, c.q), u = S.vz2(p, q || p) < 4.5;
  switch (c.typ) {
    case 'tezi': tez(s, p); break;
    case 'tvori': noveDilo(s, p, c.d, c.mot, c.naz); break;
    case 'lovi': { umi(p, 'lov'); const n = .5 + S.rnd(s) * 3.2 * (.5 + s.plody * .5); p.jidlo += n; s.plody = Math.max(0, s.plody - .008); if (S.rnd(s) < .012) Z.onemocni(s, p, .35, 'rana'); p.nese = 'pytel'; break; }
    case 'foti': vyfot(s, p, s.dila.find((d) => d.id === c.i), c.zaSve ?? null); break;
    case 'leci': if (q?.nem && u) { umi(p, 'leceni'); q.nem.pece = S.den(s); q.nem.sila -= .1 + Math.min(.12, (p.um.leceni || 0) * .006); S.zmen(q, p, .14); S.pamatuj(q, 'pecoval', p); } break;
    case 'vymena': if (q && u) vymen(s, p, q); break;
    case 'schuzka': if (q && u && p.mil === q.id) { S.zmen(p, q, .05); S.zmen(q, p, .05); if (p.par || q.par) { const sv = S.svedci(s, p, 5).filter((r) => r !== q); if (sv.length && S.rnd(s) < .2) { const X = p.par ? p : q, R = S.cl(s, X.par); if (sv.includes(R)) odhal(s, X, 'videl'); else if (sv.some((r) => S.vztah(r, R) > .15 || r.dr > .8)) odhal(s, X, 'pomluva'); } } } break;
    case 'prosi': umi(p, 'kazani'); prej(s, p.id, c.co, .45 + Math.min(.35, (p.um.kazani || 0) * .02), 2, jmeno(p)); S.zapis(s, 'prosi', { x: p, jak: 'pp' + c.co }, p.id === s.ja ? 3 : 2); break;
    case 'bereDilo': { const d = s.dila.find((r) => r.id === c.i), m = d && S.cl(s, d.maj); if (!m || m === p) break; d.maj = p.id; const sv = S.svedci(s, p, 6); s.poc.kradez++; if (sv.length) { S.zmen(m, p, -.35); S.pamatuj(m, 'ukradl', p); S.pripad(s, 'vzalDilo', p, m, .85, sv.filter((r) => r !== m)); } else S.zapis(s, 'diloPryc', { x: m }, 2); break; }
    case 'uvnitr': { const b = s.stavby.find((r) => r.id === c.b); if (!b) break; for (const r of kdoUvnitr(s, b.id)) if (r !== p) { S.zmen(p, r, .03); S.zmen(r, p, .03); } if (b.typ === 'knihovna') umi(p, S.kus(s, NADANI), .3); if (b.typ === 'lazne' && p.nem) p.nem.sila -= .03; if (b.typ === 'svatyne') S.vic(p, .008); const m = b.maj && S.cl(s, b.maj); if (m && m !== p && p.jidlo > 6 && ['hospoda', 'pekarna', 'sapito', 'herna', 'palirna'].includes(b.typ)) { p.jidlo -= .3; m.jidlo += .3; S.zmen(m, p, .02); } break; }
    case 'navsteva': { const r = S.cl(s, c.q); if (r && S.vz2(p, r) < 3) { S.zmen(p, r, .06); S.zmen(r, p, .06); if (p.jidlo > 12 && r.jidlo < 4) { p.jidlo -= 2; r.jidlo += 2; } } break; }
    case 'doma': if (p.jidlo > 4) S.vic(p, .003); break;
    case 'zabira': zaberDum(s, p, s.didx.get(c.d)); break;
    case 'uci': if (q?.role === 'dite' && u) { umi(p, 'uceni'); const k = cimJe(p).find((r) => r !== 'uceni') || S.kus(s, NADANI); umi(q, k, .5); S.zmen(q, p, .08); S.zmen(p, q, .03); if (p.nauka && S.rnd(s) < .2) q.nauka = p.nauka; } break;
    case 'utoci': if (q && u) utok(s, p, q, c.proc || p.zamer?.proc || 'zast'); break;
  }
}
export function tez(s, p) { umi(p, 'tezba'); const u = S.rnd(s), um = Math.min(.12, (p.um.tezba || 0) * .004); let jak = 'kamen'; if (u < .05 + um * .5) jak = 'zlato'; else if (u < .12 + um) jak = 'krystal'; else if (u < .34 + um) jak = 'kov'; dejVec(p, jak, jak === 'kamen' ? 2 : 1); p.nese = 'pytel'; if (S.rnd(s) < .018) { Z.onemocni(s, p, .4, 'rana'); S.zapis(s, 'zaval', { x: p }, 3); } else if (jak === 'zlato' || jak === 'krystal') S.zapis(s, 'vytezil', { x: p, jak: 'vz' + jak }, p.id === s.ja ? 3 : 2); return jak; }

/* ---------- děti ---------- */
// Dítě si den vybírá samo: hraje si, pomáhá, učí se, toulá se, nebo něco sebere. Pracovat může a nemusí.
export function detskyNapad(s, c) {
  const R = c.rodic?.map((i) => S.cl(s, i)).filter((r) => r?.role === 'osadnik') || [], d = s.didx.get(c.doma), u = S.rnd(s), hra = s.dohody.some((q) => q.typ === 'detiHra' && R.some((r) => q.kdo.includes(r.id))), nouze = R.length && R.every((r) => r.jidlo < 5), J = (x, y, co, n) => S.jdi(s, c, x, y, co, n);
  if (!hra && u < (nouze ? .4 : .05 + c.po * .1)) { if (d?.zrale) { const i = S.kus(s, d.pole); return J(i % MW + .5, (i / MW | 0) + .5, { typ: 'dPole', d: d.id }, 14); } const t = S.najdiStrom(s, c.x, c.y, 16); return t ? J(t.x + .5, t.y + .95, { typ: S.rnd(s) < .5 ? 'dSber' : 'dDrevo', i: ix(t.x, t.y) }, 14) : false; }
  if (u < .5) { const b = stoji(s, 'skola')[0]; if (b && S.vz2(b, c) < 40 && c.od + c.dr * .4 < 1.1 && S.rnd(s) < .4) return J(...S.dvere(b), { typ: 'dUci', uv: b.id }, 18); } if (u > .985 && nadani(c, 'obraz') > .5) return J(c.x, c.y + .5, { typ: 'dMaluje' }, 14);
  if (u > .96 && c.ch > .5 && c.po < .5) { const o = s.domy.filter((q) => q.maj && q.id !== c.doma && q.hot >= 1 && Math.hypot(q.x - c.x, q.y - c.y) < 22)[0]; if (o) return J(...S.dvere(o), { typ: 'dSebere', d: o.id, uv: o.id }, 6); } if (u > .94 && c.od > .7) { const v = s.divy.filter((q) => S.vz2(q, c) < 30)[0]; if (v) return J(...Z.uDivu(v), { typ: 'dDiv', uv: v.id }, 14); } return false;
}
export function detskaVec(s, c, a) {
  const R = c.rodic?.map((i) => S.cl(s, i)).filter((r) => r?.role === 'osadnik') || [], r = c.ch > .72 || !R.length ? c : R[0], D = S.den(s); switch (a.typ) {
    case 'dPole': { const d = s.didx.get(a.d); if (d?.zrale) { const n = Math.min(d.zrale, 4); d.zrale -= n; r.jidlo += n; if (d.zrale < .3) { d.zrale = 0; d.sklizeno = 1; } } else if (d) d.prace += .5; umi(c, 'pole'); break; }
    case 'dSber': r.jidlo += .9 * (.3 + s.plody * .7); s.plody = Math.max(0, s.plody - .006); break; case 'dDrevo': r.drevo += 1.2; break;
    case 'dUci': umi(c, S.kus(s, NADANI), .5); if (S.rnd(s) < .3) c.roste--; break;
    case 'dMaluje': if (c.tvDen !== (D / 9 | 0)) { c.tvDen = D / 9 | 0; noveDilo(s, c, 'obraz'); } break;
    case 'dSebere': { const d = s.didx.get(a.d), m = d && S.cl(s, d.maj); if (!m || m.jidlo < 2) break; m.jidlo -= 1; c.jidlo += 1; if (S.svedci(s, c, 6).length) { S.zmen(m, c, -.15); R.forEach((q) => S.zmen(m, q, -.08)); S.zapis(s, 'sebralo', { x: c, y: m }, 2); } break; }
    case 'dDiv': c.od = clamp(c.od + .02, 0, .97); break;
  }
}

/* ---------- instituce ---------- */
// Učení, které svatyně drží. Číslo je pořadí v textech.
export const NAUK = 12, naukaTe = (s, p) => { const b = p.nauka && s.stavby.find((q) => q.id === p.nauka); return b ? b.nauka ?? 0 : -1; };
// Vznikne, když se najde někdo, koho to láká, a okolí to aspoň trochu potřebuje. Pevná hranice počtu lidí není.
export function zakladani(s) {
  const L = S.osad(s), n = L.length; if (n < 2) return; const B = s.stavby.filter((b) => !S.CENY[b.typ].deko && b.typ !== 'most'); if (B.length > 44) return; const det = s.lide.filter((p) => p.role === 'dite').length, sp = s.pripady.filter((c) => !c.hot).length, nem = L.filter((p) => p.nem).length, dl = s.dila.length;
  const potreba = { skola: .4 + det * .25, osetrovna: .4 + nem * .4, bylinkar: .7 + nem * .2, galerie: dl * .08, tiskarna: .6 + sp * .1 + dl * .02, vez: 0, fotokomora: .5 + dl * .04, knihovna: .6 + s.dila.filter((d) => ['kniha', 'basen'].includes(d.typ)).length * .1, dul: .8 + L.filter((p) => nadani(p, 'tezba') > .6).length * .1 };
  const T = Object.keys(INSTITUCE), t = S.kus(s, T), { m, f } = INSTITUCE[t], ma = B.filter((b) => b.typ === t).length; if (B.some((b) => b.typ === t && b.hot < 1)) return; const sance = .75 * Math.min(1.2, (n / m) ** 2) * (potreba[t] ?? 1) * .16 ** ma; if (S.rnd(s) > sance) return;
  const zajem = (p) => f.reduce((a, [k, v]) => a + (k === 'nevi' ? 1 - p.vi : NADANI.includes(k) ? nadani(p, k) : p[k]) * v, 0), p = L.filter((q) => q.id !== s.ja && q.dum && q.jidlo > 7 && (q.ch > .72 || !B.some((b) => b.maj === q.id))).sort((a, b) => zajem(b) - zajem(a))[0]; if (!p || zajem(p) < .5) return; const mm = S.mistoStavby(s, t, p), b = mm && S.postav(s, t, mm.x, mm.y, p); if (b) S.zapis(s, 'stavi', { x: p, co: t }, 2);
}
function instituceDen(s, D) {
  const L = S.osad(s); for (const b of s.stavby.slice()) {
    if (b.hot < 1 || S.CENY[b.typ].deko || b.typ === 'most') continue; const m = b.maj && S.cl(s, b.maj); if (!m && !(b.spolu || []).some((i) => S.cl(s, i)?.role === 'osadnik') && !b.vsem) { b.pusto = (b.pusto || 0) + 1; if (S.rnd(s) < .05) { const f = INSTITUCE[b.typ]?.f, p = S.kus(s, L.filter((q) => q.id !== s.ja && S.vz2(q, b) < 34)); if (p && (!f || S.rnd(s) < .6)) zaberStavbu(s, p, b); } else if (b.pusto > 70) { S.zbour(s, b); continue; } } else if (b.pusto) b.pusto = 0;
    if (m && S.rnd(s) < .0035) { const p = L.filter((q) => q !== m && q.id !== s.ja && q.ch > .62 && q.po < .4 && q.od > .55 && S.vz2(q, b) < 30 && S.vztah(q, m) < .1)[0]; if (p) { zaberStavbu(s, p, b); continue; } }
    const K = m?.role === 'osadnik' ? [m] : (b.spolu || []).map((i) => S.cl(s, i)).filter((p) => p?.role === 'osadnik'), bl = () => blizko(s, b, 32);
    switch (b.typ) {
      case 'svatyne': { b.nauka ??= Math.floor(S.rnd(s) * NAUK); const O = bl(), V = O.filter((p) => p.nauka === b.id), n = b.nauka; for (const p of O) if (!p.nauka && p.id !== s.ja && S.rnd(s) < .02 + p.vi0 * .05 + (K[0] ? nadani(K[0], 'kazani') * .04 + S.vztah(p, K[0]) * .05 : 0)) p.nauka = b.id; else if (p.nauka === b.id && S.rnd(s) < .006) p.nauka = 0;
        for (const p of V) { if (K[0] && K[0] !== p && p.jidlo > 9 && S.rnd(s) < .1) { p.jidlo -= .5; K[0].jidlo += .5; } if (n === 2) { const q = S.kus(s, V); if (q !== p && p.jidlo > q.jidlo + 6) { p.jidlo -= 1.5; q.jidlo += 1.5; S.zmen(q, p, .05); } } if (n === 3) p.dr = clamp(p.dr - .002, .03, 1); if (n === 5) p.od = clamp(p.od + .002, 0, .97); if (n === 7) p.ch = clamp(p.ch + .002, 0, .97); if (n === 8) { p.zamer = 0; p.po = clamp(p.po + .001, 0, .97); } if (n === 9 && S.rnd(s) < .1) p.drevo += 1; if (n === 10 && S.rnd(s) < .02) p.look = { ...p.look, klobouk: 1 + b.id % (PODOBA.klobouk[1] - 1) }; }
        if (n < 2 && V.length > 2 && S.rnd(s) < .07) { prej(s, b.id, n ? 'dest' : 'slunce', .3 + V.length * .06, 3); S.zapis(s, 'obrad', { n: V.length, jak: n ? 'ppdest' : 'ppslunce', mx: b.x, my: b.y }, 3); } const jina = s.stavby.find((q) => q.typ === 'svatyne' && q.hot >= 1 && q !== b); if (jina && b.id < jina.id && S.rnd(s) < .03) { const A = S.kus(s, V), C = S.kus(s, L.filter((p) => p.nauka === jina.id)); if (A && C && A !== C) { S.zmen(A, C, -.25); S.zmen(C, A, -.25); S.zapis(s, 'dveNauky', { x: A, y: C }, 3); } } break; }
      case 'skola': { const u = K[0]; if (!u) break; umi(u, 'uceni', .3); const C = s.lide.filter((c) => c.role === 'dite' && S.vz2(b, c) < 38); for (const c of C) { if (S.rnd(s) < .15) umi(c, cimJe(u).find((k) => k !== 'uceni') || S.kus(s, NADANI), .5); if (u.nauka && S.rnd(s) < .05) c.nauka = u.nauka; for (const k of ['ch', 'po', 'od']) c[k] = clamp(c[k] + (u[k] - c[k]) * .004, .03, .97); } const O = bl().filter((p) => p !== u); const p = S.kus(s, O); if (p && S.rnd(s) < .3) umi(p, S.kus(s, NADANI)); break; }
      case 'tiskarna': { if ((D + b.id) % 4) break; noviny(s, b, K[0]); break; }
      case 'laborator': { if (S.rnd(s) > .035) break; const u = S.rnd(s), O = bl(); let jak; if (u < .25) { jak = 'vlek'; O.forEach((p) => { p.nem = null; p.nem2 = []; p.imun = D + 12; }); } else if (u < .45) { jak = 'vmobil'; O.forEach((p) => { if (S.rnd(s) < .6) p.mobil = 1; }); } else if (u < .62) { jak = 'vmor'; const t = S.kus(s, Object.keys(NEMOCI).filter((k) => NEMOCI[k].sir)); O.slice(0, 3).forEach((p) => Z.onemocni(s, p, .3, t)); } else if (u < .8) { jak = 'vpocasi'; prej(s, b.id, S.rnd(s) < .5 ? 'dest' : 'slunce', 1.2, 5); } else { jak = 'vhnuj'; s.domy.forEach((d) => { if (d.maj && S.vz2(d, b) < 34) d.ur = Math.min(1.15, d.ur + .15); }); } if (K[0]) umi(K[0], 'vynalez'); S.zapis(s, 'vynalez', { jak, mx: b.x, my: b.y }, 4); const sv = stoji(s, 'svatyne')[0]; if (sv && S.rnd(s) < .4) { const kn = S.cl(s, sv.maj); if (kn && K[0] && kn !== K[0]) { const z = sum(kn.id, K[0].id, 3) > .55 ? 1 : -1; S.zmen(kn, K[0], .2 * z); S.zmen(K[0], kn, .2 * z); S.zapis(s, z > 0 ? 'spoluInst' : 'sporInst', { x: K[0], y: kn }, 3); } } break; }
      case 'knihovna': for (const p of bl()) if (S.rnd(s) < .03) umi(p, S.kus(s, NADANI), .5); break;
      case 'galerie': { if ((D + b.id) % 9) break; const V = s.dila.filter((d) => d.maj || d.aut); if (!V.length) break; const d = S.kus(s, V), O = bl(), A = S.cl(s, d.hl[2]); let n = 0; O.forEach((p) => { if (libi(p, d)) { n++; if (A) S.zmen(p, A, .07); } }); if (O.length > 1) S.zapis(s, 'vystava', { x: d.hl, n, mx: b.x, my: b.y }, 2); break; }
      case 'osetrovna': for (const p of bl()) if (p.nem) { p.nem.sila -= .09; p.nem.pece = D; if (K[0] && K[0] !== p) { umi(K[0], 'leceni', .3); if (p.jidlo > 3) { p.jidlo -= .3; K[0].jidlo += .3; } S.zmen(p, K[0], .04); } } break;
      case 'pekarna': K.forEach((p) => { p.jidlo += .5 / Math.sqrt(K.length); }); for (const p of bl()) if (p.jidlo > 2 && S.rnd(s) < .15) { p.jidlo += .4; S.vic(p, .004); } break;
      case 'dul': K.forEach((p) => { if (S.rnd(s) < .3) dejVec(p, S.rnd(s) < .75 ? 'kamen' : S.rnd(s) < .7 ? 'kov' : 'krystal'); }); break;
      case 'podium': { if ((D + b.id) % 7) break; const O = bl(), p = O.sort((a, c) => nadani(c, 'pisen') + sum(c.id, D) - nadani(a, 'pisen') - sum(a.id, D))[0]; if (!p || O.length < 3) break; umi(p, 'pisen'); const rad = nadani(p, 'pisen') + S.rnd(s) * .5 > .7; O.forEach((q) => { if (q !== p) S.zmen(q, p, rad ? .08 : -.03); if (rad) S.vic(q, .01); }); S.zapis(s, rad ? 'koncert' : 'koncertN', { x: p, n: O.length }, 2); break; }
      case 'fotokomora': if (S.rnd(s) < .12) { const p = S.kus(s, bl()); if (p) p.mobil = 1; } if (S.rnd(s) < .04 && K[0] && K[0].id !== s.ja) { K[0].mobil = 1; vyfot(s, K[0], S.kus(s, s.dila.filter((d) => d.maj !== K[0].id))); } break;
      case 'nadrazi': s.ryby = clamp(s.ryby + .004, .02, 1); K.forEach((p) => { p.jidlo += .5 / Math.sqrt(K.length); }); if (S.rnd(s) < .02 && L.length < (s.strop || 80)) Z.prijdou(s, 1 + (S.rnd(s) < .3)); break;
      case 'hvezdarna': if (S.rnd(s) < .04) { const p = S.kus(s, bl()); if (p) { S.vic(p, .05); umi(p, 'vynalez'); } if (S.rnd(s) < .15) S.zapis(s, 'predpoved', { jak: s.sucho > .55 ? 'psucho' : 'pdest', mx: b.x, my: b.y }, 2); } break;
      case 'sapito': { if ((D + b.id) % 8) break; const O = bl(); if (O.length < 3) break; O.forEach((p) => { const q = S.kus(s, O); if (q !== p) S.zmen(p, q, .06); if (p.jidlo > 4) { p.jidlo -= .4; K.forEach((r) => { r.jidlo += .4 / K.length; }); } }); S.zapis(s, 'cirkus', { n: O.length, mx: b.x, my: b.y }, 2); break; }
      case 'cajovna': { const O = bl(); if (O.length > 1) for (let i = 0; i < 2; i++) { const p = S.kus(s, O), q = S.kus(s, O); if (p !== q) { S.zmen(p, q, .05); S.zmen(q, p, .05); S.vic(p, .006); if (p.jidlo > 4 && K[0] && K[0] !== p) { p.jidlo -= .3; K[0].jidlo += .3; } } } break; }
      case 'rybarna': K.forEach((p) => { if (s.ryby > .3) { p.jidlo += .7 / Math.sqrt(K.length); umi(p, 'rybareni', .2); } }); s.ryby = clamp(s.ryby - .002, .02, 1); break;
      case 'hrncirna': if (K[0] && S.rnd(s) < .1) { umi(K[0], 'socha', .5); const p = S.kus(s, bl()); if (p && p !== K[0] && p.jidlo > 4) { p.jidlo -= 1; K[0].jidlo += 1; S.zmen(p, K[0], .05); } if (S.rnd(s) < .15 && K[0].id !== s.ja) noveDilo(s, K[0], 'socha'); } break;
      case 'krejci': if (S.rnd(s) < .07) { const p = S.kus(s, bl()); if (p && p.id !== s.ja && p !== K[0] && p.jidlo > 5) { p.jidlo -= 1; if (K[0]) K[0].jidlo += 1; p.look.saty = Math.floor(S.rnd(s) * 20); p.look.vzor = Math.floor(S.rnd(s) * 11); S.vic(p, .02); S.zapis(s, 'satyN', { x: p, mx: b.x, my: b.y }, 1); } } break;
      case 'holic': if (S.rnd(s) < .07) { const p = S.kus(s, bl()); if (p && p.id !== s.ja && !p.look.hlava) { p.look.uces = Math.floor(S.rnd(s) * 14); S.vic(p, .02); if (K[0] && K[0] !== p) S.zmen(p, K[0], .06); S.zapis(s, 'ucesN', { x: p, mx: b.x, my: b.y }, 1); } } break;
      case 'kino': { if ((D + b.id) % 6) break; const O = bl(); if (O.length < 3) break; const rad = S.rnd(s) < .7; O.forEach((p) => { S.vic(p, rad ? .02 : -.005); const q = S.kus(s, O); if (rad && q !== p) S.zmen(p, q, .04); }); S.zapis(s, rad ? 'kinoA' : 'kinoN', { n: O.length, mx: b.x, my: b.y }, 2); break; }
      case 'koupaliste': { const zima = S.obdobi(s) === 3; for (const p of bl()) if (!zima && S.rnd(s) < .12) { S.vic(p, .01); if (p.nem) p.nem.sila -= .03; const q = S.kus(s, bl()); if (q !== p) S.zmen(p, q, .03); } break; }
      case 'utulek': { if (!K[0] || S.rnd(s) > .035 || s.zver.length > 60) break; const p = S.kus(s, bl()); if (!p || p.id === s.ja) break; const z = Z.novaZver(s, S.kus(s, ['kocka', 'pes', 'jezek', 'liska', 'sova', 'zelva', 'papousek']), p, b.x + 1, b.y + 2); if (z) { S.zmen(p, K[0], .12); S.zapis(s, 'utulekZ', { x: p, mx: b.x, my: b.y }, 2); } break; }
      case 'posta': { const X = S.osad(s); if (X.length < 3) break; const p = S.kus(s, bl()), q = S.kus(s, X); if (p && q && p !== q && S.rnd(s) < .4) { const v = S.vztah(p, q); S.zmen(q, p, v > -.1 ? .07 : -.05); if (S.rnd(s) < .12) { const w = S.kus(s, X); if (w !== q && w !== p) { S.zmen(w, p, .05); S.zapis(s, 'dopisO', { x: p, y: w, mx: b.x, my: b.y }, 1); } } } break; }
      case 'muzeum': { if ((D + b.id) % 10) break; const O = bl(); if (!O.length) break; O.forEach((p) => { umi(p, S.kus(s, NADANI), .15); S.vic(p, .006); }); if (K[0] && S.rnd(s) < .4) dejVec(K[0], S.kus(s, ZBOZI)); S.zapis(s, 'muzeumV', { n: O.length, mx: b.x, my: b.y }, 1); break; }
      case 'rampa': { const p = S.kus(s, bl()); if (!p || S.rnd(s) > .2) break; if (S.rnd(s) < .1 + (1 - p.od) * .1) { if (Z.onemocni(s, p, .2, 'rana')) S.zapis(s, 'rampaP', { x: p, mx: b.x, my: b.y }, 1); } else { p.od = clamp(p.od + .006, 0, .97); S.vic(p, .015); bl().slice(0, 4).forEach((q) => { if (q !== p) S.zmen(q, p, .03); }); } break; }
      case 'bludiste': { if (S.rnd(s) > .08) break; const O = bl(), p = S.kus(s, O), q = S.kus(s, O); if (!p || !q || p === q) break; const v = S.rnd(s) < .7 ? .14 : -.08; S.zmen(p, q, v); S.zmen(q, p, v); S.zapis(s, v > 0 ? 'bludA' : 'bludN', { x: p, y: q, mx: b.x, my: b.y }, 1); break; }
      case 'vetes': { const p = S.kus(s, bl()), q = K[0]; if (p && q && p !== q) { if (!vymen(s, p, q) && p.drevo > 14) { p.drevo -= 3; dejVec(p, S.kus(s, ZBOZI)); q.drevo += 3; } } break; }
    }
  }
}
// Noviny píšou, co jejich majitele zajímá. Nemusí to být pravda.
function noviny(s, b, m) {
  const L = blizko(s, b, 44), X = S.osad(s); if (L.length < 3) return; const u = S.rnd(s), uz = { mx: b.x, my: b.y }, af = X.filter((p) => p.mil && p.par);
  if (af.length && u < .3) { odhal(s, S.kus(s, af), 'noviny'); return; } if (s.dila.length && u < .5) { const d = S.kus(s, s.dila), A = S.cl(s, d.hl[2]); L.forEach((p) => { if (A && libi(p, d)) S.zmen(p, A, .05); }); S.zapis(s, 'novinyD', { x: d.hl, ...uz }, 2); return; }
  if (m && m.po < .5 && u < .75) { const o = X.filter((p) => p !== m && p.id !== m.par).sort((a, c) => S.vztah(m, a) - S.vztah(m, c))[0]; if (o) { L.forEach((p) => { if (p !== o && p.vi > .3) S.zmen(p, o, -.09); }); S.zmen(o, m, -.2); S.zapis(s, 'novinyL', { x: o, ...uz }, 3); return; } } if (u > .93) { s.prani.length && S.zapis(s, 'novinyP', uz, 1); }
}

/* ---------- každý den ---------- */
export function novyDen(s) {
  const D = S.den(s); if (s.strhlo === D && s.nast.zivly) { Z.spust(s, 'boure'); S.zapis(s, 'strhlo', { mx: s.stred.x, my: s.stred.y }, 4); } laskyDen(s, D); nasiliDen(s); instituceDen(s, D); zakladani(s);
  for (const p of S.osad(s)) { if (p.nauka && !s.stavby.some((b) => b.id === p.nauka)) p.nauka = 0; if (maVec(p, 'kov') >= 1 && !(p.nastroj > s.t)) { dejVec(p, 'kov', -1); p.nastroj = s.t + DEN * 9; } }
  for (const d of s.dila) if (d.maj && !s.idx.has(d.maj)) d.maj = 0;
}

/* ---------- dohody navíc ---------- */
export function postoj(s, p, n, d) {
  if (n.typ === 'dilo') { d.nouze = (s.dila.some((q) => q.aut[2] === p.id) ? .25 : -.05); d.chce = (p.ch - .5) * .3; d.vira = (p.vi - .5) * .4; } if (n.typ === 'volnost') { d.chce = (p.od - .5) * .5 + (p.mil ? .2 : -.05); d.vira = (p.vi - .5) * .3; }
  if (n.typ === 'pomsta') { d.strach = (p.od - .5) * .4; d.spor = Math.min(.25, s.pripady.filter((c) => ['vrazda', 'napadeni'].includes(c.typ) && S.den(s) - c.den < 40).length * .12); d.vira = (.55 - p.vi) * .3; } if (n.typ === 'spolecne') { d.chce = -(p.ch - .4) * .7; d.vira = (p.vi - .45) * .7; d.zrno = p.jidlo < 5 ? .15 : -.03; } if (n.typ === 'detiHra') { d.nouze = p.jidlo < 5 ? -.2 : .04; d.vira = (p.vi - .45) * .3; d.koho = (sum(p.id, 41, 3) - .5) * .5; }
}
export function navrh(s, p, ma, u) { if (s.dila.length > 5 && !ma('dilo') && u < .06 && vadi(p)) return [.44, { typ: 'dilo' }]; if (p.od > .6 && !ma('volnost') && u > .06 && u < .09) return [.43, { typ: 'volnost' }]; if (s.poc.zabito && !ma('pomsta') && p.od > .5 && u < .2) return [.46, { typ: 'pomsta' }]; if (p.ch < .35 && p.vi > .5 && !ma('spolecne') && u > .3 && u < .36) return [.46, { typ: 'spolecne' }]; if (!ma('detiHra') && u > .4 && u < .45 && s.lide.some((c) => c.role === 'dite') && sum(p.id, 41, 3) > .6) return [.44, { typ: 'detiHra' }]; return null; }
// Mezi lidmi, kteří mají věci dohromady, se braní nebere jako spor.
export const vPoradku = (s, typ, p, q) => ['kradez', 'zvire', 'vzalDilo', 'zabral'].includes(typ) && !!q && s.dohody.some((d) => d.typ === 'spolecne' && d.kdo.includes(p.id) && d.kdo.includes(q.id));

/* ---------- co s tím může hráč ---------- */
export function hrac(s, a, p, q) {
  const D = S.den(s), O = q && q.role === 'osadnik' && q !== p, h = (x, y, co, c = 0) => { p.cek = 0; p.spi = 0; return { ok: S.jdi(s, p, x, y, co, c) }; };
  switch (a.typ) {
    case 'tvor': if (!DILA.includes(a.co)) return { ok: false }; if (p.tvDen === D) return { ok: false, uz: 1 }; p.tvDen = D; return h(p.x, p.y + .2, { typ: 'tvori', d: a.co, mot: a.mot, naz: a.naz }, 20);
    case 'tez': { if (p.tzDen !== D) { p.tzDen = D; p.tzN = 0; } if (p.tzN >= 5) return { ok: false, uz: 1 }; const m = dulKde(s, p) || dulKde(s, p) || dulKde(s, p); if (!m) return { ok: false }; p.tzN++; return h(...m, tezCo(s, m), 16); }
    case 'foti': { const d = s.dila.find((r) => r.id === a.i); return { ok: !!vyfot(s, p, d, !!a.zaSve) }; }
    case 'prihlas': { const d = s.dila.find((r) => r.id === a.i); if (!d || d.maj !== p.id || d.hl[2] === p.id) return { ok: false }; d.hl = jmeno(p); if (d.aut[2] !== p.id) ozvySe(s, p, d); return { ok: true }; }
    case 'dejDilo': { const d = s.dila.find((r) => r.id === a.i); if (!d || d.maj !== p.id || !O) return { ok: false }; d.maj = q.id; const l = libi(q, d); S.zmen(q, p, l ? .2 : .05); S.pamatuj(q, 'dal', p); return { ok: true, libi: l ? 1 : 0 }; }
    case 'vezmiDilo': { const d = s.dila.find((r) => r.id === a.i), m = d && S.cl(s, d.maj); if (!d || d.maj === p.id) return { ok: false }; if (!m) { d.maj = p.id; return { ok: true }; } return h(m.x + .8, m.y + .3, { typ: 'bereDilo', i: d.id }, 2); }
    case 'znicDilo': { const i = s.dila.findIndex((r) => r.id === a.i && r.maj === p.id); if (i < 0) return { ok: false }; const d = s.dila[i], A = S.cl(s, d.aut[2]); s.dila.splice(i, 1); if (A && A !== p) S.zmen(A, p, -.2); return { ok: true }; }
    case 'dejVec': if (!q || q === p || !ZBOZI.includes(a.co) || maVec(p, a.co) < 1) return { ok: false }; dejVec(p, a.co, -1); dejVec(q, a.co); S.zmen(q, p, .05 + chut(q, a.co) * .2); return { ok: true, libi: chut(q, a.co) > .5 ? 1 : 0 };
    case 'vymen': return O && !S.odmita(s, q, p) && S.vztah(q, p) > -.3 ? { ok: vymen(s, p, q) } : { ok: false };
    case 'svadej': { if (!smi(p, q) || p.mil === q.id) return { ok: false }; if (q.svDen === D) return { ok: false, uz: 1 }; q.svDen = D; const ok = !q.mil && !p.mil && p.par !== q.id && S.vztah(q, p) > .25 && pokuseni(s, q, p) + S.rnd(s) * .3 + (p.vloha === 'svudce' ? .3 : 0) > .7; if (ok) zacniPomer(s, p, q); else S.zmen(q, p, S.vztah(q, p) > .3 ? .01 : -.08); return { ok }; }
    case 'konecPomeru': if (!q || p.mil !== q.id) return { ok: false }; ukonciPomer(s, p); S.zmen(q, p, -.3); return { ok: true };
    case 'prozrad': { if (!O || !q.mil || !q.par) { if (q) S.zmen(q, p, -.1); return { ok: false }; } S.zmen(q, p, -.5); S.pamatuj(q, 'pomluva', p); return { ok: odhal(s, q, 'pomluva') }; }
    case 'zabij': if (!smiZabit(s, p, q)) return { ok: false }; return utok(s, p, q, 'zast');
    case 'zaberDum': return zaberDum(s, p, a.b); case 'zaberStavbu': return zaberStavbu(s, p, a.b);
    case 'vsem': if (!a.b || a.b.maj !== p.id || !s.stavby.includes(a.b)) return { ok: false }; a.b.maj = null; a.b.vsem = 1; blizko(s, a.b, 30).forEach((r) => S.zmen(r, p, .06)); S.zapis(s, 'vsem', { x: p, co: a.b.typ }, 3); return { ok: true };
    case 'prosba': if (!['dest', 'slunce', 'mlha'].includes(a.co)) return { ok: false }; if (p.prosDen === D) return { ok: false, uz: 1 }; p.prosDen = D; return h(p.x, p.y + .2, { typ: 'prosi', co: a.co }, 10);
    case 'pridejSe': { const b = a.b; if (!b || b.typ !== 'svatyne' || b.hot < 1) return { ok: false }; p.nauka = p.nauka === b.id ? 0 : b.id; return { ok: true }; }
    case 'nauka': { const b = a.b; if (!b || b.typ !== 'svatyne' || b.maj !== p.id || !(a.n >= 0 && a.n < NAUK)) return { ok: false }; b.nauka = Math.floor(a.n); return { ok: true }; }
    case 'uc': if (!q || q === p || !(q.role === 'dite' || q.role === 'osadnik')) return { ok: false }; if (q.ucDen === D) return { ok: false, uz: 1 }; q.ucDen = D; umi(p, 'uceni'); umi(q, NADANI.includes(a.co) ? a.co : S.kus(s, NADANI)); S.zmen(q, p, .07); return { ok: true };
  } return null;
}
export function karta(s, k, volba) {
  const p = S.ja(s), q = k.kdo && S.cl(s, k.kdo), D = S.den(s); if (!p || !q) return {};
  if (k.typ === 'svadi') { if (volba === 'ano') { if (p.mil) ukonciPomer(s, p); zacniPomer(s, p, q); } else S.zmen(q, p, -.08); return { ok: true }; }
  if (k.typ === 'nevera') { const m = S.cl(s, k.s); if (volba === 'odpust') { ukonciPomer(s, q); S.zmen(q, p, .2); } else if (volba === 'rozejdi') { if (p.par === q.id) Z.rozejdi(s, p); } else if (volba === 'nevadi') S.zmen(q, p, .1); else if (volba === 'rvacka' && m) { S.zmen(m, p, -.4); if (p.si + S.rnd(s) * .5 > m.si) Z.onemocni(s, m, .35, 'rana'); else Z.onemocni(s, p, .3, 'rana'); } return { ok: true }; }
  if (k.typ === 'opis') { if (volba === 'vadi') { S.zmen(p, q, -.2); S.pripad(s, 'opsal', q, p, .8, []); s.karty = s.karty.filter((c) => c.typ !== 'pripad' || S.den(s) !== D || s.pripady.find((r) => r.id === c.c)?.typ !== 'opsal'); const c = s.pripady[s.pripady.length - 1]; if (c?.typ === 'opsal') s.karty.push({ typ: 'pripad', c: c.id }); } else S.zmen(q, p, .15); return { ok: true }; } return {};
}

/* ---------- zásahy ---------- */
export function spust(s, typ) {
  const D = S.den(s), L = S.osad(s), vsem = (f) => L.forEach(f), uz = { mx: s.stred.x, my: s.stred.y };
  switch (typ) {
    case 'dest': case 'slunce': case 'mlha': return prej(s, 0, typ, 1.4, 4);
    case 'zlato': vsem((p) => { dejVec(p, 'zlato', 1 + Math.floor(S.rnd(s) * 5)); if (S.rnd(s) < .5) dejVec(p, 'krystal', 2); }); break;
    case 'mobily': vsem((p) => { p.mobil = 1; }); break; case 'bezMobilu': vsem((p) => { p.mobil = 0; }); break;
    case 'pravda': { let n = 0; for (const p of L) if (p.mil && p.par && s.idx.has(p.id) && odhal(s, p, 'pravda')) n++; for (const c of s.lide.slice()) if (c.prav && pravyRodic(s, c)) n++; for (const d of s.dila) d.hl = d.aut; S.zapis(s, typ, { n, ...uz }, 5); return true; }
    case 'umeni': vsem((p) => noveDilo(s, p, S.kus(s, DILA))); break;
    case 'zarlivost': vsem((p) => { const r = p.par && S.cl(s, p.par); if (r) S.zmen(p, r, -.5); }); break;
    case 'pomery': { let n = 0; for (const p of L) { if (p.mil || p.id === s.ja) continue; const q = S.kus(s, L.filter((r) => r.id !== s.ja && !r.mil && r.id !== p.par && smi(p, r))); if (q && zacniPomer(s, p, q)) n++; } if (!n) return false; break; }
    case 'krevMsta': { if (!s.nast.krev || L.length < 4) return false; let n = 0; for (let i = 0; i < 4; i++) { const p = S.kus(s, L), q = S.kus(s, L); if (p !== q && p.id !== s.ja) { p.zamer = { q: q.id, proc: 'zast' }; S.zmen(p, q, -1); n++; } } if (!n) return false; break; }
    case 'dospeli': { const C = s.lide.filter((c) => c.role === 'dite'); if (!C.length) return false; C.forEach((c) => Z.vyrost(s, c)); break; }
    case 'leky': vsem((p) => { p.nem = null; p.nem2 = []; }); break;
    case 'mor': { let n = 0; for (const k of Object.keys(NEMOCI)) if (NEMOCI[k].sir) for (let i = 0; i < 2; i++) { const p = S.kus(s, L); if (p && Z.onemocni(s, p, .3, k)) n++; } if (!n) return false; break; }
    case 'instituce': { let n = 0; for (let i = 0; i < 24 && n < 5; i++) { const t = S.kus(s, Object.keys(INSTITUCE)), p = S.kus(s, L); if (!p || s.stavby.length > 90) break; const m = S.mistoStavby(s, t, p), b = m && S.postav(s, t, m.x, m.y, p); if (b) { b.hot = 1; b.dr = S.CENY[t].drevo; S.obsad(s, b); n++; } } if (!n) return false; S.zapis(s, typ, { n, ...uz }, 5); return true; }
    case 'bezPanu': { let n = 0; for (const b of s.stavby) if (b.maj || b.spolu) { b.maj = null; b.spolu = null; b.vsem = 0; n++; } for (const w of s.studny) w.maj = w.pan = null; if (!n) return false; break; }
    case 'hlavy': vsem((p) => { p.look = { ...p.look, hlava: Math.floor(S.rnd(s) * PODOBA.hlava[1]) }; }); break;
    case 'uroda': s.domy.forEach((d) => { if (d.maj && d.pole.length) { d.ur = 0; d.dnu = 0; d.zrale = S.uroda(s, d) * 1.1; d.ur0 = 1; s.zmena.add(d); } }); break;
    case 'dlouhaNoc': s.tmaDo = s.t + DEN * 4; break;
    case 'obrazy': { if (L.length < 2 || !s.dila.length) return false; s.dila.forEach((d) => { d.maj = S.kus(s, L).id; }); break; }
    default: return C.spust(s, typ);
  } S.zapis(s, typ, uz, 5); return true;
}
export function kouzlo(s, p, k) {
  const O = p.role === 'osadnik'; switch (k) {
    case 'mobil': p.mobil = p.mobil ? 0 : 1; return true; case 'zlato': dejVec(p, 'zlato', 5); return true; case 'umelec': { for (const t of DILA) noveDilo(s, p, t); return true; }
    case 'zamiluj': { if (!O || p.mil) return false; const q = S.kus(s, S.osad(s).filter((r) => !r.mil && r.id !== p.par && smi(p, r))); return !!q && zacniPomer(s, p, q); }
    case 'nakazit': { if (!O) return false; const t = S.kus(s, Object.keys(NEMOCI).filter((r) => p.nem?.typ !== r && !(p.nem2 || []).some((n) => n.typ === r))); return !!t && Z.onemocni(s, p, .35, t, 1); }
    case 'smrt': if (!O) return false; Z.zemri(s, p, 'zasah'); return true;
  } return C.kouzlo(s, p, k);
}
// Co chybí nebo je poškozené, srovná do bezpečného tvaru.
export function dopln(s) { s.dila ||= []; s.prani ||= []; s.unava ||= {}; for (const p of s.lide) if (p.mobil === undefined) p.mobil = sum(p.id, 5, 29) > .66 ? 1 : 0; }
export function oprav(s) {
  const L = new Map(s.lide.map((p) => [p.id, p])), jm = (j) => Array.isArray(j) && typeof j[0] === 'string' && Number.isFinite(j[2]); s.dila = (Array.isArray(s.dila) ? s.dila : []).filter((d) => d && DILA.includes(d.typ) && jm(d.aut) && jm(d.hl) && d.mot >= 0 && d.mot < MOTIVU && Number.isFinite(d.id)); s.dila.forEach((d) => { if (!L.has(d.maj)) d.maj = 0; d.naz = typeof d.naz === 'string' ? d.naz.slice(0, 40) : ''; if (!Number.isFinite(d.sm)) d.sm = 1; });
  s.prani = (Array.isArray(s.prani) ? s.prani : []).filter((q) => q && ['dest', 'slunce', 'mlha'].includes(q.co) && Number.isFinite(q.sila) && Number.isFinite(q.do)); if (!s.unava || typeof s.unava !== 'object') s.unava = {}; for (const k in s.unava) if (!Number.isFinite(s.unava[k])) delete s.unava[k];
  for (const p of s.lide) { if (p.mil && !(L.get(p.mil)?.mil === p.id && p.role === 'osadnik' && L.get(p.mil).role === 'osadnik')) p.mil = 0; if (p.veci !== undefined) { const o = {}; for (const k in p.veci || {}) if (ZBOZI.includes(k) && p.veci[k] > 0 && Number.isFinite(p.veci[k])) o[k] = p.veci[k]; p.veci = o; } if (p.um !== undefined) { const o = {}; for (const k in p.um || {}) if (Number.isFinite(p.um[k])) o[k] = p.um[k]; p.um = o; } if (p.zamer && !L.has(p.zamer.q)) p.zamer = 0;
    const n = [p.nem, ...(Array.isArray(p.nem2) ? p.nem2 : [])].filter((q) => q && typeof q === 'object' && Number.isFinite(q.sila) && Number.isFinite(q.od)); n.forEach((q) => { if (!NEMOCI[q.typ]) q.typ = 'horecka'; }); if (p.nem !== undefined || n.length) p.nem = n[0] || null; if (p.nem2 !== undefined || n.length > 1) p.nem2 = n.slice(1); }
  for (const b of s.stavby) if (b.nauka !== undefined && !(Number.isInteger(b.nauka) && b.nauka >= 0 && b.nauka < NAUK)) b.nauka = 0;
}
