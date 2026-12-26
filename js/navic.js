// Unruled – co přibylo ve verzi 0.8: stavby, zvířata, dohody, zásahy, úpravy krajiny i lidí. Stejná náhoda, stejný JSON stav, žádný DOM.
import { MW, MH, VODA, TRAVA, SKALA, BROD, MOST, ix, uvnitr, volno, sum } from './krajina.js';
import * as S from './sim.js';
import * as Z from './zivot.js';
import * as OS from './osudy.js';
import { VEKR, DOHODY2, HLIDA, JEZDI, PODOBA, DEKO2, POUZIT, VLOHY, VLASTNOSTI, ROZSAH, KRAJU } from './veci.js';
const DEN = 240, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), blizko = (s, b, r) => S.osad(s).filter((p) => S.vz2(b, p) < r);
const majitele = (s, b) => (b.maj ? [b.maj] : b.spolu || []).map((i) => S.cl(s, i)).filter((p) => p?.role === 'osadnik');
const stoji = (s, typ) => s.stavby.filter((b) => b.typ === typ && b.hot >= 1);
export const volneMisto = (s, x, y, r) => { for (let i = 0; i < 90; i++) { const X = clamp(x + (S.rnd(s) - .5) * 2 * r, 1, MW - 2), Y = clamp(y + (S.rnd(s) - .5) * 2 * r, 1, MH - 2); if (volno(s.k, X | 0, Y | 0)) return [X, Y]; } return null; };
export const pren = (s, p, x, y) => { p.x = x; p.y = y; p.kam = null; p.co = null; p.cek = 4; p.spi = 0; p.nese = 0; };

/* ---------- podoba ---------- */
// Cokoliv, co přijde zvenku (uložená hra, úprava), se srovná do povolených mezí.
export function srovnej(L) { const o = L && typeof L === 'object' ? { ...L } : {}; o.z = o.z ? 1 : 0; for (const k in PODOBA) { const v = Math.floor(+o[k]); o[k] = v >= 0 && v < PODOBA[k][1] ? v : 0; } return o; }
export const zvlastni = (s) => S.rnd(s) < [0, .05, .75][s.nast.obyv ?? 1];

/* ---------- vlohy hráče ---------- */
export function vloha(s, p, i) {
  const k = VLOHY[i] || 'nic'; p.vloha = k === 'nic' ? 0 : k; if (k === 'sila') p.si = .98; if (k === 'bohac') { p.jidlo += 45; p.drevo += 45; } if (k === 'poutnik') { p.jidlo = 2; p.drevo = 0; p.od = .95; } if (k === 'zver') for (const t of ['pes', 'kocka', 'kun', 'husa', 'zelva']) Z.novaZver(s, t, p); if (k === 'malir') { OS.umi(p, 'obraz', 20); p.mobil = 0; OS.noveDilo(s, p, 'obraz'); } if (k === 'hornik') { OS.umi(p, 'tezba', 20); OS.dejVec(p, 'kamen', 6); OS.dejVec(p, 'kov', 2); } if (k === 'lecitel') OS.umi(p, 'leceni', 20); if (k === 'prorok') OS.umi(p, 'kazani', 20); if (k === 'sberatel') for (const t of ['kamen', 'kov', 'zlato', 'krystal']) OS.dejVec(p, t, 4); if (k === 'telefon') p.mobil = 1; if (k === 'starec') p.nar = S.den(s) - 8 * VEKR; sedlej(s);
}
export const rychlost = (p) => (1.12 - (100 - (p.at?.[1] ?? 50)) / 420) * (p.jizda ? 1.45 : 1) * (p.vloha === 'nohy' ? 1.35 : 1);
export function sedlej(s) { const J = new Set(s.zver.filter((z) => JEZDI.includes(z.typ)).map((z) => z.maj)); for (const p of s.lide) p.jizda = J.has(p.id) ? 1 : 0; }
export const hlida = (s, m) => s.zver.some((z) => z.maj === m.id && HLIDA.includes(z.typ));
export const maDraka = (s, p) => s.zver.some((z) => z.typ === 'drak' && z.maj === p.id);
export const schovano = (s, p) => s.stavby.some((b) => b.typ === 'bunkr' && b.hot >= 1 && (b.maj === p.id || b.spolu?.includes(p.id)));
export const uPily = (s, p) => s.stavby.some((b) => b.typ === 'pila' && b.hot >= 1 && S.vz2(b, p) < 30);

