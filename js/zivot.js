// Unruled – rodiny, věk, nemoci, zvířata, dluhy, ozdoby a rány zvenku. Napojeno na sim.js, stejná náhoda, stejný JSON stav.
import { MW, MH, VODA, TRAVA, ix, uvnitr, volno, vedle } from './krajina.js';
import * as ZP from './zapletky.js';
import * as MZ from './mezi.js';
import * as PL from './plany.js';
import * as OK from './okoli.js';
import * as S from './sim.js';
import { VEKR, DEKO2, ZVER2, DIVY2, DOMA2, ZASAHY2, HLIDA, NEMOCI } from './veci.js';
import * as NV from './navic.js';
import * as O from './osudy.js';
import * as C from './ciny.js';
const DEN = 240, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const DEKO = ['kvetiny', 'lavicka', 'lucerna', 'strasak', 'ohen', 'cedule', 'socha', 'lampiony', 'neon', 'houpacka', 'fontana', 'robot', ...Object.keys(DEKO2)];
// Jak daleko je v noci vidět na zloděje.
export const SVITI = { lucerna: 7, lampiony: 7, neon: 8, vetrnik: 15, plamenak: 9, akvarium: 5, svatyne: 7, herna: 9, brana: 12, majak: 26, automat: 8, semafor: 6, gril: 5, fotokomora: 5, sapito: 14, nadrazi: 12, kino: 14, cajovna: 9, hrncirna: 7, ohrivac: 7, telka: 5, robotObr: 6 };
export const ZVER = { slepice: { cena: 6, dava: .3, maso: 2, pase: 0 }, koza: { cena: 10, dava: .75, maso: 5, pase: 1 }, ovce: { cena: 9, dava: .65, maso: 6, pase: 1 }, lama: { cena: 14, dava: 1.1, maso: 7, pase: 1 }, krava: { cena: 18, dava: 1.5, maso: 10, pase: 2 }, pes: { cena: 8, dava: -.2, maso: 0, pase: 0 }, ...ZVER2 };
export const ZASAHY = ['dest', 'sucho', 'hojnost', 'prichozi', 'skupina', 'kupec', 'muzikant', 'boure', 'povoden', 'pozar', 'nemoc', 'vlci', 'lupici', 'vyberci', 'meteor', 'vzducholod', 'otresy', 'stroj', ...ZASAHY2];

/* ---------- věk a rodina ---------- */
export const vek = (s, p) => (S.den(s) - (p.nar ?? S.den(s))) / VEKR * [2.2, 1, 0][s.nast.vek]; // roky od dospělosti
export const stary = (s, p) => vek(s, p) > 9;
export const deti = (s, p) => s.lide.filter((q) => q.rodic?.includes(p.id));
export const pribuzni = (a, b) => a.rodic?.includes(b.id) || b.rodic?.includes(a.id) || a.rodic && b.rodic && a.rodic.some((i) => b.rodic.includes(i));
export const muze = (s, p, q) => p !== q && q.role === 'osadnik' && !p.par && !q.par && !pribuzni(p, q);
// Kdo zůstává v domě, když jeho majitel zmizí.
export function predejDum(s, p, d) { const q = s.lide.find((r) => r !== p && r.role === 'osadnik' && r.dum === d.id); if (!q) return false; d.maj = q.id; s.zmena.add(d); return true; }
export function spoj(s, p, q) {
  if (!muze(s, p, q)) return false; const A = S.dumOf(s, p), B = S.dumOf(s, q), ok = (d) => d && d.hot >= 1; if (!ok(A) && !ok(B)) return false;
  const d = ok(A) && (!ok(B) || p.id === s.ja || q.id !== s.ja && A.pole.length >= B.pole.length) ? A : B, z = d === A ? q : p, st = d === A ? B : A; if (st && st.maj === z.id) { st.maj = 0; st.pust = S.den(s); s.zmena.add(st); }
  z.dum = d.id; p.par = q.id; q.par = p.id; S.zmen(p, q, .3); S.zmen(q, p, .3); S.zapis(s, 'par', { x: p, y: q }, 4); return true;
}
export function rozejdi(s, p) { const q = S.cl(s, p.par); p.par = 0; if (!q) return; q.par = 0; S.zmen(p, q, -.35); S.zmen(q, p, -.45); const d = S.dumOf(s, p); if (d && q.dum === p.dum) (d.maj === p.id ? q : p).dum = 0; S.zapis(s, 'rozchod', { x: p, y: q }, 3); }
export function narod(s, p, q) {
  const d = S.dumOf(s, p) || S.dumOf(s, q); if (!d || d.hot < 1 || s.lide.length >= (s.strop || 80) + 40) return null; const [x, y] = S.dvere(d), c = S.clovek(s, x, y, { role: 'dite', jidlo: 0, drevo: 0 }), m = () => (S.rnd(s) < .5 ? p : q);
  c.look = { ...c.look, plet: m().look.plet, vlasy: m().look.vlasy === 6 ? c.look.vlasy : m().look.vlasy, vousy: 0, klobouk: 0, hlava: m().look.hlava || 0, dopl: 0 }; for (const k of ['ch', 'po', 'od', 'dr', 'si']) c[k] = clamp(((p[k] + q[k]) / 2 + c[k]) / 2, .03, .97); c.rodic = [p.id, q.id]; C.novaPovaha(s, c, { rodic: [p, q] }); c.doma = d.id; c.roste = S.den(s) + VEKR * 2; S.reindex(s); for (const r of [p, q]) { S.zmen(r, c, .8); S.zmen(c, r, .8); }
  const ma = p.look.z === 1 ? p : q, mi = ma.mil && ma.par && S.cl(s, ma.mil); if (mi && mi.look.z === 0 && S.rnd(s) < .4) { c.prav = mi.id; c.look = { ...c.look, plet: mi.look.plet, vlasy: mi.look.vlasy === 6 ? c.look.vlasy : mi.look.vlasy, hlava: mi.look.hlava || 0 }; }
  S.zapis(s, 'narodil', { x: c, y: p, z: q }, 4); return c;
}
export function vyrost(s, c) { if (c.pt) C.zParty(s, c); c.role = 'osadnik'; c.nar = S.den(s); c.prisel = S.den(s); c.jidlo = Math.max(c.jidlo, 5); c.drevo = 3; c.dum = 0; c.doma = 0; c.co = null; c.kam = null; c.cek = 3; c.spi = 0; c.vi0 = c.vi; for (const i of c.rodic || []) { const r = S.cl(s, i); if (r && r.role === 'osadnik') { const n = Math.min(4, r.jidlo * .3), w = Math.min(5, r.drevo * .4); r.jidlo -= n; c.jidlo += n; r.drevo -= w; c.drevo += w; } } S.zapis(s, 'dospel', { x: c }, 3); }
// Co bude s dětmi, když rodič odejde nebo umře.
export function osir(s, p, umrel) {
  for (const c of deti(s, p)) { if (c.role !== 'dite') continue; const dr = c.rodic.map((i) => S.cl(s, i)).find((r) => r && r !== p && r.role === 'osadnik'); if (dr) { c.doma = dr.dum; continue; }
    const uj = umrel && S.osad(s).filter((r) => r !== p && r.id !== s.ja && r.dum && r.jidlo > 4 && r.dr + S.vztah(r, p) > .6).sort((a, b) => S.vztah(b, p) + b.dr - S.vztah(a, p) - a.dr)[0]; if (uj) { c.rodic = [uj.id]; c.doma = uj.dum; S.zmen(uj, c, .5); S.zmen(c, uj, .4); S.zapis(s, 'ujal', { x: uj, y: c }, 4); continue; }
    if (umrel && (p.id === s.ja || c.roste - S.den(s) < VEKR)) { vyrost(s, c); continue; } c.role = 'odchozi'; c.spi = 0; c.co = null; c.kam = null; if (!S.jdi(s, c, c.x < MW / 2 ? .5 : MW - .5, c.y, { typ: 'pryc' })) S.odstran(s, c); }
}
export function zemri(s, p, jak) {
  const hr = p.id === s.ja, D = S.den(s); S.zapis(s, 'zemrel', { x: p, jak }, 5); s.hroby.push({ x: clamp(Math.round(p.x + (S.rnd(s) - .5) * 8), 1, MW - 2), y: clamp(Math.round(p.y + 2 + S.rnd(s) * 3), 1, MH - 2), jm: p.jm, z: p.look.z, rok: S.rok(s) }); const H = s.hroby[s.hroby.length - 1]; for (let i = 0; i < 40 && !S.lzeSadit(s, H.x, H.y); i++) { H.x = clamp(H.x + Math.floor(S.rnd(s) * 7) - 3, 1, MW - 2); H.y = clamp(H.y + Math.floor(S.rnd(s) * 7) - 3, 1, MH - 2); } if (s.hroby.length > 60) s.hroby.shift(); s.poc.umrel = (s.poc.umrel || 0) + 1;
  const d = deti(s, p), V = [S.cl(s, p.par), ...d].filter((q) => q && q.role === 'osadnik'); if (V[0]) { V[0].jidlo += p.jidlo; V[0].drevo += p.drevo; for (const k in p.veci || {}) O.dejVec(V[0], k, p.veci[k]); s.dila.forEach((r) => { if (r.maj === p.id) r.maj = V[0].id; }); s.zver.forEach((z) => { if (z.maj === p.id) z.maj = V[0].id; }); const dm = S.dumOf(s, p); if (dm && dm.maj === p.id && !V[0].dum) { V[0].dum = dm.id; } } for (const q of S.osad(s)) if (S.vztah(q, p) > .4) q.vi = clamp(q.vi - .02);
  const ids = d.map((q) => q.id); osir(s, p, true); S.uklid(s, p); S.odstran(s, p); if (hr) s.odchod = { jak, den: D, jm: p.jm, umrel: 1, deti: ids.filter((i) => S.cl(s, i)?.role === 'osadnik' || S.cl(s, i)?.role === 'dite') };
}
// Hrát dál za vlastní dítě.
export function prevezmi(s, id) { const c = S.cl(s, id); if (s.ja || !c || !['osadnik', 'dite'].includes(c.role)) return false; if (c.role === 'dite') vyrost(s, c); s.ja = c.id; s.odchod = null; s.karty = []; return true; }
export function dite(s, p) { // den dítěte: dům, okolí, ostatní děti
  const h = S.hod(s), d = s.didx.get(p.doma); p.spi = 0; if (h > .8 || h < .24) { if (!d) { p.spi = 1; p.cek = 10; return; } const [x, y] = S.dvere(d); if (Math.hypot(p.x - x, p.y - y) > .6) { S.jdi(s, p, x, y); p.cek = 1; } else { p.spi = 1; p.cek = 10; } return; }
  if (C.detsky(s, p) || O.detskyNapad(s, p)) return;
  const K = s.lide.filter((q) => q !== p && q.role === 'dite' && !q.pryc && S.vz2(p, q) < 22), k = K.length && S.rnd(s) < .5 ? S.kus(s, K) : null, c = k || (d ? { x: d.x + 1.5, y: d.y + 3 } : s.stred); if (k && S.vz2(p, k) < 3) { S.zmen(p, k, .03); S.zmen(k, p, .03); } S.jdi(s, p, c.x + (S.rnd(s) - .5) * 7, c.y + S.rnd(s) * 4, null, 0); p.cek = 5 + Math.floor(S.rnd(s) * 12);
}

