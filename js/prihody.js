// Unruled – příhody: věci, které se lidem prostě stanou, a na každou se dá odpovědět po svém.
// Hráč dostane kartu s volbami, ostatní si vyberou podle toho, jací jsou. Data vyrábí nastroje/zdroj/gen.py.
import * as S from './sim.js';
import * as Z from './zivot.js';
import * as O from './osudy.js';
import * as C from './ciny.js';
import * as OK from './okoli.js';
import { ATR, VECU, CITY, RYSY, POUTA } from './povahy.js';
import { PRIHODY } from './povahy2.js';
import { NADANI } from './veci.js';
const AI = Object.fromEntries(ATR.map((k, i) => [k, i])), ma = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), c100 = (x) => (x < 0 ? 0 : x > 100 ? 100 : Math.round(x));
const VOLNE = ['ve', 'um', 'sen', 'zver', 'prom', 'pou', 'bez', 'zd', 'ob'], ucinek = (t, k) => t.trim().split(' ').filter(Boolean).map((x) => {
  let m; if (VOLNE.includes(x)) return [x]; if ((m = x.match(/^([vwojdmkt])([+-]\d+)$/))) return [m[1], +m[2]]; if ((m = x.match(/^Z(\d+)$/))) return ['Z', +m[1]]; if ((m = x.match(/^i([+-]\d+)$/))) return ['i', +m[1]];
  if ((m = x.match(/^([cq]):(\w+)$/)) && CITY[m[2]]) return [m[1], m[2]]; if ((m = x.match(/^([aA]):(\w+?)([+-]\d+)$/)) && AI[m[2]] !== undefined) return [m[1], AI[m[2]], +m[3]]; if ((m = x.match(/^s:(\w+)$/)) && C.STAV_D[m[1]]) return ['s', m[1]]; if ((m = x.match(/^r:(\w+)$/)) && RYSY[m[1]]) return ['r', m[1]]; if ((m = x.match(/^([pP]):(\w+)$/)) && POUTA[m[2]]) return [m[1], m[2]]; if ((m = x.match(/^ve:(\w+)$/)) && VECU.includes(m[1])) return ['ve', m[1]]; if ((m = x.match(/^dal:(\w+)$/)) && PRIHODY[m[1]]) return ['dal', m[1]]; throw new Error(`příhoda ${k}: ${x}`);
});
let R = null; // rozebere se až při prvním použití, protože moduly na sebe navzájem čekají
export function data() {
  if (R) return R; R = {}; for (const k in PRIHODY) { const [h, ...V] = PRIHODY[k], [kdo, s, kdyz, ik, ton] = h.split(' '); R[k] = { k, deti: kdo === 'k', s: s === '-' ? '' : s, kdyz: kdyz === '-' ? '' : kdyz, ik, ton, v: V.map((t) => { const [a, ok, ne] = t.split('|'), w = a.trim().split(' '), sa = +w.pop(); return { sa, vahy: w.filter(Boolean).map((q) => { const z = q[0] === '-' ? -1 : 1, i = AI[z < 0 ? q.slice(1) : q]; if (i === undefined) throw new Error(`příhoda ${k}: ${q}`); return [i, z]; }), ok: ucinek(ok, k), ne: ne === undefined ? null : ucinek(ne, k) }; }) }; } return R;
}
const KDYZ = { cesta: (s, p) => !!p.pryc, dest: (s) => !!s.dest, sucho: (s) => !s.dest && S.obdobi(s) === 1, zima: (s) => S.obdobi(s) === 3, reka: (s, p) => { const r = S.kReceS(s, p); return !!r && r.d < 14; } };
// Koho se to týká. Děti potkávají děti, dospělí dospělé, jen příhody s vlastním dítětem spojují obojí.
function druhy(s, p, typ) {
  const L = s.lide.filter((q) => q !== p && ['osadnik', 'dite'].includes(q.role) && q.at && !q.pryc && S.vz2(p, q) < 30); if (typ === 'dite') return S.kus(s, L.filter((q) => q.role === 'dite' && q.rodic?.includes(p.id)));
  const V = L.filter((q) => q.role === p.role); if (typ === 'par') return p.par ? V.find((q) => q.id === p.par) || null : null; if (typ === 'p') return S.kus(s, V.filter((q) => S.vztah(p, q) > .3)); if (typ === 'n') return S.kus(s, V.filter((q) => S.vztah(p, q) < -.15 || S.vztah(q, p) < -.2)); return S.kus(s, V);
}
const splni = (s, p, d) => (!d.kdyz || d.kdyz === '*' || (d.kdyz.startsWith('m_') ? !!C.MISTA[d.kdyz.slice(2)](s, p) : KDYZ[d.kdyz](s, p))) && !(d.k === 'prepadeni' && !s.nast.krev);
export function najdi(s, p, k) { const d = ma(data(), k) && R[k]; if (!d || !!p?.pryc !== (d.kdyz === 'cesta') || !p?.at || !['osadnik', 'dite'].includes(p.role) || p.role === 'dite' && !d.deti || !splni(s, p, d)) return null; if (!d.s) return { k }; const q = druhy(s, p, d.s); return q ? { k, q: q.id } : null; }
export function vyber(s, p) { const K = Object.keys(data()).filter((k) => R[k].kdyz !== '*' && (R[k].kdyz === 'cesta') === !!p.pryc), byly = (p.prl || []).map((e) => e.k); for (let i = 0; i < 9; i++) { const k = S.kus(s, K); if (byly.includes(k)) continue; const n = najdi(s, p, k); if (n) return n; } return null; }
export const sance = (p, o) => { if (o.sa >= 100) return 1; let v = 0; for (const [i, z] of o.vahy) v += z * (C.at(p, ATR[i]) - 50); return Math.max(.05, Math.min(.95, o.sa / 100 + (o.vahy.length ? v / o.vahy.length / 170 : 0) + (C.at(p, 'stesti') - 50) / 450)); };
function proved(s, p, q, E, r) {
  const D = p.role === 'dite'; for (const [t, a, b] of E) switch (t) {
    case 'v': S.zmen(q, p, a / 100); break; case 'w': S.zmen(p, q, a / 100); break; case 'o': for (const x of S.osad(s).filter((x) => x !== p && x !== q && S.vz2(x, p) < 14).slice(0, 10)) S.zmen(x, p, a / 100); break;
    case 'j': p.jidlo = Math.max(0, p.jidlo + a); break; case 'd': p.drevo = Math.max(0, p.drevo + a); break; case 'm': if (!D) p.moc = Math.max(0, Math.min(1, (p.moc || 0) + a / 100)); break; case 'i': S.vic(p, a / 100); break; case 'c': C.pocit(p, a, .6); break; case 'q': C.pocit(q, a, .6); break; case 'a': p.at[a] = c100(p.at[a] + b); break; case 'A': if (q) q.at[a] = c100(q.at[a] + b); break;
    case 's': if (C.stav(s, p, a)) r.st = a; break; case 'r': if (S.rnd(s) < .35) r.ry = C.promen(s, p, a); break; case 'p': C.pouto(p, a, q); break; case 'P': C.pouto(q, a, p); break; case 've': { const k = a || S.kus(s, VECU); if (C.dejVs(s, p, k)) r.ve = k; break; } case 'dal': p.prD = { k: a, d: S.den(s) + 2 + Math.floor(S.rnd(s) * 4) }; break;
    case 'Z': if (S.rnd(s) * 100 < a) { if (D) C.stav(s, p, 'kulha'); else Z.onemocni(s, p, .24, 'rana'); r.rana = 1; } break; case 'um': O.umi(p, S.kus(s, NADANI), 1.5); break; case 'sen': C.novySen(s, p); break; case 'prom': C.promen(s, p); break; case 'pou': { const x = S.kus(s, s.lide.filter((x) => x !== p && x.role === p.role && x.at && !x.pryc && S.vz2(x, p) < 40)); if (x) { S.zmen(p, x, .3); S.zmen(x, p, .3); C.pouto(p, 'kumpan', x); C.pouto(x, 'kumpan', p); r.kdo = [x.jm, x.look.z, x.id]; } break; }
    case 'k': case 'zd': case 'ob': case 't': { const v = OK.vyprava(s, p); if (!v) break; if (t === 'zd') v.do++; else if (t === 't') for (const i of v.kdo) { const x = S.cl(s, i); if (x && x !== p) { S.zmen(x, p, a / 100); S.zmen(p, x, a / 100); } } else if (t === 'k') { const o = OK.osada(s, v.o); if (o) OK.vztahO(o, a / 100); } else { const o = s.okoli.o.find((q) => !q.zn); if (o) { o.zn = 1; r.nov = o.jm; } } break; }
    case 'bez': for (const [x, y] of [[p, q], [q, p]]) if (x?.pou && y) x.pou = x.pou.filter((e) => !(e.q === y.id && ['nepritel', 'krivda', 'sok'].includes(e.k))); break; case 'zver': { const m = D ? (p.rodic || []).map((i) => S.cl(s, i)).find((x) => x?.role === 'osadnik') : p; if (m) { const z = Z.novaZver(s, S.kus(s, ['kocka', 'pes', 'husa', 'koza']), m); if (z) r.zv = z.typ; } break; }
  }
}
// Vyřeší příhodu zvolenou odpovědí a zapíše, jak dopadla.
export function vyres(s, p, k, q, i) {
  const d = ma(data(), k) && R[k], o = d && Number.isInteger(i) && d.v[i]; if (!o || d.s && (!q || !s.idx.has(q.id)) || !p?.at) return null; if (!d.s) q = null; const ok = o.ne === null || S.rnd(s) < sance(p, o), r = { k, i, ok: ok ? 1 : 0 }; proved(s, p, q, ok ? o.ok : o.ne, r); p.prih = (p.prih || 0) + 1; p.prl ||= []; const e = { k, i, ok: r.ok, d: S.den(s) }; if (q) e.y = [q.jm, q.look.z, q.id]; p.prl.push(e); if (p.prl.length > (p.id === s.ja ? 20 : 4)) p.prl.shift();
  if (s.idx.has(p.id)) { const z = { x: p, pr: k, vo: i, vy: r.ok }; if (q) z.y = q; S.zapis(s, 'prihoda', z, p.id === s.ja ? 4 : 2); } return r;
}
const volba = (s, p, d) => { let b = 0, bv = -9; d.v.forEach((o, i) => { let v = 0; for (const [j, z] of o.vahy) v += z * (C.at(p, ATR[j]) - 50) / 50 / o.vahy.length; v += S.rnd(s) * .6 + sance(p, o) * .15; if (v > bv) { bv = v; b = i; } }); return b; };
export function potkej(s, p, k = null) {
  const n = k ? najdi(s, p, k) : vyber(s, p); if (!n) return false; if (p.id === s.ja && !s.autoHlas) { if (s.karty.some((c) => c.typ === 'prihoda')) return false; s.karty.push({ typ: 'prihoda', k: n.k, q: n.q || 0, den: S.den(s) }); p.prT = S.den(s); return true; } return !!vyres(s, p, n.k, n.q ? S.cl(s, n.q) : null, volba(s, p, data()[n.k]));
}
const CASTO = [0, .008, .022, .1], CASTO_J = [0, .1, .22, .7];
export function novyDen(s, D) {
  for (const p of s.lide.slice()) { if (!p.at || !['osadnik', 'dite'].includes(p.role) || !s.idx.has(p.id) || p.pryc) continue; const ja = p.id === s.ja; if (p.prD && D >= p.prD.d) { const k = p.prD.k; if (!ja || !s.karty.some((c) => c.typ === 'prihoda')) { delete p.prD; if (s.nast.prihody && potkej(s, p, k)) continue; } } if (ja && D - (p.prT ?? -9) < (s.nast.prihody > 2 ? 1 : 3)) continue; if (S.rnd(s) < (ja ? CASTO_J : CASTO)[s.nast.prihody]) potkej(s, p); }
}
// Odpověď hráče na kartu.
export function karta(s, k, i) { const p = S.ja(s), d = ma(data(), k.k) && R[k.k]; if (!p || !d) return { pryc: 1 }; const q = k.q ? S.cl(s, k.q) : null; if (d.s && (!q || !['osadnik', 'dite'].includes(q.role))) return { pryc: 1 }; const r = vyres(s, p, k.k, q, i); return r ? { ok: true, pr: r, y: q ? [q.jm, q.look.z, q.id] : null } : { pryc: 1 }; }
export function oprav(s) {
  data(); const obj = (o) => o && typeof o === 'object' && !Array.isArray(o); s.karty = s.karty.filter((c) => c.typ !== 'prihoda' || ma(R, c.k) && (!R[c.k].s || Number.isFinite(c.q)));
  for (const p of s.lide) { if (p.prD !== undefined && !(obj(p.prD) && ma(R, p.prD.k) && Number.isFinite(p.prD.d))) delete p.prD; if (p.prT !== undefined && !Number.isFinite(p.prT)) delete p.prT; if (p.prl !== undefined) p.prl = Array.isArray(p.prl) ? p.prl.filter((e) => obj(e) && ma(R, e.k) && R[e.k].v[e.i] && Number.isFinite(e.d) && (!R[e.k].s || Array.isArray(e.y) && typeof e.y[0] === 'string')).slice(-20) : []; }
}