/* ---------- co dělají stavby každý den ---------- */
function stavbyDen(s, D) {
  const o = S.obdobi(s);
  for (const b of s.stavby.slice()) {
    if (b.hot < 1 || !s.stavby.includes(b)) continue; const K = majitele(s, b), dej = (n) => K.forEach((p) => { p.jidlo += n / Math.sqrt(K.length); });
    switch (b.typ) {
      case 'vcelin': if (o < 3) { dej(.6); for (const d of s.domy) if (d.maj && d.ur > 0 && Math.hypot(d.x - b.x, d.y - b.y) < 15) d.ur = Math.min(1.15, d.ur + .006); } break;
      case 'sadky': dej(o === 3 ? .5 : .75); s.ryby = clamp(s.ryby + .008, .02, 1); break;
      case 'skola': { const C = s.lide.filter((c) => c.role === 'dite' && S.vz2(b, c) < 38); C.forEach((c) => { if (S.rnd(s) < .4) c.roste--; const q = S.kus(s, C); if (q !== c) { S.zmen(c, q, .03); S.zmen(q, c, .03); } }); break; }
      case 'knihovna': for (const p of blizko(s, b, 32)) for (const i in p.vz) if (p.vz[i] < 0) p.vz[i] *= .94; break;
      case 'divadlo': { if ((D + b.id) % 6) break; const L = blizko(s, b, 36); if (L.length < 3) break; const pad = S.rnd(s) < .22; for (const p of L) for (let i = 0; i < 3; i++) { const q = S.kus(s, L); if (q !== p) S.zmen(p, q, pad ? .02 : .07); } if (pad) K.forEach((m) => L.forEach((p) => S.zmen(p, m, -.07))); S.zapis(s, pad ? 'divadloN' : 'divadlo', { n: L.length, mx: b.x, my: b.y }, 2); break; }
      case 'arena': { if ((D + b.id) % 7) break; const L = blizko(s, b, 40).filter((p) => !p.nem).sort((a, q) => q.od + sum(q.id, D) * .8 - a.od - sum(a.id, D) * .8); if (L.length < 2) break; const [a, q] = L, v = a.si + S.rnd(s) * .7 > q.si + S.rnd(s) * .7 ? a : q, x = v === a ? q : a; v.moc = Math.min(1.4, v.moc + .04); L.forEach((p) => { if (p !== v) S.zmen(p, v, p === x ? -.08 : .05); }); S.zapis(s, 'zapas', { x: v, y: x }, 3); break; }
      case 'palirna': { dej(.45); const L = blizko(s, b, 26); for (const p of L) { if (S.rnd(s) > .3) continue; const q = S.kus(s, L); if (q === p) continue; if (S.rnd(s) < .05) { S.zmen(p, q, -.2); S.zmen(q, p, -.2); S.zapis(s, 'svar', { x: p, y: q }, 2); } else { S.zmen(p, q, .05); S.vic(p, .01); } } break; }
      case 'herna': { const L = blizko(s, b, 34).filter((p) => p.jidlo > 6 && p.id !== s.ja); if (L.length < 2) break; const p = S.kus(s, L), q = S.kus(s, L); if (p === q) break; const n = Math.min(3 + Math.floor(S.rnd(s) * 5), p.jidlo, q.jidlo), v = S.rnd(s) < .5 ? p : q, x = v === p ? q : p, m = K[0]; x.jidlo -= n; v.jidlo += m && m !== v ? n * .9 : n; if (m && m !== v) m.jidlo += n * .1; if (x.jidlo < 3) { S.zmen(x, v, -.1); S.zapis(s, 'prohral', { x, y: v, n: Math.round(n) }, 2); } break; }
      case 'laborator': { if (S.rnd(s) > .06) break; const u = S.rnd(s), L = blizko(s, b, 30); let jak = 'vbarva'; if (u < .3) { jak = 'vnastroj'; L.forEach((p) => { p.nastroj = Math.max(p.nastroj || 0, s.t + DEN * 9); }); } else if (u < .52) { jak = 'vjidlo'; L.forEach((p) => { p.jidlo += 4; }); } else if (u < .66 && Z.spust(s, 'stroj')) jak = 'vstroj'; else if (u < .82) L.forEach((p) => { if (S.rnd(s) < .6) p.look = { ...p.look, vlasy: Math.floor(S.rnd(s) * PODOBA.vlasy[0]) }; }); else { jak = 'vbum'; b.hot = .4; b.dr = Math.min(b.dr, 5); s.zmena.add(b); const d = s.domy.filter((q) => q.maj && q.hot >= 1 && S.vz2(q, b) < 10)[0]; if (d) S.pozar(s, d); } S.zapis(s, 'vynalez', { jak, mx: b.x, my: b.y }, 4); break; }
      case 'tiskarna': { if ((D + b.id) % 5) break; const L = blizko(s, b, 44), T = S.osad(s).map((p) => [p, S.povest(s, p)]).sort((a, q) => Math.abs(q[1]) - Math.abs(a[1]))[0]; if (L.length < 3 || !T || Math.abs(T[1]) < .04) break; const z = Math.sign(T[1]); L.forEach((p) => S.zmen(p, T[0], z * .08)); S.zapis(s, z > 0 ? 'noviny' : 'novinyN', { x: T[0] }, 2); break; }
      case 'svatyne': for (const p of blizko(s, b, 24)) { if (p.vi0 > .42) S.vic(p, .01); else if (S.rnd(s) < .02 && K[0] && K[0] !== p) S.zmen(p, K[0], -.08); } break;
      case 'majak': if (S.rnd(s) < .05 && S.osad(s).length > 2 && !s.lide.some((p) => p.role === 'kupec')) S.kupecPrijde(s); break;
      case 'brana': if (S.rnd(s) < .06) branou(s, b, K); break;
    }
  }
}
function branou(s, b, K) {
  const u = S.rnd(s), [x, y] = S.dvere(b); let jak = 'bnic', kdo = null;
  if (u < .34 && S.osad(s).length < (s.strop || 80) + 8) { const p = S.clovek(s, x, y, { jidlo: 5, drevo: 2 }); p.look = { ...p.look, hlava: 1 + Math.floor(S.rnd(s) * (PODOBA.hlava[0] - 1)) }; p.nar = S.den(s); S.reindex(s); s.poc.prisel++; jak = 'bclovek'; kdo = p; }
  else if (u < .55) { const m = K[0] || S.osad(s)[0], z = m && Z.novaZver(s, S.kus(s, ['drak', 'mamut', 'pstros', 'zelva', 'husa', 'lama']), m, x, y); if (z) { jak = 'bzver'; kdo = m; sedlej(s); } }
  else if (u < .8) { const p = S.kus(s, blizko(s, b, 18).filter((q) => q.id !== s.ja)), m = p && volneMisto(s, MW / 2, MH / 2, MW / 2 - 4); if (m) { pren(s, p, ...m); jak = 'bpryc'; kdo = p; } }
  else if (K[0]) { K[0].jidlo += 6; K[0].drevo += 6; jak = 'bveci'; kdo = K[0]; }
  S.zapis(s, 'brana', kdo ? { x: kdo, jak } : { jak, mx: b.x, my: b.y }, jak === 'bnic' ? 1 : 4);
}
function zverDen(s, D) {
  for (const p of S.osad(s)) for (const z of s.zver) { if (z.maj !== p.id) continue; if (z.typ === 'kocka') S.vic(p, .006); if (z.typ === 'zelva') p.drevo += .4; if (z.typ === 'drak' && S.rnd(s) < .008) { const d = S.dumOf(s, p); if (d && d.hot >= 1 && d.maj === p.id) { S.zapis(s, 'drakOhen', { x: p }, 4); S.pozar(s, d); } } }
}
export function novyDen(s) {
  const D = S.den(s); sedlej(s); stavbyDen(s, D); zverDen(s, D); if (S.obdobi(s) !== 3) for (const b of s.stavby.filter((q) => q.typ === 'snehulak')) S.zbour(s, b);
  if (s.nast.zivly === 2 && D > 3 && S.rnd(s) < .1) Z.spust(s, S.kus(s, ['kobylky', 'tornado', 'mraz', 'zatmeni', 'rybyDest', 'meteor', 'otresy', 'ufo']));
}