/* ---------- nemoc ---------- */
// Nemocí je víc druhů a jeden člověk jich může mít několik naráz. p.nem je ta nejhorší, ostatní jsou v p.nem2.
const nemociP = (p) => [p.nem, ...(p.nem2 || [])].filter(Boolean), srovnejN = (p, L) => { L.sort((a, b) => b.sila - a.sila); p.nem = L[0] || null; p.nem2 = L.slice(1); };
export const maNemoc = (p, typ) => nemociP(p).find((n) => n.typ === typ);
function kteraNemoc(s) { const o = S.obdobi(s), K = Object.keys(NEMOCI); let u = S.rnd(s) * K.reduce((a, k) => a + NEMOCI[k].od[o], 0); for (const k of K) if ((u -= NEMOCI[k].od[o]) <= 0) return k; return 'ryma'; }
export function onemocni(s, p, sila = .35, typ = null, nutne = 0) {
  const D = S.den(s); if (p.role !== 'osadnik') return false; typ = NEMOCI[typ] ? typ : kteraNemoc(s); const L = nemociP(p), ma = L.find((n) => n.typ === typ); if (ma) { if (typ !== 'rana') return false; ma.sila += sila * .5; srovnejN(p, L); return true; } if (!nutne && typ !== 'rana' && (p.imun > D || p.imu?.[typ] > D) || L.length > 3) return false; if (!nutne && typ !== 'rana' && S.rnd(s) < (C.at(p, 'zdravi') - 50) / 130) return false;
  L.push({ od: D, sila, typ }); srovnejN(p, L); if (typ === 'zelene') p.look = { ...p.look, vlasy: 9 }; if (p.id === s.ja && !s.karty.some((k) => k.typ === 'nemoc')) s.karty.push({ typ: 'nemoc', den: D }); return true;
}
export function lezi(s, p) { if (!p.nem || p.nem.sila < .3 && !maNemoc(p, 'lenost') || p.id === s.ja && !p.nem.klid || S.rnd(s) < .35) return false; const h = S.hod(s); if (h > .74 || h < .22) return false; S.spat(s, p); if (!p.kam) p.cek = 22; return true; }
function nemociDen(s, D) {
  const M = [0, 1, 3][s.nast.nemoci], L = S.osad(s); if (M) for (const p of L) if (S.rnd(s) < .0011 * M) onemocni(s, p, .2 + S.rnd(s) * .2);
  const N = L.filter((p) => p.nem); for (const p of N) {
    const bl = s.stavby.some((b) => b.typ === 'bylinkar' && b.hot >= 1 && S.vz2(b, p) < 30); if (p.nem.pece !== D && p.nem.pece !== D - 1) { const q = L.filter((r) => r !== p && r.id !== s.ja && !(r.nem?.sila > .4) && (r.id === p.par || p.rodic?.includes(r.id) || r.rodic?.includes(p.id) || S.vztah(r, p) + r.dr * .2 > .5) && S.vz2(r, p) < 30 && !S.odmita(s, r, p)).sort((a, b) => S.vztah(b, p) - S.vztah(a, p))[0]; if (q) { p.nem.pece = D; S.zmen(p, q, .1); S.pamatuj(p, 'pecoval', q); if (p.jidlo < 2 && q.jidlo > 4) { q.jidlo -= 1; p.jidlo += 1; } } }
    const pece = p.nem.pece >= D - 1, klid = p.nem.klid || p.id !== s.ja, V = nemociP(p); for (const n of V) { const T = NEMOCI[n.typ] || NEMOCI.horecka;
      n.sila += (.02 + S.rnd(s) * .16 + (p.hlad ? .1 : 0) + (p.zima ? .08 : 0) + (stary(s, p) ? .05 : 0)) * T.hor - (pece ? .13 : 0) - (bl ? .07 : 0) - (klid ? .04 : 0) - Math.max(0, D - n.od - 4) * .04;
      if (T.sir && M) for (const q of L) if (q !== p && (q.dum && q.dum === p.dum || S.vz2(p, q) < 7) && !maNemoc(q, n.typ) && S.rnd(s) < (q.dum && q.dum === p.dum ? .2 : .07) * T.sir * (bl ? .6 : 1) * (M > 1 ? 1.5 : 1)) onemocni(s, q, .2 + S.rnd(s) * .2, n.typ);
      if (n.typ === 'smich') { const q = S.kus(s, L); if (q !== p && S.vz2(p, q) < 20) { S.zmen(q, p, .04); S.zmen(p, q, .06); } } if (n.typ === 'zapominani') { p.pam = (p.pam || []).slice(1); for (const i in p.vz) p.vz[i] *= .9; if (p.dluh?.length && S.rnd(s) < .1) p.dluh.shift(); } if (n.typ === 'namesic' && !p.kam && S.rnd(s) < .5) { const m = NV.volneMisto(s, p.x, p.y, 18); if (m) NV.pren(s, p, ...m); } }
    if (V.some((n) => n.sila >= 1)) { zemri(s, p, V.some((n) => n.typ === 'rana' && n.sila >= 1) ? 'zraneni' : 'nemoc'); continue; } const zbyla = V.filter((n) => n.sila > 0 && D - n.od <= 14); if (zbyla.length < V.length) { p.imu ||= {}; for (const n of V) if (!zbyla.includes(n) && NEMOCI[n.typ]?.imu) p.imu[n.typ] = D + NEMOCI[n.typ].imu; if (!zbyla.length && p.id === s.ja) S.zapis(s, 'uzdravil', { x: p }, 2); } srovnejN(p, zbyla);
  } const W = N.filter((p) => NEMOCI[p.nem?.typ]?.sir); if (W.length >= 4 && !(s.epid > D - 24)) { s.epid = D; const c = {}; W.forEach((p) => { c[p.nem.typ] = (c[p.nem.typ] || 0) + 1; }); S.zapis(s, 'epidemie', { n: W.length, co: Object.keys(c).sort((a, b) => c[b] - c[a])[0] }, 5); }
}

