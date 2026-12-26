// Společné plány: zakládají se, lidé se přidávají, vycházejí i nevycházejí, hráčovy zásahy a nesmysly nic nerozbijí.
import * as S from '../js/sim.js';
import * as PL from '../js/plany.js';
let chyb = 0; const ok = (v, co) => { if (!v) { chyb++; console.log('CHYBA', co); } };
const videl = {}, svet = (n) => { const s = S.novySvet(n, { pocatek: 3 }, { jm: 'Kim' }); for (let i = 0; i < 100; i++) S.krok(s); s.karty = []; return s; };
export const nesmysl = (s) => { const id = new Set(); for (const z of s.pla) { const c = PL.PLANY[z.k]; if (!c || id.has(z.id)) return 'id'; id.add(z.id); if (!z.kdo.length || new Set(z.kdo).size !== z.kdo.length || z.kdo.length > c.max) return 'lidé ' + z.k; for (const i of z.kdo) { const p = S.cl(s, i); if (p?.role === 'dite' && !c.deti) return 'dítě v ' + z.k; } if (!Number.isFinite(z.v) || z.hot > c.dni) return 'dny'; } return JSON.stringify(s.pla).includes('null') ? 'null' : ''; };
for (let seed = 0; seed < 6; seed++) {
  const s = svet(300 + seed); s.nast.spolu = 3; let min = 0;
  for (let i = 0; i < 240 * 70; i++) {
    S.krok(s); while (s.karty.length) { const k = s.karty[0]; if (k.typ === 'plan') S.vyridKartu(s, k, i % 2 ? 'a' : 'b'); s.karty = s.karty.filter((x) => x !== k); }
    if (i % 60 === 0) { const e = nesmysl(s); if (e) { ok(false, `${seed}/${i}: ${e}`); break; } }
    if (i % 240 === 7) { const me = S.ja(s); if (!me) continue; const q = S.kus(s, s.lide.filter((x) => x !== me)), u = i / 240 % PL.klice.length | 0;
      for (const a of [{ co: 'zaloz', k: PL.klice[u], q: q?.id }, { co: 'zvi', z: s.pla[0]?.id, q: q?.id }, { co: 'pridat', z: s.pla[1]?.id }, { co: 'makej', z: PL.planyP(s, me)[0]?.id }, i % 1200 === 7 && { co: 'odejdi', z: PL.planyP(s, me)[0]?.id }, { co: 'zaloz', k: '__proto__' }, { co: 'zaloz' }, { co: 'zvi', z: 1e9, q: -1 }, { co: 'nic' }].filter(Boolean)) S.hrac(s, { typ: 'plan', ...a }); }
  }
  for (const h of s.plaH) { videl[h.k] ||= [0, 0]; videl[h.k][h.ok]++; min++; } ok(min > 3, `svět ${seed}: skoro žádné plány (${min})`);
  const a = JSON.stringify(s), b = JSON.parse(a); S.dopln(S.oprav(b)); ok(JSON.stringify(b.pla) === JSON.stringify(s.pla), 'po načtení jsou plány jiné');
}
// Každý plán musí jít dotáhnout do dobrého i špatného konce.
for (const k of PL.klice) for (const v of [9, -9]) { const s = svet(77); s.karty = []; const L = S.osad(s).slice(0, PL.PLANY[k].max); for (const p of L) { p.jidlo = p.drevo = 40; } const z = PL.zaloz(s, L[0], k); ok(z, 'nejde založit ' + k); if (!z) continue; for (const p of L.slice(1)) PL.pridej(s, z, p); z.hot = PL.PLANY[k].dni - 1; z.v = v; const n = s.plaH.length; PL.novyDen(s, S.den(s)); ok(s.plaH.length === n + 1 && s.plaH.at(-1).ok === (v > 0 ? 1 : 0), `${k}: nedoběhl (${v})`); ok(!nesmysl(s), k + ' ' + nesmysl(s)); for (let i = 0; i < 480; i++) S.krok(s); }
// Rozbitá uložená hra.
for (const zlo of [5, null, 'x', [1], [{ k: 'raft' }], [{ k: 'nic', id: 1 }], [{ id: 1, k: 'raft', p: 1, jm: ['a', 0, 1], kdo: [1, 1, 'x', null], od: 0, hot: 0, v: NaN, h: [] }], [{ id: 1, k: 'utek', p: 1, jm: ['a', 0, 1], kdo: [1, 2, 99999], od: 0, hot: 0, v: 0, h: [[99, 0], 5] }]]) { const s = JSON.parse(JSON.stringify(svet(5))); s.pla = zlo; s.plaH = zlo; s.karty = [{ typ: 'plan', z: 1, q: 1, den: 0 }]; try { S.dopln(S.oprav(s)); for (let i = 0; i < 500; i++) S.krok(s); const e = nesmysl(s); ok(!e, 'rozbitá hra: ' + e); } catch (e) { ok(false, `rozbitá hra ${JSON.stringify(zlo)}: ${e.stack.slice(0, 300)}`); } }
console.log(chyb ? `chyb: ${chyb}` : 'ok  plány', Object.entries(videl).map(([k, v]) => k + v.join('/')).join(' ')); process.exit(chyb ? 1 : 0);