/* ---------- dohody ---------- */
export const sOsobou = ['nacelnik'];
// Co kdo zvažuje. Klíče odpovídají důvodům, které lidé říkají nahlas.
export function postoj(s, p, n, T, d) {
  const L = S.osad(s), prum = L.reduce((a, q) => a + q.jidlo, 0) / Math.max(1, L.length);
  if (n.typ === 'hrnec') { d.zrno = clamp((prum - p.jidlo) * .035, -.45, .3); d.chce = -(p.ch - .35) * .5; d.vira = (p.vi - .45) * .7; }
  else if (n.typ === 'spolek') { d.zrno = p.jidlo < 5 ? .2 : .04; d.chce = -(p.ch - .45) * .5; d.vira = (p.vi - .45) * .6; }
  else if (n.typ === 'svatek') { d.nouze = p.dr * .4 - .14; d.zrno = p.jidlo < 4 ? -.25 : .03; d.chce = -(p.ch - .5) * .3; }
  else if (n.typ === 'nacelnik') { d.spor = Math.min(.2, s.pripady.filter((q) => !q.hot).length * .05) + .02; d.koho = p === T ? .4 : S.vztah(p, T) * .7; d.moc = -T.moc * .25; d.strach = (.5 - p.od) * .25; }
  else if (n.typ === 'losy') { d.zrno = p.jidlo < 3 ? -.2 : .02; d.chce = (p.ch - .4) * .4; d.vira = (p.vi - .5) * .35; }
  else if (n.typ === 'barva') { d.nouze = p.dr * .3 - .12; d.vira = (p.vi - .5) * .5; d.chce = -p.od * .12; }
  else if (n.typ === 'mir') { d.spor = Math.min(.35, s.pripady.filter((q) => !q.hot).length * .08); d.vira = (p.vi - .5) * .7; d.strach = (.5 - p.od) * .25; }
  else OS.postoj(s, p, n, d);
}
export function uzavri(s, n, od, pro, nova, malo, T) { if (pro.length < 3) return malo(); nova({ ...(T && sOsobou.includes(n.typ) ? { osoba: T.id } : {}), ...(n.typ === 'barva' ? { barva: clamp(Math.floor(n.barva ?? od.look.saty) || 0, 0, PODOBA.saty[1] - 1) } : {}) }); S.zapis(s, n.typ, { x: T || od, n: pro.length }, 4); }
// Jeden den dohody. Vrací true, když má skončit.
export function dohodaDen(s, d, D) {
  let C = d.kdo.map((i) => S.cl(s, i)).filter((p) => p?.role === 'osadnik'); const ven = (f) => { d.kdo = d.kdo.filter((i) => { const p = S.cl(s, i); return p && (i === s.ja || !f(p)); }); C = C.filter((p) => d.kdo.includes(p.id)); }, vek = D - d.od;
  ven((p) => p.vi < .18 && S.rnd(s) < .2);
  if (d.typ === 'hrnec') { const pr = C.reduce((a, p) => a + p.jidlo, 0) / Math.max(1, C.length); ven((p) => p.ch > .55 && p.jidlo > pr * 1.35 + 2 && S.rnd(s) < (p.ch - .4) * .5); if (C.length > 2) { const n = C.reduce((a, p) => a + p.jidlo, 0) / C.length; C.forEach((p) => { p.jidlo = n; }); } }
  if (d.typ === 'spolek') { ven((p) => p.ch > .65 && S.rnd(s) < .02); for (const p of C) { const dm = S.dumOf(s, p); if (dm && dm.hot < 1) { let n = 0; for (const q of C) if (q !== p && q.drevo > 3 && n < 4 && dm.dr < S.CENY.dum.drevo) { q.drevo--; dm.dr++; n++; S.zmen(p, q, .03); } dm.hot = Math.min(1, dm.dr / S.CENY.dum.drevo, dm.hot + n * .1); if (n) s.zmena.add(dm); } if (p.jidlo < 2) { const q = C.filter((r) => r !== p && r.jidlo > 7).sort((a, b) => b.jidlo - a.jidlo)[0]; if (q) { q.jidlo -= 2; p.jidlo += 2; S.zmen(p, q, .06); } } } }
  if (d.typ === 'svatek' && vek > 0 && vek % 8 === 0) { const L = C.filter((p) => p.jidlo > 2); if (L.length > 2) { L.forEach((p) => { p.jidlo -= 1; S.vic(p, .03); for (let i = 0; i < 4; i++) S.zmen(p, S.kus(s, L), .06); }); S.zapis(s, 'slavi', { n: L.length, x: L[0] }, 3); } }
  if (d.typ === 'nacelnik') { const T = S.cl(s, d.osoba); if (!T || T.role !== 'osadnik') return true; const k = T.ch > .65 ? .3 : .08; C.forEach((p) => { if (p !== T && p.jidlo > 3) { p.jidlo -= k; T.jidlo += k; if (k > .2) S.zmen(p, T, -.012); } }); T.moc = Math.min(1.4, T.moc + .02); if (vek > 0 && vek % 9 === 0 && T.id !== s.ja) { const co = ['studna', 'sypka', 'vez', 'sin', 'hospoda', 'most', 'skola', 'divadlo'].filter((t) => ![...s.stavby, ...s.studny].some((b) => b.typ === t && b.hot < 1)), t = S.kus(s, co); if (t && (t === 'studna' ? s.studny.length < C.length / 5 : !s.stavby.some((b) => b.typ === t))) S.proved(s, { typ: 'stavba', co: t, od: T.id }); } ven((p) => p !== T && S.vztah(p, T) < -.25 && S.rnd(s) < .3 + p.od * .3); }
  if (d.typ === 'losy' && vek > 0 && vek % 4 === 0) { const L = C.filter((p) => p.jidlo > 1.5); if (L.length > 2) { L.forEach((p) => { p.jidlo -= 1; }); const v = S.kus(s, L); v.jidlo += L.length; L.forEach((p) => { if (p !== v && p.ch > .6 && S.rnd(s) < .2) S.zmen(p, v, -.06); }); S.zapis(s, 'vyhral', { x: v, n: L.length }, 3); } }
  if (d.typ === 'barva') { const O = S.osad(s).filter((p) => !d.kdo.includes(p.id)); for (const p of C) { if (p.look.saty !== d.barva) p.look = { ...p.look, saty: d.barva }; S.zmen(p, S.kus(s, C), .03); if (O.length && S.rnd(s) < .4) S.zmen(p, S.kus(s, O), -.025); } }
  if (d.typ === 'mir') { for (const p of C) for (const q of C) if (p.vz[q.id] < 0) p.vz[q.id] *= .85; s.pripady.forEach((c) => { if (!c.hot && d.kdo.includes(c.vin) && (!c.komu || d.kdo.includes(c.komu))) c.hot = 1; }); ven((p) => p.po < .35 && S.rnd(s) < .02); }
  if (vek > 0 && vek % 3 === 0 && C.length > 2) for (const p of S.osad(s)) if (!d.kdo.includes(p.id) && p.id !== s.ja && S.vz2(p, C[0]) < 30 && S.rnd(s) < .1 && !S.clenem(s, p, d.typ) && S.postoj(s, p, { typ: d.typ, od: C[0].id, osoba: d.osoba }).ano) d.kdo.push(p.id);
  return d.kdo.length < 3 || vek > 40 && S.rnd(s) < .02;
}
export function coNavrhne(s, p, ma, blizkych) {
  if (blizkych < 4 || S.rnd(s) > .3) return null; const L = S.osad(s), u = S.rnd(s), sp = s.pripady.filter((c) => !c.hot).length, hl = L.filter((q) => q.jidlo < 3).length;
  if (hl > 1 && p.jidlo < 8 && !ma('hrnec') && u < .5) return [.5, { typ: 'hrnec' }]; if (sp > 2 && !ma('mir') && u < .6) return [.5, { typ: 'mir' }]; if (p.vi > .5 && !ma('spolek') && u < .2) return [.45, { typ: 'spolek' }]; if (p.dr > .6 && !ma('svatek') && u < .5) return [.42, { typ: 'svatek' }]; if (p.ch > .6 && !ma('losy') && u < .4) return [.42, { typ: 'losy' }]; if (p.dr > .5 && !ma('barva') && u > .93) return [.42, { typ: 'barva' }];
  if (L.length > 9 && u > .8 && !ma('nacelnik')) { const k = (p.ch > .6 && p.od > .6 ? [p] : L.filter((q) => S.vztah(p, q) > .3 && S.vz2(p, q) < 34 && q.id !== s.ja)).sort((a, b) => S.povest(s, b) - S.povest(s, a))[0]; if (k) return [.46, { typ: 'nacelnik', osoba: k.id }]; } return OS.navrh(s, p, ma, S.rnd(s));
}