/* ---------- zvířata a společná pastva ---------- */
export const stado = (s, p) => s.zver.filter((z) => z.maj === p.id), pasouci = (s, p) => stado(s, p).filter((z) => ZVER[z.typ]?.pase);
export function novaZver(s, typ, p, x = null, y = null) { if (s.zver.length >= 90) return null; const d = S.dumOf(s, p), z = { id: ++s.cid, typ, maj: p.id, x: clamp(x ?? (d ? d.x + 1 : p.x), .5, MW - .5), y: clamp(y ?? (d ? d.y + 3.2 : p.y), .5, MH - .5), dir: 1 }; if (!volno(s.k, z.x | 0, z.y | 0)) { const v = vedle(s.k, z.x, z.y); if (v) [z.x, z.y] = v; } s.zver.push(z); return z; }
export function zverKrok(s) { if (s.t % 3) return; const noc = S.hod(s) > .82 || S.hod(s) < .2; for (const z of s.zver) { const m = z.maj && S.cl(s, z.maj); if (z.typ === 'stroj' && !z.cil && Math.hypot(z.x - s.stred.x, z.y - s.stred.y) > 12) { const dx = s.stred.x - z.x, dy = s.stred.y - z.y; z.cil = [clamp(z.x + dx * .25 + (S.rnd(s) - .5) * 9, 1, MW - 1), clamp(z.y + dy * .25 + (S.rnd(s) - .5) * 9, 1, MH - 1)]; } if (z.cil) { const dx = z.cil[0] - z.x, dy = z.cil[1] - z.y, D = Math.hypot(dx, dy), v = { vlk: .5, pes: .8, kun: .7, pstros: .75, kocka: .55, zelva: .1, duch: .4 }[z.typ] || .28; if (D < v) { z.cil = null; continue; } const X = z.x + dx / D * v, Y = z.y + dy / D * v; if (!uvnitr(X | 0, Y | 0) || !volno(s.k, X | 0, Y | 0)) { z.cil = null; continue; } z.x = X; z.y = Y; z.dir = dx > 0 ? 1 : -1; continue; }
  if (S.rnd(s) > (noc && z.typ !== 'vlk' ? .01 : .06)) continue; const d = m && S.dumOf(s, m), pes = z.typ === 'pes' && m && !m.spi, c = pes ? m : d ? { x: d.x + 1.5, y: d.y + 3.5 } : z, r = z.typ === 'vlk' ? 12 : pes ? 2.5 : z.typ === 'slepice' ? 4 : d && d.plot > 1.4 ? 4 : 8; z.cil = [clamp(c.x + (S.rnd(s) - .5) * 2 * r, 1, MW - 1), clamp(c.y + (S.rnd(s) - .5) * 1.6 * r, 1, MH - 1)]; } }
