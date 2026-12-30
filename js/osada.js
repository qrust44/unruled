// Osada: vyšlapané cesty od dveří k ohni a směna u stánku. Co se staví, rozhodují lidé sami (viz prani.js). Bez grafiky.
import { ja, den, dej, dvere } from './sim.js';
import { slap } from './zivot.js';
/** Co stánek nabízí. Mění se každý den, každou směnu jde udělat jednou. */
export const NABIDKA = [[{ drevo: 6 }, { zelezo: 1 }], [{ kamen: 6 }, { vlna: 2 }], [{ ryba: 3 }, { jidlo: 5 }], [{ jidlo: 5 }, { vlna: 2 }], [{ kuze: 2 }, { zelezo: 2 }], [{ byliny: 4 }, { med: 1 }], [{ houby: 4 }, { pokrm: 2 }], [{ vlna: 3 }, { sipy: 8 }], [{ hlina: 5 }, { drevo: 6 }], [{ zelezo: 3 }, { krystal: 1 }], [{ med: 1 }, { pokrm: 2 }], [{ krystal: 1 }, { zelezo: 4 }]];
export function nabidka(s) { const d = den(s), n = NABIDKA.length, k = s.lide.length > 9 ? 4 : 3, o = (d * 5 + s.seed) % n; return Array.from({ length: k }, (_, i) => (o + i * 5) % n).filter((v, i, A) => A.indexOf(v) === i); }
export function smenS(s, i) { const j = ja(s), q = NABIDKA[i], O = s.osd; if (!j || !q || !nabidka(s).includes(i)) return false; if (O.sd !== den(s)) { O.sd = den(s); O.sm = []; } if (O.sm.includes(i) || !Object.entries(q[0]).every(([k, n]) => j.ma[k] >= n)) return false; O.sm.push(i); for (const k in q[0]) dej(j, k, -q[0][k]); for (const k in q[1]) dej(j, k, q[1][k]); s.poc.smen = (s.poc.smen || 0) + 1; return true; }
export const uzSmena = (s, i) => s.osd?.sd === den(s) && s.osd.sm.includes(i);
/** Cesta od dveří k ohni, zlomená kolem toho, co stojí v cestě. */
export function trasa(s, d) { const [x0, z0] = dvere(d), O = s.ohen, l = Math.hypot(O.x - x0, O.z - z0), A = []; if (l > 34 || l < 5) return A; const ux = (O.x - x0) / l, uz = (O.z - z0) / l; for (let q = .6; q < l - 2.4; q += .9) { const k = Math.sin(q / l * Math.PI) * 1.1 * (d.id % 2 ? 1 : -1); A.push([x0 + ux * q - uz * k, z0 + uz * q + ux * k]); } return A; }
/** Kde se chodí, tam se tráva vyšlape. Lavice u ohně lidem dělají dobře. */
export function osadaDen(s) { if (!ja(s)) return; for (const d of s.domy) if (d.hot >= 1 && s.lide.some((p) => p.dum === d.id)) for (const [x, z] of trasa(s, d)) { slap(s, x, z, 9); slap(s, x + .7, z + .4, 5); } if (s.stavby.filter((b) => b.k === 'lavice' && Math.hypot(b.x - s.ohen.x, b.z - s.ohen.z) < 14).length > 2) for (const p of s.lide) if (!p.pryc) p.nalada = Math.min(100, p.nalada + 1.5); }
export function opravOsadu(s) { const O = s.osd, c = Number.isFinite; if (!O || typeof O !== 'object' || Array.isArray(O)) { s.osd = { sd: 0, sm: [] }; return; } delete O.st; if (!c(O.sd)) O.sd = 0; O.sm = Array.isArray(O.sm) ? O.sm.filter((i) => Number.isInteger(i) && NABIDKA[i]) : []; }