/* ---------- co může hráč navíc ---------- */
export function hrac(s, a, p, q) {
  const D = S.den(s), osadnik = q && q.role === 'osadnik' && q !== p;
  switch (a.typ) {
    case 'vtip': { if (!q || q === p || !['osadnik', 'dite'].includes(q.role)) return { ok: false }; if (q.vtDen === D) return { ok: false, uz: 1 }; q.vtDen = D; const ok = S.rnd(s) < .4 + q.dr * .3 + S.vztah(q, p) * .3; S.zmen(q, p, ok ? .1 : -.05); return { ok }; }
    case 'sazka': { if (!osadnik) return { ok: false }; if (q.szDen === D) return { ok: false, uz: 1 }; if (p.jidlo < 5 || q.jidlo < 5 || S.vztah(q, p) < -.35 || q.od + q.ch < .5) return { ok: false, nechce: 1 }; q.szDen = D; const ok = S.rnd(s) < (p.vloha === 'prsty' ? .66 : .5), z = ok ? 1 : -1; p.jidlo += 5 * z; q.jidlo -= 5 * z; S.zmen(q, p, ok ? -.05 : .07); return { ok, hra: 1 }; }
    case 'tajemstvi': { if (!osadnik) return { ok: false }; if (D - (q.tjDen ?? -9) < 5) return { ok: false, uz: 1 }; if (S.vztah(q, p) < .1) return { ok: false }; q.tjDen = D; S.zmen(q, p, .2); if (S.rnd(s) < .5 - q.po * .4) { const z = S.rnd(s) < .5 ? .08 : -.1; blizko(s, q, 22).forEach((r) => { if (r !== p) S.zmen(r, p, z); }); return { ok: true, vyzradil: 1 }; } return { ok: true }; }
    case 'postras': { if (!osadnik) return { ok: false }; if (q.stDen === D) return { ok: false, uz: 1 }; q.stDen = D; const h = S.hod(s), noc = h > .78 || h < .22 || s.nast.tma === 1 || s.tmaDo > s.t, ok = S.rnd(s) + (noc ? .35 : 0) > q.od + .1; if (ok) { S.zmen(q, p, -.12); q.spi = 0; const m = volneMisto(s, q.x, q.y, 9); if (m) S.jdi(s, q, ...m, { typ: 'utek' }); } else S.zmen(q, p, .04); return { ok }; }
    case 'satyZ': { if (!osadnik) return { ok: false }; if (S.vztah(q, p) < .15) return { ok: false }; const A = p.look, B = q.look, V = ['saty', 'vzor', 'klobouk', 'dopl', 'kalhoty', 'sukne'], n = {}, m = {}; V.forEach((k) => { n[k] = B[k] ?? 0; m[k] = A[k] ?? 0; }); p.look = { ...A, ...n }; q.look = { ...B, ...m }; S.zmen(q, p, .05); return { ok: true }; }
    case 'paka': { if (!osadnik) return { ok: false }; if (q.pkDen === D) return { ok: false, uz: 1 }; q.pkDen = D; const ok = p.si + S.rnd(s) * .5 > q.si + S.rnd(s) * .5; S.zmen(q, p, .05); S.zmen(p, q, .04); (ok ? p : q).moc = Math.min(1.4, (ok ? p : q).moc + .02); if (ok) blizko(s, p, 8).forEach((r) => S.zmen(r, p, .02)); return { ok }; }
    case 'zpivej': { if (p.zpDen === D) return { ok: false, uz: 1 }; p.zpDen = D; const L = blizko(s, p, 11).filter((r) => r !== p && !r.spi); let n = 0, m = 0; for (const r of L) { const rad = sum(r.id, D >> 3, p.id) + r.dr * .3 > .42; S.zmen(r, p, rad ? .07 : -.03); if (rad) { n++; S.vic(r, .01); } else m++; } return { ok: true, n, m }; }
    case 'kopej': { if (p.kopDen !== D) { p.kopDen = D; p.kopN = 0; } const x = Math.floor(a.x), y = Math.floor(a.y); if (p.kopN >= 4 || !uvnitr(x, y) || s.k.ter[ix(x, y)] !== TRAVA || s.k.dum[ix(x, y)]) return { ok: false }; p.kopN++; p.cek = 0; p.spi = 0; return { ok: S.jdi(s, p, x + .5, y + .5, { typ: 'kope' }, 14) }; }
    case 'odejit': S.odejdi(s, p, 'svet'); return { ok: true };
    case 'prevlek': p.look = srovnej({ ...p.look, ...a.look }); s.zmena.add('l0'); { const d = S.dumOf(s, p); if (d && d.maj === p.id && d.str !== p.look.strecha) { d.str = p.look.strecha; s.zmena.add(d); } } return { ok: true };
    case 'pouzij': return pouzij(s, p, a.b, D);
  } return null;
}
// Vykopat se dá ledacos, nejčastěji hlína.
export function kope(s, p) { const u = S.rnd(s); let jak = 'nhlina'; if (u < .2) { jak = 'njidlo'; p.jidlo += 3; } else if (u < .34) { jak = 'ndrevo'; p.drevo += 3; } else if (u < .44) jak = 'nkost'; else if (u < .5) { jak = 'nnastroj'; p.nastroj = Math.max(p.nastroj || 0, s.t + DEN * 8); } else if (u < .53) { jak = 'npoklad'; p.jidlo += 25; p.drevo += 15; } S.zapis(s, 'kopal', { x: p, jak }, p.id === s.ja ? 3 : 1); }
function pouzij(s, p, b, D) {
  if (!b || !s.stavby.includes(b) || b.hot < 1 || !POUZIT.includes(b.typ)) return { ok: false }; if (b.pouz === D) return { ok: false, uz: 1 }; b.pouz = D; const L = blizko(s, b, 32).filter((q) => q !== p); let n = 0;
  if (b.typ === 'zvon') { for (const q of L) { if (q.nem?.sila > .4) continue; q.spi = 0; if (S.jdi(s, q, b.x + (S.rnd(s) - .5) * 5, b.y + 1.5 + S.rnd(s) * 2, { typ: 'povida' }, 14)) n++; if (S.hod(s) > .8 || S.hod(s) < .2) S.zmen(q, p, -.05); } }
  else if (b.typ === 'delo') { blizko(s, b, 12).forEach((q) => { if (q !== p) S.zmen(q, p, -.04); }); if (s.tabor && S.vz2(s.tabor, b) < 45 && S.rnd(s) < .7) { s.tabor = null; S.zapis(s, 'zahnal', { x: p }, 4); n = 1; } S.zapis(s, 'delo', { x: p }, 3); }
  else if (b.typ === 'dalekohled') { const v = s.divy.filter((q) => D - q.den > 11).sort((a, c) => S.vz2(a, b) - S.vz2(c, b))[0]; S.vic(p, .02); return { ok: true, div: v ? v.id : 0 }; }
  else if (b.typ === 'balon') { const m = volneMisto(s, s.stred.x, s.stred.y, 34); if (!m) return { ok: false }; pren(s, p, ...m); return { ok: true, let: 1 }; }
  else if (b.typ === 'budka') { const u = Math.floor(S.rnd(s) * 6); if (u === 0) p.jidlo += 2; if (u === 1) S.kupecPrijde(s); return { ok: true, hlas: u }; }
  else if (b.typ === 'stojan') { if (p.tvDen === D) return { ok: false, uz: 1 }; p.tvDen = D; return { ok: !!OS.noveDilo(s, p, 'obraz') }; }
  else if (b.typ === 'piano') { if (p.zpDen !== D && (p.zpDen = D)) OS.umi(p, 'pisen'); L.forEach((q) => { if (S.vz2(q, b) < 14) { S.zmen(q, p, .05); n++; } }); }
  else if (b.typ === 'automat') { if (p.jidlo < 1) return { ok: false }; const u = Math.floor(S.rnd(s) * 5); p.jidlo += [-1, 2, -1, 0, -1][u]; if (u === 3) OS.dejVec(p, 'kov'); if (u === 4) OS.dejVec(p, 'krystal', S.rnd(s) < .3 ? 1 : 0); return { ok: true, autom: u }; }
  else if (b.typ === 'gril') { if (p.jidlo < 3) return { ok: false }; p.jidlo -= 2; L.forEach((q) => { if (S.vz2(q, b) < 12) { q.jidlo += .5; S.zmen(q, p, .07); n++; } }); }
  else if (b.typ === 'knihobudka') { OS.umi(p, ['kniha', 'basen', 'uceni', 'vynalez', 'leceni'][Math.floor(S.rnd(s) * 5)], .5); S.vic(p, .02); }
  else if (b.typ === 'studankaP') { if (p.jidlo < 1) return { ok: false }; p.jidlo -= 1; const u = S.rnd(s); n = u < .2 ? 1 : u < .4 ? 2 : u < .5 ? 3 : 0; if (n === 1) p.jidlo += 6; if (n === 2) p.drevo += 5; if (n === 3) L.forEach((q) => S.zmen(q, p, .06)); return { ok: true, n }; }
  else if (b.typ === 'jezirko') { if (S.rnd(s) < .45) { p.jidlo += 1.5; n = 1; } else S.vic(p, .02); }
  else if (b.typ === 'terc') { const U = L.filter((q) => S.vz2(q, b) < 14); n = Math.min(10, Math.floor(S.rnd(s) * 7 + p.od * 4)); U.forEach((q) => S.zmen(q, p, n > 7 ? .06 : .01)); if (n > 7) S.vic(p, .03); }
  else if (b.typ === 'stul' || b.typ === 'ohrivac') { L.forEach((q) => { if (S.vz2(q, b) < 12) { S.zmen(q, p, .05); S.zmen(p, q, .04); n++; } }); S.vic(p, .01); }
  else if (b.typ === 'telka') { n = Math.floor(S.rnd(s) * 4); S.vic(p, .015); L.forEach((q) => { if (S.vz2(q, b) < 10) S.zmen(q, p, .03); }); }
  else if (b.typ === 'vana') { S.vic(p, .03); if (p.nem) p.nem.sila -= .1; n = L.filter((q) => S.vz2(q, b) < 10).length; }
  else if (b.typ === 'hamaka') { S.vic(p, .02); if (p.nem) p.nem.sila -= .08; }
  else { const q = L.filter((r) => S.vz2(r, b) < 18).sort((a, c) => S.vz2(a, b) - S.vz2(c, b))[0]; if (!q) return { ok: true, n: 0 }; S.zmen(q, p, .1); S.zmen(p, q, .08); return { ok: true, n: 1, kdo: q.id }; }
  return { ok: true, n };
}