export function porazZver(s, p, z) { if (!z || !s.zver.includes(z) || z.maj !== p.id || !ZVER[z.typ].maso) return 0; s.zver = s.zver.filter((q) => q !== z); p.jidlo += ZVER[z.typ].maso; return ZVER[z.typ].maso; }
function zverDen(s, D) {
  const o = S.obdobi(s), L = S.osad(s); s.zver = s.zver.filter((z) => z.do ? z.do > D : S.cl(s, z.maj)?.role === 'osadnik'); const pas = s.zver.reduce((a, z) => a + (ZVER[z.typ]?.pase || 0), 0); s.pastva = clamp(s.pastva + [.1, .08, .05, .01][o] * s.pastva * (1.25 - s.pastva) * (1.2 - s.sucho * .5) + .004 - pas * .0011, .03, 1);
  for (const z of s.zver.slice()) { const T = ZVER[z.typ], m = S.cl(s, z.maj); if (!T || !m) continue; m.jidlo = Math.max(0, m.jidlo + T.dava * (T.pase ? .25 + .75 * s.pastva : 1) * (o === 3 && T.dava > 0 ? .5 : 1));
    if (T.pase && s.pastva < .12 && S.rnd(s) < .05) { s.zver = s.zver.filter((q) => q !== z); m.jidlo += 1; S.zapis(s, 'zverHlad', { x: m }, 2); continue; }
    if (T.pase && S.roste(s) && S.rnd(s) < .035 * (1.3 - s.pastva)) { const d = S.dumOf(s, m); if (!d || d.plot > 1.4) continue; const c = s.domy.filter((q) => q !== d && q.maj && q.pole.length && q.ur > .15 && q.plot < 1.4 && Math.hypot(q.x - d.x, q.y - d.y) < 13)[0], O = c && S.cl(s, c.maj); if (O && O !== m) { c.ur = Math.max(0, c.ur - .12 * T.pase); s.zmena.add(c); z.x = c.pole[0] % MW + .5; z.y = (c.pole[0] / MW | 0) + .5; S.pamatuj(O, 'skoda', m); S.zmen(O, m, -.14); S.pripad(s, 'skoda', m, O, .9, []); } }
    if (s.zver.length < 80 && S.rnd(s) < .006 && s.zver.filter((q) => q.maj === z.maj && q.typ === z.typ).length > 1) novaZver(s, z.typ, m, z.x, z.y); }
  for (const p of L) { const st = stado(s, p); if (p.id === s.ja) { const Lm = S.clenem(s, p, 'limit', 'pastva'); if (Lm && pasouci(s, p).length > Lm.limit && S.rnd(s) < .3) S.prestupek(s, p, 'pastva', Lm); continue; } if (p.jidlo < 1.5 && st.length) { const z = st.filter((q) => ZVER[q.typ].maso).sort((a, b) => ZVER[a.typ].maso - ZVER[b.typ].maso)[0]; if (z) porazZver(s, p, z); } else if (p.dum && p.jidlo > 13 && st.length < 6 && S.rnd(s) < .03 + p.ch * .03) { const Lm = S.clenem(s, p, 'limit', 'pastva'); const z0 = S.rnd(s); let typ = p.jidlo > 21 && p.ch > .45 ? 'krava' : p.jidlo > 15 && S.rnd(s) < .6 ? 'koza' : S.rnd(s) < .2 && !st.some((z) => z.typ === 'pes') ? 'pes' : 'slepice'; const z1 = S.rnd(s); if (typ === 'slepice' && z1 > .5) typ = z1 > .8 ? 'husa' : z1 > .64 ? 'prase' : 'kocka'; if (typ === 'krava' && z1 < .3) typ = z1 < .18 ? 'kun' : z1 < .25 ? 'pstros' : 'zelva'; if (['kocka', 'kun', 'zelva', 'husa'].includes(typ) && st.some((z) => z.typ === typ)) typ = 'slepice'; if (typ === 'koza' && z0 > .4) typ = 'ovce'; if (typ === 'krava' && z0 > .6) typ = 'lama'; if (Lm && ZVER[typ].pase && pasouci(s, p).length >= Lm.limit && S.drziSlovo(s, p, Lm)) typ = 'slepice'; if (p.jidlo > ZVER[typ].cena + 3) { p.jidlo -= ZVER[typ].cena; novaZver(s, typ, p); if (typ !== 'slepice') S.zapis(s, 'zver' + typ, { x: p }, 1); } }
    const Lm = S.clenem(s, p, 'limit', 'pastva'); if (Lm && pasouci(s, p).length > Lm.limit) { if (S.drziSlovo(s, p, Lm)) porazZver(s, p, pasouci(s, p)[0]); else if (S.rnd(s) < .4) S.prestupek(s, p, 'pastva', Lm); } }
}
export function vlci(s) { const O = S.osad(s).filter((p) => stado(s, p).some((z) => !HLIDA.includes(z.typ) && z.typ !== 'mamut')); let n = 0; for (const p of O) { const d = S.dumOf(s, p); if (d && d.plot > 1.4 || NV.hlida(s, p) || S.rnd(s) < .45) continue; const z = S.kus(s, stado(s, p).filter((q) => q.typ !== 'mamut')); s.zver = s.zver.filter((q) => q !== z); n++; if (n > 5) break; } const c = O[0] || s.stred; for (let i = 0; i < 4; i++) { const x = clamp(c.x + (S.rnd(s) - .5) * 26, 1, MW - 2), y = clamp(c.y + (S.rnd(s) - .5) * 22, 1, MH - 2); if (volno(s.k, x | 0, y | 0)) s.zver.push({ id: ++s.cid, typ: 'vlk', maj: 0, x, y, dir: 1, do: S.den(s) + 2 }); } S.zapis(s, 'vlci', { n, mx: c.x, my: c.y }, 4); return n; }

/* ---------- dluhy a práce za jídlo ---------- */
export function pujc(s, od, komu, n = 5) { if (od.jidlo < n) return false; od.jidlo -= n; komu.jidlo += n; (komu.dluh ||= []).push({ komu: od.id, n, do: S.den(s) + 10 }); return true; }
export function splat(s, p, i = 0) { const d = p.dluh?.[i], v = d && S.cl(s, d.komu); if (!d) return false; if (!v) { p.dluh.splice(i, 1); return true; } if (p.jidlo < d.n) return false; p.jidlo -= d.n; v.jidlo += d.n; p.dluh.splice(i, 1); S.zmen(v, p, .12); S.pamatuj(v, 'vratil', p); return true; }
function dluhyDen(s, D) {
  for (const p of S.osad(s)) for (let i = (p.dluh || []).length - 1; i >= 0; i--) { const d = p.dluh[i], v = S.cl(s, d.komu); if (!v || v.role !== 'osadnik') { p.dluh.splice(i, 1); continue; } if (D < d.do) continue; if (p.id !== s.ja && p.jidlo >= d.n + 1 && p.po + S.vztah(p, v) * .3 + S.rnd(s) * .5 > .55) { splat(s, p, i); if (v.id === s.ja) S.zapis(s, 'vratil', { x: p, y: v, n: d.n }, 3); continue; } if (!d.odklad && (p.jidlo < d.n || p.id === s.ja)) { d.odklad = 1; d.do = D + 5; if (p.id === s.ja) S.zapis(s, 'dluzis', { x: v, n: d.n }, 3); continue; } p.dluh.splice(i, 1); S.zmen(v, p, -.25); v.vi = clamp(v.vi - .03); S.pamatuj(v, 'nevratil', p); S.pripad(s, 'dluh', p, v, .95, []); }
  const L = S.osad(s); for (const p of L) if (p.id !== s.ja && p.jidlo < 1.6 && !(p.dluh || []).length && S.rnd(s) < .16) { const q = L.filter((r) => r !== p && r.id !== s.ja && r.jidlo > 14 && S.vztah(r, p) > -.15 && r.vi > .35 && !S.odmita(s, r, p) && S.vz2(r, p) < 35)[0]; if (q && pujc(s, q, p, 4)) S.zapis(s, 'pujcil', { x: q, y: p }, 1); }
  for (const j of s.najem || []) { const q = S.cl(s, j.q), p = S.ja(s); if (!p || !q || q.role !== 'osadnik') continue; if (j.co === 'drevo') p.drevo += 6; }
  s.najem = [];
}

