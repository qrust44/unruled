// Řeč těla: co je na člověku vidět z dálky, než promluví. Bez grafiky.
import { ja, vz, vzpom, dosp, dal } from './sim.js';
const o1 = (v) => Math.max(0, Math.min(1, v));
export const NIC = { sm: 0, vz: 0, la: 0, st: 0, ra: 0 };
const pribuzni = (a, b) => a.rodice.includes(b.id) || b.rodice.includes(a.id) || a.rodice.some((q) => b.rodice.includes(q));
/** Koho má p rád tak, že je to na něm vidět: jen dospělí a nepříbuzní. */
export function milovany(s, p) { if (!dosp(p)) return null; let n = null, d0 = 7; for (const q of s.lide) if (q !== p && !q.uvnitr && !q.pryc && dosp(q) && !pribuzni(p, q) && (p.par === q.id || !p.par && vz(p, q.id).n > 58)) { const d = dal(p, q); if (d < d0) { d0 = d; n = q; } } return n; }
/** { sm smutek, vz vztek, la láska, st strach, ra radost }, vždycky vyhraje to nejsilnější. */
export function rec(s, p) {
  const j = ja(s), sc = s.sceny.find((q) => q.a === p.id || q.b === p.id), u = p.utok?.k, r = { ...NIC }; if (p.poza === 'lez' || p.spi) return r;
  r.sm = o1((38 - p.nalada) / 26 + (p.zdravi < 35 ? .35 : 0) + (p.hlad > 88 ? .3 : 0)); r.ra = o1((p.nalada - 84) / 14) * .9;
  const kr = ['uderil', 'krad', 'protiMne', 'slib'].map((k) => vzpom(p, k)).filter((m) => m && s.t - m.t < 260).sort((a, b) => b.t - a.t)[0]; if (kr) r.vz = o1((.75 - p.o.klid * .35) * (1 - (s.t - kr.t) / 300) + .1); if (sc?.k === 'hadka' || sc?.k === 'rvacka') r.vz = Math.max(r.vz, .95); if (u === 'bije') r.vz = 1;
  if (u === 'utika' || p.bojT > s.t) r.st = 1; else if (p !== j && j && !s.jinde && !j.uvnitr && dal(p, j) < 8 && vz(p, j.id).n < -35 && (vzpom(p, 'hrozil', j.id) || vzpom(p, 'uderil', j.id))) r.st = o1(.6 - p.o.odvaha * .4); if (s.zver.some((q) => !q.mrtvy && q.lovi && dal(q, p) < 11) && p !== j) r.st = Math.max(r.st, .8);
  if (sc?.k === 'dvoreni') r.la = 1; else { const m = milovany(s, p); if (m) r.la = p.par === m.id ? .75 : .85; }
  let k = 'sm'; for (const q in r) if (r[q] > r[k]) k = q; if (k === 'la' && r.sm > .5) k = 'sm'; if (r.st > .5) k = 'st'; const v = r[k]; return v < .15 ? { ...NIC } : { ...NIC, [k]: v }; }
/** Jak rychle jde: smutný se vleče, rozčilený rázuje. */
export const krokR = (p) => p.nalada < 32 ? .76 : p.utok ? 1 : p.nalada > 88 ? 1.1 : 1;
/** Slovo pro to, co je na člověku vidět, nebo ''. */
export const jakVypada = (s, p) => { const r = rec(s, p); for (const k in r) if (r[k] > .4) return 'rt_' + k; return ''; };