/* ---------- zásahy ---------- */
export function spust(s, typ) {
  const D = S.den(s), L = S.osad(s), vsem = (f) => L.forEach(f), uz = { mx: s.stred.x, my: s.stred.y };
  switch (typ) {
    case 'rybyDest': vsem((p) => { p.jidlo += 1 + S.rnd(s) * 7; }); s.ryby = 1; s.dest = true; break;
    case 'mraz': s.mrazDo = D + 4; s.domy.forEach((d) => { d.ur *= .55; s.zmena.add(d); }); s.zmena.add('vse'); break;
    case 'zatmeni': s.tmaDo = s.t + DEN; vsem((p) => { if (p.od < .4) p.vi = clamp(p.vi - .02); }); break;
    case 'kobylky': { let n = 0; for (const d of s.domy) if (d.maj && d.pole.length && S.rnd(s) < .75) { d.ur *= .25; d.zrale = (d.zrale || 0) * .3; s.zmena.add(d); n++; } s.plody *= .3; s.pastva = clamp(s.pastva * .4, .03, 1); S.zapis(s, typ, { n, ...uz }, 5); return true; }
    case 'tornado': { let n = 0; const B = [...s.domy, ...s.stavby.filter((b) => b.typ !== 'most')]; for (let i = 0; i < 9 && n < 6 && B.length; i++) { const b = S.kus(s, B); B.splice(B.indexOf(b), 1); const P = b.pole; b.pole = null; S.obsad(s, b, 0); let kam = null; for (let j = 0; j < 80 && !kam; j++) { const x = Math.floor(b.x + (S.rnd(s) - .5) * 40), y = Math.floor(b.y + (S.rnd(s) - .5) * 32); if (S.lzeStavet(s, b.typ, x, y)) kam = [x, y]; } if (kam) { [b.x, b.y] = kam; n++; if (S.rnd(s) < .3 && b.hot >= 1) { b.hot = .7; b.dr = Math.min(b.dr, Math.ceil(S.CENY[b.typ].drevo * .7)); } } S.obsad(s, b, 1); if (P) b.pole = P; else delete b.pole; s.zmena.add(b); } for (const p of s.lide) if (S.rnd(s) < .2 && S.vz2(p, s.stred) < 34) { const m = volneMisto(s, p.x, p.y, 14); if (m) pren(s, p, ...m); } vytlac(s); S.zapis(s, typ, { n, ...uz }, 5); return true; }
    case 'holiny': s.k.stromy.fill(0); s.zmena.add('vse'); break;
    case 'prales': for (let i = 0; i < MW * MH; i++) if (S.rnd(s) < .42 && S.lzeSadit(s, i % MW, i / MW | 0)) s.k.stromy[i] = 55 + Math.floor(S.rnd(s) * 45); s.zmena.add('vse'); break;
    case 'stado': { if (!L.length) return false; let n = 0; for (let i = 0; i < 14; i++) if (Z.novaZver(s, S.kus(s, Object.keys(Z.ZVER)), S.kus(s, L))) n++; sedlej(s); if (!n) return false; S.zapis(s, typ, { n, ...uz }, 4); return true; }
    case 'ufo': { const p = S.kus(s, L); if (!p) return false; s.ufo = { t: s.t, x: p.x, y: p.y }; for (const k of ['ch', 'po', 'od', 'dr', 'si']) p[k] = clamp(S.rnd(s), .05, .95); p.look = srovnej({ ...p.look, hlava: S.rnd(s) < .5 ? 1 + Math.floor(S.rnd(s) * (PODOBA.hlava[0] - 1)) : p.look.hlava, vlasy: Math.floor(S.rnd(s) * PODOBA.vlasy[0]) }); const m = volneMisto(s, p.x, p.y, 20); if (m) pren(s, p, ...m); S.zapis(s, typ, { x: p }, 5); return true; }
    case 'duchove': { if (!s.hroby.length) return false; let n = 0; for (const h of s.hroby.slice(-12)) { s.zver.push({ id: ++s.cid, typ: 'duch', maj: 0, x: clamp(h.x + .5, .5, MW - .5), y: clamp(h.y + 1, .5, MH - .5), dir: 1, do: D + 2 }); n++; } vsem((p) => { if (p.od < .4) p.vi = clamp(p.vi - .05); else S.vic(p, .02); }); S.zapis(s, typ, { n, ...uz }, 5); return true; }
    case 'poklad': { const p = S.kus(s, L); if (!p) return false; p.jidlo += 100; p.drevo += 60; vsem((q) => { if (q !== p && q.ch > .55) S.zmen(q, p, -.1); }); S.zapis(s, typ, { x: p }, 4); return true; }
    case 'rovnym': { if (!L.length) return false; for (const k of ['jidlo', 'drevo']) { const n = L.reduce((a, p) => a + p[k], 0) / L.length; vsem((p) => { p[k] = n; }); } break; }
    case 'vseJednomu': { const p = S.kus(s, L); if (!p || L.length < 2) return false; for (const k of ['jidlo', 'drevo']) vsem((q) => { if (q !== p) { p[k] += q[k]; q[k] = 0; } }); S.zapis(s, typ, { x: p }, 5); return true; }
    case 'laska': case 'nenavist': { const v = typ === 'laska' ? .75 : -.7; vsem((p) => vsem((q) => { if (p !== q) p.vz[q.id] = clamp(v + (S.rnd(s) - .5) * .4, -1, 1); })); break; }
    case 'zapomneni': s.lide.forEach((p) => { p.vz = {}; p.pam = []; p.dluh = []; }); s.pripady.forEach((c) => { c.hot = 1; }); break;
    case 'prohoz': { if (L.length < 2) return false; const V = L.map((p) => ['ch', 'po', 'od', 'dr', 'si', 'vi', 'vi0'].map((k) => p[k])); L.forEach((p, i) => ['ch', 'po', 'od', 'dr', 'si', 'vi', 'vi0'].forEach((k, j) => { p[k] = V[(i + 1) % L.length][j]; })); break; }
    case 'klon': { const p = S.kus(s, L); return !!p && !!zdvoj(s, p); }
    case 'omlazeni': vsem((p) => { p.nar = D - Math.floor(S.rnd(s) * 20); if (p.look.vlasy === 6) p.look = { ...p.look, vlasy: Math.floor(S.rnd(s) * 6) }; }); break;
    case 'staroba': if (s.nast.vek === 2) return false; vsem((p) => { p.nar = D - Math.floor((8.6 + S.rnd(s) * 3) * VEKR / (s.nast.vek === 0 ? 2.2 : 1)); }); break;
    case 'miminka': { let n = 0; for (const p of L) { const q = p.par && S.cl(s, p.par); if (!q || p.id > q.id || s.lide.length >= (s.strop || 80) + 12) continue; for (let i = 0; i < 1 + (S.rnd(s) < .4); i++) if (Z.narod(s, p, q)) n++; } return n > 0; }
    case 'stehovani': { const O = s.domy.filter((d) => d.maj && d.hot >= 1); if (O.length < 2) return false; const M = new Map(O.map((d, i) => [d.id, O[(i + 1) % O.length].id])), N = O.map((d, i) => O[(i + O.length - 1) % O.length].maj); O.forEach((d, i) => { d.maj = N[i]; s.zmena.add(d); }); s.lide.forEach((p) => { if (M.has(p.dum)) p.dum = M.get(p.dum); if (M.has(p.doma)) p.doma = M.get(p.doma); }); break; }
    case 'prevleky': vsem((p) => { const V = S.nahodnyVzhled(() => S.rnd(s), p.look.z); p.look = { ...p.look, saty: V.saty, kalhoty: V.kalhoty, klobouk: Math.floor(S.rnd(s) * PODOBA.klobouk[0]), dopl: Math.floor(S.rnd(s) * PODOBA.dopl[0]), vzor: Math.floor(S.rnd(s) * PODOBA.vzor[0]), sukne: Math.floor(S.rnd(s) * 4) }; }); break;
    case 'bezDohod': { const n = s.dohody.length; if (!n) return false; s.dohody = []; S.zapis(s, typ, { n, ...uz }, 5); return true; }
    default: return OS.spust(s, typ);
  } S.zapis(s, typ, uz, 5); return true;
}
// Kdo po zemětřesení, větru nebo malování stojí ve zdi, popojde vedle.
export function vytlac(s) { for (const p of [...s.lide, ...s.zver]) { const x = clamp(p.x, .3, MW - .3), y = clamp(p.y, .3, MH - .3); if (volno(s.k, x | 0, y | 0)) continue; let m = null; for (let r = 1; r < 14 && !m; r++) for (let b = -r; b <= r && !m; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && volno(s.k, (x | 0) + a, (y | 0) + b)) { m = [(x | 0) + a + .5, (y | 0) + b + .5]; break; } if (!m) continue; p.x = m[0]; p.y = m[1]; if (p.role) { p.kam = null; p.co = null; p.cek = 2; } else p.cil = null; } }
export function zdvoj(s, p) { if (s.lide.length > (s.strop || 80) + 20) return null; const m = volneMisto(s, p.x, p.y, 3) || [p.x, p.y], c = S.clovek(s, ...m, { jidlo: 6, drevo: 4 }); const n = p.jm.replace(/ \d+$/, ''); let i = 2; while (s.lide.some((q) => q.jm === `${n} ${i}`)) i++; c.jm = `${n} ${i}`; c.look = { ...p.look }; for (const k of ['ch', 'po', 'od', 'dr', 'si', 'vi', 'vi0', 'nar']) c[k] = p[k]; c.chut = [...p.chut]; S.reindex(s); for (const j in p.vz) c.vz[j] = p.vz[j]; const v = S.rnd(s) < .5 ? .6 : -.5; S.zmen(c, p, v); S.zmen(p, c, v); s.poc.prisel++; S.zapis(s, 'klon', { x: p, y: c }, 5); return c; }