/* ---------- ozdoby ---------- */
function ozdoby(s) { const n = s.stavby.filter((b) => DEKO.includes(b.typ)).length; if (n > 46 || S.rnd(s) > .16) return; const p = S.kus(s, S.osad(s)), d = p && S.dumOf(s, p); if (!d || d.hot < 1 || p.id === s.ja || p.drevo < 13) return; const typ = p.vi > .55 && S.rnd(s) < .4 ? 'lavicka' : p.od < .4 && S.rnd(s) < .6 ? 'lucerna' : S.roste(s) && S.rnd(s) < .25 ? 'strasak' : S.kus(s, ['kvetiny', 'kvetiny', 'lampiony', 'houpacka', 'neon', 'robot', 'fontana', 'totem', 'zvon', 'trampolina', 'plamenak', 'budka', 'dalekohled', 'kolotoc', 'balon', 'sachy', 'delo', 'akvarium', 'houpadlo', 'pisek', 'knihobudka', 'ptacnik', 'slunecnik', 'stul', 'hodinyS', 'jezirko', 'oblouk', 'trpaslik', 'studankaP', 'terc', 'telka', 'vana', 'vlajecky', 'ohrivac', ...(S.obdobi(s) === 3 ? ['snehulak', 'snehulak', 'snehulak'] : [])]); for (let i = 0; i < 12; i++) { const x = d.x + Math.floor(S.rnd(s) * 9) - 3, y = d.y + Math.floor(S.rnd(s) * 7) - 1; if (!S.lzeStavet(s, typ, x, y)) continue; const b = S.postav(s, typ, x, y, p); if (b) { p.drevo -= S.CENY[typ].drevo; b.dr = S.CENY[typ].drevo; b.hot = 1; } break; } }