/* ---------- zásah do jednoho člověka ---------- */
export const UROVNE = [.05, .28, .5, .72, .95];
export function uprav(s, p, k, i) { if (!p || !VLASTNOSTI.includes(k) || UROVNE[i] === undefined) return false; p[k] = UROVNE[i]; if (k === 'vi') p.vi0 = p.vi; return true; }
export function kouzlo(s, p, k) {
  if (!p || p.pryc) return false;
  if (!p || !s.lide.includes(p)) return false; const O = p.role === 'osadnik', D = S.den(s);
  switch (k) {
    case 'nasyt': p.jidlo += 20; p.drevo += 20; p.hlad = 0; return true;
    case 'vyhladov': p.jidlo = 0; p.drevo = 0; return true;
    case 'uzdrav': if (!p.nem) return Z.onemocni(s, p, .5); p.nem = null; p.nem2 = []; p.imun = D + 8; return true;
    case 'omladni': if (!O) return false; p.nar = D; if (p.look.vlasy === 6) p.look = { ...p.look, vlasy: 1 }; return true;
    case 'zestarni': if (p.role === 'dite') { Z.vyrost(s, p); return true; } if (!O || s.nast.vek === 2) return false; p.nar -= 3 * VEKR; return true;
    case 'zdvoj': return O && !!zdvoj(s, p);
    case 'podoba': { const V = S.nahodnyVzhled(() => S.rnd(s), p.look.z); p.look = { ...V, hlava: Math.floor(S.rnd(s) * PODOBA.hlava[0]), dopl: Math.floor(S.rnd(s) * PODOBA.dopl[0]), klobouk: Math.floor(S.rnd(s) * PODOBA.klobouk[0]) }; return true; }
    case 'teleport': { const m = volneMisto(s, MW / 2, MH / 2, MW / 2 - 4); if (!m) return false; pren(s, p, ...m); return true; }
    case 'vtel': if (!O || p.id === s.ja) return false; s.ja = p.id; s.odchod = null; s.karty = []; s.hrajeSe = 1; return true;
    case 'zmiz': if (!O) return false; { const J = p.id === s.ja; Z.osir(s, p, false); S.uklid(s, p); S.odstran(s, p); if (J) s.odchod = { jak: 'svet', den: D, jm: p.jm }; S.zapis(s, 'zmizel', { x: p }, 4); } return true;
    default: return !!OS.kouzlo(s, p, k);
  }
}

/* ---------- malování krajiny ---------- */
// Změny proti krajině ze semínka se ukládají zvlášť: { číslo políčka: [terén, kraj] }.
export function maluj(s, co, x, y, r = 1) {
  x = Math.floor(x); y = Math.floor(y); r = clamp(Math.floor(r) || 0, 0, 6); let n = 0; const k = s.k, tern = { trava: TRAVA, voda: VODA, skala: SKALA }[co], kr = /^kraj\d+$/.test(co) && +co.slice(4) < KRAJU ? +co.slice(4) : -1; if (tern === undefined && kr < 0 && !['les', 'holina'].includes(co)) return 0;
  s.upr ||= {}; const lide = new Set([...s.lide, ...s.zver].map((p) => ix(p.x | 0, p.y | 0))), mosty = new Set(s.stavby.filter((b) => b.typ === 'most').flatMap((b) => b.dl)), hr = new Set(s.hroby.map((h) => ix(h.x, h.y))), okoli = new Set();
  for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = x + a, Y = y + b; if (a * a + b * b > r * r + .5 || !uvnitr(X, Y)) continue; const i = ix(X, Y);
    if (kr >= 0) { if (k.kraj[i] === kr) continue; k.kraj[i] = kr; s.upr[i] = [s.upr[i]?.[0] ?? -1, kr]; }
    else if (co === 'les') { if (!S.lzeSadit(s, X, Y)) continue; k.stromy[i] = 60 + Math.floor(sum(X, Y, 5) * 40); }
    else if (co === 'holina') { if (!k.stromy[i]) continue; k.stromy[i] = 0; }
    else { if (k.ter[i] === tern || k.dum[i] || k.pole[i] || mosty.has(i) || hr.has(i) || lide.has(i) && tern !== TRAVA || s.studny.some((w) => Math.abs(w.x - X) < 2 && Math.abs(w.y - Y) < 2)) continue; if (tern !== TRAVA && (X < 2 || X > MW - 3)) continue; k.ter[i] = tern; if (tern !== TRAVA) k.stromy[i] = 0; s.upr[i] = [tern, s.upr[i]?.[1] ?? -1]; }
    n++; for (let d = -1; d <= 1; d++) for (let c = -1; c <= 1; c++) if (uvnitr(X + c, Y + d)) okoli.add(ix(X + c, Y + d)); }
  if (n) { s.zmena.add({ id: -1, pole: [...okoli] }); if (tern !== undefined && tern !== TRAVA) for (const p of s.lide) if (p.kam) { p.kam = null; if (p.role === 'osadnik') p.co = null; p.cek = 2; } }
  return n;
}
export function dopln(s) { s.nast = { ...S.VYCHOZI, ...s.nast }; if (s.upr && typeof s.upr === 'object') for (const i in s.upr) { const [t, k] = s.upr[i]; if (t >= 0) s.k.ter[i] = t; if (k >= 0) s.k.kraj[i] = k; } }
export function meze(nast) { const o = { ...S.VYCHOZI }; for (const k in ROZSAH) if (Number.isInteger(nast?.[k]) && nast[k] >= 0 && nast[k] <= ROZSAH[k]) o[k] = nast[k]; return o; }
export function oprav(s) { if (s.upr !== undefined) { const o = {}; if (s.upr && typeof s.upr === 'object') for (const i in s.upr) { const v = s.upr[i], n = +i; if (Number.isInteger(n) && n >= 0 && n < MW * MH && Array.isArray(v) && [-1, TRAVA, VODA, BROD, SKALA].includes(v[0]) && Number.isInteger(v[1]) && v[1] >= -1 && v[1] < KRAJU) o[n] = [v[0], v[1]]; } s.upr = o; } s.nast = meze(s.nast); for (const p of s.lide) p.look = srovnej(p.look); for (const k of ['tmaDo', 'mrazDo']) if (s[k] !== undefined && !Number.isFinite(s[k])) delete s[k]; for (const k of ['ufo', 'meteor', 'lod']) if (s[k] && !(Number.isFinite(s[k].t) && Number.isFinite(s[k].y))) delete s[k]; }