/* ---------- divy: věci, které tu zbyly nebo spadly z nebe ---------- */
export const DIVY = { kruh: [4, 3], kostra: [5, 2], obr: [3, 2], vrak: [5, 2], obelisk: [1, 1], hriby: [3, 2], krystal: [2, 2], lokomotiva: [5, 2], talir: [3, 2], prastrom: [3, 2], hlava: [2, 2], krater: [3, 2], ...DIVY2 };
const DOMA = { kruh: 1, kostra: 6, obr: 0, vrak: 6, obelisk: 5, hriby: 7, krystal: 7, lokomotiva: 5, talir: 1, prastrom: 4, hlava: 2, krater: 2, ...DOMA2 };
const mistoDivu = (s, w, h, x, y) => { for (let b = -1; b <= h; b++) for (let a = -1; a <= w; a++) { const X = x + a, Y = y + b; if (X < 2 || Y < 4 || X > MW - 3 || Y > MH - 4) return false; const i = ix(X, Y); if (s.k.ter[i] !== TRAVA || s.k.dum[i] || s.k.pole[i]) return false; } return !s.studny.some((q) => q.x > x - 3 && q.x < x + w + 2 && q.y > y - 3 && q.y < y + h + 2); };
export function rozmistiDivy(s) {
  const L = Object.keys(DIVY).filter((t) => t !== 'krater'); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(S.rnd(s) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  for (const typ of L) { const [w, h] = DIVY[typ]; for (let n = 0; n < 200; n++) { const x = 3 + Math.floor(S.rnd(s) * (MW - 10)), y = 5 + Math.floor(S.rnd(s) * (MH - 12)); if (Math.hypot(x - s.stred.x, y - s.stred.y) < 11 || n < 130 && s.k.kraj[ix(x, y)] !== DOMA[typ] || s.divy.some((q) => Math.hypot(q.x - x, q.y - y) < 12) || !mistoDivu(s, w, h, x, y)) continue; const b = { id: ++s.cid, typ, x, y, w, h, den: -99, hot: 1 }; s.divy.push(b); S.obsad(s, b); break; } }
}
export const uDivu = (b) => [b.x + b.w / 2, b.y + b.h + .4];
// Co kdo u divu najde. Nic není zaručené, za dvanáct dní se vyplatí jít znovu.
export function prozkoumej(s, p, b) {
  if (!b) return; const D = S.den(s), znovu = D - b.den < 12, u = S.rnd(s); b.den = D; let jak = 'nic'; if (!znovu) { if (u < .24) { jak = 'jidlo'; p.jidlo += 6; } else if (u < .46) { jak = 'drevo'; p.drevo += 7; } else if (u < .6) { jak = 'nastroj'; p.nastroj = s.t + DEN * 14; } else if (u < .7) { const z = novaZver(s, S.kus(s, ['slepice', 'koza', 'ovce', 'lama', 'pes']), p, p.x, p.y); jak = z ? 'zvire' : 'nic'; } else if (u < .82) { jak = 'klid'; S.vic(p, .08); } else if (u < .9) { jak = 'uraz'; if (!onemocni(s, p, .34, 'rana')) jak = 'nic'; } else if (u < .95) { jak = 'vec'; O.dejVec(p, S.kus(s, ['kov', 'zlato', 'krystal']), 2); } else if (u < .97) { jak = 'dilo'; const m = O.noveDilo(s, p, 'socha'); if (m) m.aut = m.hl = ['?', 0, 0]; } }
  S.zapis(s, 'nalez', { x: p, co: b.typ, jak: 'n' + jak }, p.id === s.ja ? 3 : jak === 'nic' ? 1 : 2);
}
// Z čeho si kdo postaví dům: často srub, jinak podle kraje a nálady. 0 srub, 1 jurta, 2 hliněný, 3 houba, 4 vagon, 5 věž.
const SLOH = [[0, 8], [5, 13], [4, 15], [1, 9], [3, 6], [2, 10], [1, 12], [3, 14], [22, 18], [21, 17], [22, 16], [20, 23], [2, 17], [3, 21], [17, 23], [20, 11]]; export function slohDomu(s, x, y) { const u = S.rnd(s); return u < .4 ? 0 : u < .7 ? SLOH[s.k.kraj[ix(x, y)]][u < .56 ? 0 : 1] : 1 + Math.floor(S.rnd(s) * (S.SLOHY - 1)); }

/* ---------- rány a návštěvy ---------- */
export function spust(s, typ) {
  const D = S.den(s), L = S.osad(s), ok = OK.zasah(s, typ) ?? ZP.zasah(s, typ) ?? MZ.zasah(s, typ) ?? PL.zasah(s, typ); if (ok !== undefined) return ok; switch (typ) {
    case 'sucho': s.sucho = 1; s.dest = false; s.studny.forEach((w) => { w.hl *= .45; }); S.zapis(s, 'velkeSucho', { mx: s.stred.x, my: s.stred.y }, 4); return true;
    case 'hojnost': L.forEach((p) => { p.jidlo += 6; p.drevo += 3; }); s.ryby = 1; s.plody = 1; s.pastva = 1; S.zapis(s, 'hojnost', {}, 3); return true;
    case 'prichozi': return prijdou(s, 1); case 'skupina': return prijdou(s, 4, 1);
    case 'kupec': return S.kupecPrijde(s); case 'lupici': return !s.tabor && S.lupiciPrijdou(s);
    case 'muzikant': { if (L.length < 2) return false; L.forEach((p) => { if (S.rnd(s) < .5 + p.dr * .5) { S.vic(p, .06); const q = S.kus(s, L); if (q !== p && S.vz2(p, q) < 34) { S.zmen(p, q, .12); S.zmen(q, p, .12); } } }); S.zapis(s, 'muzikant', { mx: s.stred.x, my: s.stred.y }, 3); return true; }
    case 'boure': { s.boure = s.t + 150; s.dest = true; let n = 0; for (let i = 0; i < 160 && n < 16; i++) { const x = Math.floor(s.stred.x + (S.rnd(s) - .5) * 60), y = Math.floor(s.stred.y + (S.rnd(s) - .5) * 46); if (uvnitr(x, y) && s.k.stromy[ix(x, y)] > 50) { s.k.stromy[ix(x, y)] = 0; n++; } } const Q = s.domy.filter((d) => d.maj && d.hot >= 1 && S.rnd(s) < .13); Q.forEach((d) => { d.hot = .7; d.dr = 6; d.plot = Math.max(0, d.plot - 1); s.zmena.add(d); }); s.domy.forEach((d) => { d.ur *= .93; }); S.zapis(s, 'boure', { n: Q.length, mx: s.stred.x, my: s.stred.y }, 5); return true; }
    case 'povoden': { s.povoden = s.t + DEN; const Q = s.domy.filter((d) => Math.abs(s.k.stred[clamp(Math.floor(d.y), 0, MH - 1)] - d.x) < 11); Q.forEach((d) => { d.ur *= .45; d.vlaha = 1; const m = d.maj && S.cl(s, d.maj); if (m) { m.jidlo *= .75; } if (S.rnd(s) < .25 && d.hot >= 1) { d.hot = .75; d.dr = 6; } s.zmena.add(d); }); s.stavby.filter((b) => b.typ === 'most' && b.hot >= 1 && S.rnd(s) < .5).forEach((b) => { b.hot = .6; b.dr = 7; S.obsad(s, b); }); s.ryby = clamp(s.ryby + .2); S.zapis(s, 'povoden', { n: Q.filter((d) => d.maj).length, mx: s.k.stred[Math.floor(s.stred.y)], my: s.stred.y }, 5); return true; }
    case 'pozar': { const d = S.kus(s, s.domy.filter((q) => q.maj && q.hot >= 1)); if (!d) return false; S.pozar(s, d); return true; }
    case 'nemoc': { const p = S.kus(s, L.filter((q) => !q.nem && !(q.imun > D) && (q.id !== s.ja || L.length < 3))); return !!p && onemocni(s, p, .4, null, 1) && (S.zapis(s, 'nemocny', { x: p }, 3), true); }
    case 'vlci': vlci(s); return true;
    case 'vyberci': return vyberciPrijde(s);
    case 'meteor': { for (let n = 0; n < 120; n++) { const a = S.rnd(s) * 6.28, r = 9 + S.rnd(s) * 16, x = Math.floor(s.stred.x + Math.cos(a) * r), y = Math.floor(s.stred.y + Math.sin(a) * r * .8); if (!mistoDivu(s, 3, 2, x, y)) continue; const b = { id: ++s.cid, typ: 'krater', x, y, w: 3, h: 2, den: -99, hot: 1 }, st = s.divy.filter((q) => q.typ === 'krater'); if (st.length > 3) { S.obsad(s, st[0], 0); s.divy = s.divy.filter((q) => q !== st[0]); } for (let d = -5; d <= 6; d++) for (let c = -5; c <= 7; c++) { const X = x + c, Y = y + d; if (uvnitr(X, Y) && Math.hypot(c - 1, d - .5) < 5 + S.rnd(s)) s.k.stromy[ix(X, Y)] = 0; } s.divy.push(b); S.obsad(s, b); s.meteor = { t: s.t, x: x + 1.5, y: y + 1 }; for (const p of L) if (S.vz2(p, b) < 6) onemocni(s, p, .3, 'rana'); S.zapis(s, 'meteor', { mx: x + 1.5, my: y + 1 }, 5); return true; } return false; }
    case 'vzducholod': { if (!L.length || s.lod && s.t - s.lod.t < DEN * .5) return false; s.lod = { t: s.t, y: s.stred.y - 3 }; let n = 0; for (let i = 0; i < 6; i++) { const p = S.kus(s, L); if (i % 2) p.drevo += 4; else p.jidlo += 4; n++; } S.zapis(s, 'vzducholod', { n, mx: s.stred.x, my: s.stred.y }, 4); return true; }
    case 'otresy': { s.otresy = s.t + 26; let n = 0; s.domy.forEach((d) => { if (d.maj && d.hot >= 1 && S.rnd(s) < .1) { d.hot = .75; d.dr = 6; s.zmena.add(d); n++; } }); s.studny.forEach((w) => { w.hl = clamp(w.hl * (.5 + S.rnd(s) * .9), 0, w.max); }); S.zapis(s, 'otresy', { n, mx: s.stred.x, my: s.stred.y }, 5); return true; }
    case 'stroj': { if (s.zver.some((z) => z.typ === 'stroj')) return false; let x = 1, y = Math.floor(s.stred.y); for (let i = 0; i < 60 && !volno(s.k, x, y); i++) y = 4 + Math.floor(S.rnd(s) * (MH - 8)); s.zver.push({ id: ++s.cid, typ: 'stroj', maj: 0, x: x + .5, y: y + .5, dir: 1, do: D + 10 }); S.zapis(s, 'stroj', { mx: x, my: y }, 4); return true; }
  } return !!NV.spust(s, typ);
}
export function prijdou(s, n, hlad) { let x = S.rnd(s) < .5 ? 1 : MW - 2, y = 0; for (let i = 0; i < 90; i++) { y = 4 + Math.floor(S.rnd(s) * (MH - 8)); if (volno(s.k, x, y) && volno(s.k, x, Math.min(MH - 1, y + 1))) break; } if (!volno(s.k, x, y)) return false; if (S.osad(s).length + n > (s.strop || 80) + 10) return false; const N = []; for (let i = 0; i < n; i++) { const p = S.clovek(s, x, y + (i % 2 ? .6 : 0), { jidlo: hlad ? 1 + S.rnd(s) * 2 : 10, drevo: hlad ? 0 : 5 }); p.nar = S.den(s) - Math.floor(S.rnd(s) * 6 * VEKR); N.push(p); } S.reindex(s); N.forEach((a) => N.forEach((b) => S.zmen(a, b, .4))); s.poc.prisel += n; S.zapis(s, n > 1 ? 'skupina' : 'prisel', n > 1 ? { n, mx: x, my: y } : { x: N[0] }, n > 1 ? 4 : 2); return true; }
// Ozbrojenec odjinud chce dávku a slibuje ochranu. Každý se rozhodne sám za sebe.
function vyberciPrijde(s) { if (s.vyber || S.osad(s).length < 3) return false; const y0 = Math.floor(s.stred.y); let y = y0; for (let i = 0; i < 40 && !volno(s.k, 1, y); i++) y = 4 + Math.floor(S.rnd(s) * (MH - 8)); const p = S.clovek(s, 1, y, { role: 'vyberci', si: .95, ch: .85 }); S.reindex(s); s.vyber = { id: p.id, den: S.den(s), ja: null }; S.jdi(s, p, s.stred.x + 1, s.stred.y + 3); S.zapis(s, 'vyberci', { mx: s.stred.x, my: s.stred.y }, 5); if (s.ja) s.karty.push({ typ: 'vyberci', den: S.den(s) }); return true; }
function vyberVyres(s, D) {
  const V = s.vyber, L = S.osad(s); if (!V || D - V.den < 2) return; s.vyber = null; s.vyberMin = D; const X = S.cl(s, V.id), P = [], R = []; for (const p of L) (p.id === s.ja ? V.ja === 'ne' : p.od * .55 + p.vi * .4 + (NV.maDraka(s, p) ? 1 : 0) + (p.jidlo < 5 ? .12 : 0) + S.rnd(s) * .25 > .66) ? R.push(p) : P.push(p);
  const f = R.reduce((a, p) => a + p.si * (.4 + p.od * .5) + (NV.maDraka(s, p) ? 2 : 0), 0), F = 1.6 + L.length * .09 + S.rnd(s) * 1.5; let n = 0; const ber = (p, k) => { const m = Math.min(k, p.jidlo); p.jidlo -= m; n += m; };
  if (R.length && f > F) { R.forEach((p) => { S.vic(p, .05); }); S.zapis(s, 'odehnali', { n: R.length, m: P.length }, 5); } else { P.forEach((p) => ber(p, 3)); R.forEach((p) => { ber(p, 6); p.vi = clamp(p.vi - .05); const d = S.dumOf(s, p); if (d) { d.plot = 0; s.zmena.add(d); } }); s.ochrana = D + 40; S.zapis(s, R.length ? 'vybralS' : 'vybral', { n: Math.round(n), m: R.length }, 5); }
  if (X) { X.co = null; X.kam = null; X.cek = 0; if (!S.jdi(s, X, .5, X.y, { typ: 'pryc' })) S.odstran(s, X); }
}

/* ---------- každý den ---------- */
export function novyDen(s) {
  const D = S.den(s), o = S.obdobi(s), L = S.osad(s); nemociDen(s, D); zverDen(s, D); dluhyDen(s, D); ozdoby(s); vyberVyres(s, D);
  for (const p of S.osad(s)) { const v = vek(s, p); if (v > 9 && ![6, 13].includes(p.look.vlasy)) p.look = { ...p.look, vlasy: 6 }; if (v > 11 && S.rnd(s) < (v - 11) * .005) { zemri(s, p, 'vek'); continue; }
    const q = p.par && S.cl(s, p.par); if (p.par && (!q || q.role !== 'osadnik')) p.par = 0; else if (q) { S.zmen(p, q, clamp((.62 - S.vztah(p, q)) * .1, 0, .05)); if (p.jidlo < 4 && q.jidlo > 7) { p.jidlo += 3; q.jidlo -= 3; } if (p.id !== s.ja && S.vztah(p, q) < -.1 && S.rnd(s) < .2) { rozejdi(s, p); continue; } if (p.id < q.id) dtko(s, p, q, D); } else if (p.id !== s.ja && v < 9 && S.rnd(s) < .16) { const k = S.osad(s).filter((r) => r.id !== s.ja && muze(s, p, r) && (r.look.z !== p.look.z || (p.id + r.id) % 9 === 0) && S.vztah(p, r) > .34 && S.vztah(r, p) > .34).sort((a, b) => S.vztah(p, b) - S.vztah(p, a))[0]; if (k) spoj(s, p, k); } }
  for (const c of s.lide.filter((q) => q.role === 'dite')) { const R = c.rodic.map((i) => S.cl(s, i)).filter((r) => r && r.role === 'osadnik'); if (!R.length) { osirele(s, c); continue; } const r = R.sort((a, b) => b.jidlo - a.jidlo)[0]; r.jidlo = Math.max(0, r.jidlo - .4); c.doma = R.find((a) => a.dum)?.dum || 0; R.forEach((a) => { S.zmen(a, c, .02); S.zmen(c, a, .02); }); if (D >= c.roste) vyrost(s, c); }
  // Stavby, které něco dělají každý den, a bludný stroj.
  for (const b of s.stavby) { if (b.hot < 1) continue; if (b.typ === 'sklenik') { const K = (b.maj ? [b.maj] : b.spolu || []).map((i) => S.cl(s, i)).filter((p) => p?.role === 'osadnik'); K.forEach((p) => { p.jidlo += (o === 3 ? 1.3 : .8) / Math.sqrt(K.length); }); } else if (b.typ === 'lazne') for (const p of S.osad(s)) { if (S.vz2(b, p) > 28 || S.rnd(s) > .3) continue; S.vic(p, .012); if (p.nem) p.nem.sila -= .06; } else if (b.typ === 'vysilac' && S.osad(s).length < (s.strop || 80) * .8 && S.rnd(s) < .035) prijdou(s, 1); }
  for (const z of s.zver) if (z.typ === 'stroj') { const p = S.osad(s).sort((a, b) => S.vz2(a, z) - S.vz2(b, z))[0]; if (p && S.vz2(p, z) < 18) p.drevo += 3; }
  if (D < 6) return; const n = S.osad(s).length, u = (x) => S.rnd(s) < x * [0, 1, 3][s.nast.zivly]; if (u(o === 1 ? .022 : .008)) spust(s, 'boure'); else if (o === 0 && u(.03)) spust(s, 'povoden'); if (n > 5 && s.nast.nemoci && u(o === 3 ? .016 : .007)) spust(s, 'nemoc'); if (s.zver.length > 3 && u(o === 3 ? .035 : .006)) vlci(s); if (n > 4 && u(.012)) spust(s, 'muzikant'); if (n > 8 && u(.006)) prijdou(s, 3 + Math.floor(S.rnd(s) * 3), 1); if (n >= 14 && D > 30 && D - (s.vyberMin || 0) > 40 && u(.012)) vyberciPrijde(s); if (D > 9) { if (u(.0035)) spust(s, 'meteor'); if (n > 3 && u(.011)) spust(s, 'vzducholod'); if (u(.0045)) spust(s, 'otresy'); if (u(.006)) spust(s, 'stroj'); }
}
function osirele(s, c) { c.role = 'odchozi'; c.spi = 0; c.kam = null; c.co = null; if (!S.jdi(s, c, c.x < MW / 2 ? .5 : MW - .5, c.y, { typ: 'pryc' })) S.odstran(s, c); }
function dtko(s, p, q, D) { const J0 = p.id === s.ja || q.id === s.ja, n = s.lide.filter((c) => c.role === 'dite' && c.rodic.includes(p.id)).length; if (p.ceka) { if (D >= p.ceka) { p.ceka = 0; narod(s, p, q); } return; } if (n >= 3 || vek(s, p) > 7 || vek(s, q) > 7 || p.jidlo + q.jidlo < 9 || s.lide.length >= (s.strop || 80) + 12 || !p.dum) return; if (S.rnd(s) < (J0 ? .06 : .055)) { if (J0) { if (!s.karty.some((k) => k.typ === 'dite') && !(s.bezDeti > D)) s.karty.push({ typ: 'dite', kdo: p.id === s.ja ? q.id : p.id, den: D }); } else if (p.look.z !== q.look.z) p.ceka = D + 9; } }

/* ---------- co s tím může hráč ---------- */
export function hrac(s, a, p, q) {
  const D = S.den(s); switch (a.typ) {
    case 'hra': if (q?.role !== 'dite' || q.mlDen === D) return { ok: false, uz: 1 }; q.mlDen = D; S.zmen(q, p, .1); q.rodic.forEach((i) => S.zmen(S.cl(s, i), p, .05)); return { ok: true };
    case 'par': { const ok = muze(s, p, q) && S.vztah(q, p) > .4 && S.vztah(q, p) + S.rnd(s) * .4 > .55 && spoj(s, p, q); if (!ok) S.zmen(q, p, -.04); return { ok }; }
    case 'rozchod': if (p.par !== q.id) return { ok: false }; rozejdi(s, p); return { ok: true };
    case 'osetri': if (!q.nem || q.nem.pece === D) return { ok: false, uz: 1 }; q.nem.pece = D; q.nem.sila -= .12; S.zmen(q, p, .22); S.pamatuj(q, 'pecoval', p); if (S.rnd(s) < .08) onemocni(s, p, .25, q.nem?.typ); return { ok: true };
    case 'pujc': return { ok: (q.dluh || []).length < 2 && pujc(s, p, q) && (S.zmen(q, p, .1), true) };
    case 'pujcSi': if (q.pjDen === D) return { ok: false, uz: 1 }; q.pjDen = D; return { ok: S.vztah(q, p) > .05 && q.jidlo > 9 && (p.dluh || []).length < 3 && !S.odmita(s, q, p) && pujc(s, q, p) };
    case 'splat': return { ok: splat(s, p, a.i) };
    case 'darD': { const n = Math.min(3, p.drevo); if (n < 1) return { ok: false }; p.drevo -= n; q.drevo += n; S.zmen(q, p, .1); return { ok: true }; }
    case 'najmi': { if (q.njDen === D) return { ok: false, uz: 1 }; const d = S.dumOf(s, p), b = S.mojeStavba(s); if (p.jidlo < 3 || S.vztah(q, p) < -.2 || S.odmita(s, q, p) || q.nem?.sila > .4 || a.co === 'pole' && !d?.pole.length || a.co === 'stavba' && !b) return { ok: false }; q.njDen = D; p.jidlo -= 3; q.jidlo += 3; q.spi = 0; q.cek = 0; if (q.po + S.vztah(q, p) * .3 + S.rnd(s) * .5 < .42) { S.zmen(p, q, -.2); S.pamatuj(p, 'osidil', q); return { ok: true, osidil: 1 }; } if (a.co === 'pole') { d.prace += 2; d.vlaha = clamp(d.vlaha + .3); S.napole(s, q, d, 'pole'); } else if (a.co === 'drevo') { s.najem.push({ q: q.id, co: 'drevo' }); S.drevo(s, q); } else S.stavet(s, q, b); return { ok: true }; }
    case 'koupZver': { const T = ZVER[a.co]; if (!T || !q || !['kupec', 'osadnik'].includes(q.role) || p.jidlo < T.cena || S.vztah(q, p) < -.3) return { ok: false }; if (q.role === 'osadnik') { const z = s.zver.find((r) => r.maj === q.id && r.typ === a.co); if (!z || q.jidlo < 3 && T.pase) return { ok: false }; p.jidlo -= T.cena; q.jidlo += T.cena; z.maj = p.id; S.zmen(q, p, .05); return { ok: true }; } if (!novaZver(s, a.co, p, q.x, q.y)) return { ok: false }; p.jidlo -= T.cena; return { ok: true }; }
    case 'poraz': return { ok: porazZver(s, p, a.z) > 0 };
    case 'darujZver': { if (a.z?.maj !== p.id || !s.zver.includes(a.z) || !q || q.role !== 'osadnik') return { ok: false }; a.z.maj = q.id; S.zmen(q, p, .3); S.pamatuj(q, 'dal', p); return { ok: true }; }
    case 'odved': { const z = a.z, m = z && S.cl(s, z.maj); if (!m || m === p || !s.zver.includes(z)) return { ok: false }; const pes = stado(s, m).some((r) => HLIDA.includes(r.typ)), sv = S.svedci(s, p, pes ? 12 : 7); if (HLIDA.includes(z.typ)) return { ok: false }; z.maj = p.id; if (sv.length || pes) { S.zmen(m, p, -.4); sv.forEach((r) => S.zmen(r, p, -.2)); S.pamatuj(m, 'ukradl', p); S.pripad(s, 'zvire', p, m, .9, sv); } else S.zapis(s, 'zvireN', { x: m }, 3); return { ok: true, videli: sv.length || (pes ? 1 : 0) }; }
    case 'jizva': return { ok: false };
  } return null;
}
export function dopln(s) { O.dopln(s); s.zver ||= []; s.hroby ||= []; s.najem ||= []; s.divy ||= []; s.pastva ??= 1; const D = S.den(s); s.lide.forEach((p) => { p.nar ??= D - (p.id === s.ja ? 0 : (p.id * 37 % 300)); }); }
