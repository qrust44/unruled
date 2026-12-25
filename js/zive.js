// Unruled – co kdo právě dělá, kdo je uvnitř, pocity nad hlavou, kliknutí, polární záře, povodeň a mlha. Jen kreslí, svět nemění.
import { T, MW, MH, SKALA, MOST, ix, uvnitr } from './krajina.js';
import { PAL, mix, hs, vn, R, mk } from './svet.js';
import { ikona, CINNOST } from './ikony.js';
import { CIN_D, REAK } from './ciny.js';
import { SKUPINY } from './povahy.js';
const I = '#0f1412';
// Čára po bodech; vrací konec.
const cara = (g, c, x, y, u, d, w = 1) => { const a = Math.cos(u), b = Math.sin(u); for (let r = 0; r <= d; r++) R(g, c, Math.round(x + a * r), Math.round(y + b * r), w, w); return [Math.round(x + a * d), Math.round(y + b * d)]; };
const obdelnik = (g, x, y, w, h, c = '#121815') => { R(g, I, x - 1, y, w + 2, h); R(g, I, x, y - 1, w, h + 2); R(g, c, x, y, w, h); };

/* ---------- co kdo dělá venku ---------- */
// Vrací true, když je to vidět samo. Jinak se nad hlavou ukáže ikona. X, Y = chodidla.
export function cinnost(g, p, X, Y, cas) {
  const c = p.co; if (!c || p.kam) return false; if (c.typ === 'cin') return c.z ? rekvizita(g, p, X, Y, cas) : false; const d = p.dir || 1, f = (cas * 1.5 + p.id * .37) % 1, rana = f < .7 ? f / .7 : 1 - (f - .7) / .3, hx = X + d * 5, hy = Y - 9, u = (a, b) => { const e = a + (b - a) * rana; return d > 0 ? e : Math.PI - e; };
  const mach = (hlava, delka = 10) => { const [a, b] = cara(g, '#8a6b4a', hx - d * 2, hy, u(.7, -1.7), delka); hlava(a, b); return f > .7 && f < .86; }, jiskry = (k, n, x, y) => { for (let q = 0; q < n; q++) { const a = hs(q, p.id, cas * 1.5 | 0), z = (f - .7) * 9; R(g, k[q % k.length], x + d * (a * 9 - 2) * z * .6, y - (hs(q, 5, p.id) * 9) * z * .7 + z * z * 2, 1 + q % 2, 1); } };
  switch (c.typ) {
    case 'drevo': if (mach((a, b) => { R(g, '#a5ada8', a - (d > 0 ? 1 : 3), b - 2, 4, 5); R(g, '#e2e6e0', a + (d > 0 ? 2 : -3), b - 2, 1, 5); })) jiskry(['#d9a873', '#c29562'], 8, X + d * 11, Y - 7); return true;
    case 'pole': case 'dPole': if (mach((a, b) => R(g, '#8a928d', a - 2, b - 1, 5, 3), 11)) jiskry(['#6b4f38', '#8d7252'], 6, X + d * 10, Y - 2); return true;
    case 'sklizen': { const v = Math.sin(cas * 5 + p.id) * 4; for (let q = 0; q < 6; q++) R(g, '#dfe3dc', Math.round(X + d * (8 + Math.sin(q * .55) * 4) + v), Y - 9 + q, 1, 1); if (f < .5) for (let q = 0; q < 4; q++) R(g, '#e8c36a', X + d * (6 + q * 2) + v, Y - 3 - (f * 12 + q * 2) % 7, 1, 2); return true; }
    case 'stavi': case 'remeslo': case 'zabira': case 'nastroj': if (mach((a, b) => { R(g, '#5f6866', a - 2, b - 2, 5, 4); R(g, '#a5ada8', a - 2, b - 2, 5, 1); }, 8)) jiskry(['#d9d3bd', '#c9bfa4'], 7, X + d * 10, Y - 8); return true;
    case 'tezi': if (mach((a, b) => { for (let q = -4; q <= 4; q++) R(g, '#a5ada8', a + q, b + Math.abs(q) / 2, 1, 2); }, 10)) jiskry(['#ffe08a', '#ffffff', '#858a80'], 9, X + d * 11, Y - 7); return true;
    case 'kope': case 'zasadi': { const v = Math.abs(Math.sin(cas * 3 + p.id)) * 5; R(g, '#6b4f38', X + d * 9 - 4, Y - 1, 9, 2); R(g, '#36281f', X + d * 9 - 2, Y - 2, 5, 2); R(g, '#8a6b4a', X + d * 8, Y - 15 + v, 1, 10); R(g, '#a5ada8', X + d * 8 - 1, Y - 6 + v, 3, 4); if (c.typ === 'zasadi') { R(g, '#6fae4e', X + d * 13, Y - 7, 1, 6); R(g, '#8bc060', X + d * 13 - 2, Y - 8, 5, 2); } return true; }
    case 'ryby': { const [a, b] = cara(g, '#a07a50', hx, hy, d > 0 ? -.8 : Math.PI + .8, 15), v = Math.sin(cas * 2 + p.id) * 1.5, py = Y - 1 + v; for (let q = b; q < py; q += 1) R(g, 'rgba(240,234,214,.6)', a + d * (q - b) * .12, q, 1, 1); const e = a + d * (py - b) * .12; R(g, '#d9483a', e - 1, py, 2, 2); R(g, '#f0ead6', e - 1, py - 1, 2, 1); R(g, '#a9e0d5', e - 3 - v, py + 3, 7 + v * 2, 1); return true; }
    case 'voda': { const v = Math.abs(Math.sin(cas * 2.4 + p.id)) * 6; R(g, '#d9d3bd', X + d * 8, Y - 13, 1, 8 - v + 2); R(g, '#6b4f38', X + d * 8 - 2, Y - 4 - v, 5, 4); R(g, '#7fc4d8', X + d * 8 - 1, Y - 4 - v, 3, 1); if (v < 2) R(g, '#a9e0d5', X + d * 8 - 4, Y, 9, 1); return true; }
    case 'vyleje': case 'odlozi': { R(g, '#6b4f38', X + d * 7 - 2, Y - 12, 5, 4); for (let q = 0; q < 9; q++) { const z = (cas * 2.2 + hs(q, p.id)) % 1; R(g, q % 3 ? '#7fc4d8' : '#d9f0f4', X + d * (9 + z * 6 + hs(q, 2) * 3), Y - 10 + z * z * 11, 1, 2); } return true; }
    case 'tvori': case 'dMaluje': { const e = X + d * 12, k = c.d || 'obraz'; if (k === 'obraz') { R(g, '#5f432c', e - 5, Y - 5, 1, 6); R(g, '#5f432c', e + 5, Y - 5, 1, 6); R(g, '#5f432c', e, Y - 18, 1, 18); obdelnik(g, e - 5, Y - 17, 11, 10, '#e2dcc6'); const n = 6 + (cas * 2 | 0) % 22; for (let q = 0; q < n; q++) R(g, ['#5fa8d8', '#6fae4e', '#d9483a', '#f3c34a'][q % 4], e - 4 + hs(q, p.id) * 8, Y - 16 + hs(q, p.id, 3) * 7, 2, 1); const w = Math.sin(cas * 6 + p.id) * 2; cara(g, '#a07a50', hx - d, hy + w, d > 0 ? -.4 : Math.PI + .4, 4); } else if (k === 'socha') { const v = 14; for (let q = 0; q < v; q++) R(g, hs(q, p.id) > .5 ? '#a9ada2' : '#8b9087', e - 4 + (q < 5 ? 2 : 0), Y - v + q, q < 5 ? 4 : 8, 1); if (f < .3) jiskry(['#d9d3bd'], 1, e, Y - 8); R(g, '#5f6866', X + d * 7, Y - 11 + (f > .7 ? 2 : 0), 2, 2); if (f > .7) for (let q = 0; q < 6; q++) R(g, '#e2dcc6', e + (hs(q, cas * 3 | 0) - .5) * 14, Y - 3 - hs(q, cas * 3 | 0, 2) * 9, 1, 1); } else if (k === 'pisen') { R(g, '#a8683c', X + d * 2 - 3, Y - 10, 7, 4); cara(g, '#5f432c', X + d * 4, Y - 9, d > 0 ? -.6 : Math.PI + .6, 7); for (let q = 0; q < 3; q++) { const z = (cas * .5 + q / 3) % 1; g.globalAlpha = 1 - z; g.drawImage(ikona('nota', 1), Math.round(X + Math.sin(z * 6 + q * 2) * 7 - 4), Math.round(Y - 24 - z * 18)); g.globalAlpha = 1; } } else { obdelnik(g, X + d * 7 - 4, Y - 10, 9, 6, '#f0ead6'); for (let q = 0; q < 3; q++) R(g, '#5f6866', X + d * 7 - 3, Y - 9 + q * 2, 2 + ((cas * 3 + q * 2 | 0) % 6), 1); cara(g, '#f0ead6', X + d * 7 + Math.sin(cas * 7) * 3, Y - 10, -1.2, 5); } return true; }
    case 'prosi': { for (let q = 0; q < 7; q++) { const a = -Math.PI / 2 + (q - 3) * .34, z = 4 + Math.sin(cas * 3 + q) * 2; g.globalAlpha = .75; cara(g, q % 2 ? '#f3d48a' : '#fff0bd', X + Math.cos(a) * 15, Y - 15 + Math.sin(a) * 15, a, z); } g.globalAlpha = 1; for (const e of [-6, 5]) R(g, mix(PAL.svetlo, '#d79a6c', .7), X + e, Y - 19 - (cas * 2 | 0) % 2, 2, 6); return true; }
    case 'leci': { for (let q = 0; q < 3; q++) { const z = (cas * .6 + q / 3) % 1; g.globalAlpha = 1 - z; const a = X + d * 9 + Math.sin(q * 2 + z * 4) * 5, b = Y - 8 - z * 16; R(g, '#8fdc8a', a - 2, b, 5, 1); R(g, '#8fdc8a', a, b - 2, 1, 5); } g.globalAlpha = 1; return true; }
    case 'foti': { R(g, I, X + d * 4 - 2, Y - 15, 5, 5); R(g, '#7fe6d0', X + d * 4 - 1, Y - 14, 3, 3); if ((cas * .8 + p.id * .3) % 1 < .12) { g.globalAlpha = .85; R(g, '#ffffff', X + d * 8 - 5, Y - 14, 11, 3); R(g, '#ffffff', X + d * 8 - 1, Y - 18, 3, 11); g.globalAlpha = .3; R(g, '#ffffff', X + d * 8 - 9, Y - 20, 19, 15); g.globalAlpha = 1; } return true; }
    case 'zapali': for (let q = 0; q < 12; q++) { const z = hs(q, cas * 9 | 0) * 8; R(g, z > 5 ? '#ffe08a' : z > 2 ? '#f3a83a' : '#d9483a', X + d * 8 - 2 + q % 4, Y - 11 - z, 1, 2); } R(g, '#5f432c', X + d * 8, Y - 11, 1, 6); return true;
    case 'hra': case 'dHra': { const z = (cas * 1.1 + p.id * .3) % 1, v = Math.sin(z * Math.PI) * 13, a = X + d * (6 + z * 9); g.fillStyle = 'rgba(14,22,24,.3)'; g.fillRect(a - 2, Y, 5, 1); R(g, I, a - 2, Y - 5 - v, 5, 5); R(g, '#d9483a', a - 1, Y - 4 - v, 2, 3); R(g, '#f0ead6', a + 1, Y - 4 - v, 1, 3); return true; }
    case 'sber': case 'dSber': case 'dSebere': { const v = (cas * 1.3 + p.id * .3) % 1; R(g, '#3f6f35', X + d * 9 - 4, Y - 6, 9, 6); R(g, '#6fae4e', X + d * 9 - 3, Y - 8, 6, 4); for (let q = 0; q < 4; q++) R(g, '#d9483a', X + d * 9 - 3 + q * 2, Y - 6 + q % 2 * 2, 1, 1); R(g, '#d9483a', X + d * (8 - v * 6), Y - 6 - Math.sin(v * 3) * 5, 2, 2); return true; }
    case 'dDrevo': R(g, '#6b4f38', X - 6, Y - 9, 13, 2); R(g, '#d9a873', X - 6, Y - 9, 1, 2); return true;
    case 'lovi': { cara(g, '#a07a50', hx, Y - 16, Math.PI / 2, 12); R(g, '#8a6b4a', hx + d, Y - 15, 1, 10); cara(g, '#e2dcc6', hx - d * 5, Y - 10, d > 0 ? 0 : Math.PI, 9); return false; }
  } return false;
}
// Barva skupiny, do které čin patří. Stejná je na tlačítku, ve zprávě i nad hlavou.
export const TONY = { mluv: '#6db4e2', dar: '#93c572', laska: '#ee87a4', zabava: '#f0c452', zle: '#f2705a', prace: '#d99a58', svet: '#74d0c6', navrh: '#b39bf0', klid: '#a3ad9f', lest: '#c78bd8', tvor: '#c8c04a', kraj: '#5fbf86', chut: '#f09c86', obrad: '#8ea2ff' };
// Reakce toho, komu se něco stalo: chvíli svítí nad hlavou.
export const reakceB = (p, t) => (p.rea && t - p.rea.t < 16 && REAK[p.rea.k] ? [REAK[p.rea.k].ik, TONY[REAK[p.rea.k].ton]] : null);
// Dočasný stav je na člověku vidět. X, Y = chodidla, v = výška postavy.
export function stavy(g, p, X, Y, v, cas) {
  const s = p.st; if (!s || p.spi) return; const u = cas + p.id * .37;
  if (s.opily) for (let q = 0; q < 3; q++) { const z = (u * .5 + q / 3) % 1; R(g, '#f0c452', X + 5 + Math.sin(u * 3 + q * 2) * 3, Y - v + 2 - z * 9, 2, 2); }
  if (s.kocovina || s.naladaZla) { R(g, '#5f6866', X - 5, Y - v - 6, 11, 3); R(g, '#7f8a88', X - 3, Y - v - 8, 7, 3); if (u % 1 < .5) { R(g, '#5fa8d8', X - 3, Y - v - 2, 1, 2); R(g, '#5fa8d8', X + 3, Y - v - 3, 1, 2); } }
  if (s.nalada || s.vraz) for (let q = 0; q < 2; q++) { const z = (u * .7 + q / 2) % 1; g.globalAlpha = 1 - z; R(g, s.vraz ? '#f2705a' : '#f0c452', X - 7 + q * 13, Y - 6 - z * 13, 2, 3); g.globalAlpha = 1; }
  if (s.prokleti) for (let q = 0; q < 4; q++) { const a = u * 1.6 + q * 1.57; R(g, '#8e5bb0', X + Math.cos(a) * 9, Y - v / 2 + Math.sin(a) * 5, 2, 2); }
  if (s.pozehnani || s.slavny) { R(g, '#f3c34a', X - 4, Y - v - 4, 9, 1); R(g, '#f3c34a', X - 5, Y - v - 3, 1, 1); R(g, '#f3c34a', X + 5, Y - v - 3, 1, 1); R(g, '#fff0bd', X - 4, Y - v - 2, 9, 1); }
  if (s.inspirace && u % 2 < 1.5) { R(g, '#f3c34a', X + 6, Y - v - 4, 3, 3); R(g, '#a5ada8', X + 6, Y - v - 1, 3, 1); }
  if (s.popleteny || s.snovy) for (let q = 0; q < 3; q++) { const a = u * 2.4 + q * 2.1; R(g, s.snovy ? '#8ea2ff' : '#f0ead6', X + Math.cos(a) * 8, Y - v - 1 + Math.sin(a) * 2.5, 2, 2); }
  if (s.zablaceny) for (let q = 0; q < 6; q++) R(g, '#5f432c', X - 4 + hs(q, p.id) * 8, Y - 1 - hs(q, 7, p.id) * 9, 2, 1);
  if (s.spalene) R(g, '#d9483a', X - 2, Y - v + 5, 5, 1);
  if (s.skytavka && u % 1.6 < .35) { R(g, '#f0ead6', X + 7, Y - v + 1, 1, 3); R(g, '#f0ead6', X + 9, Y - v - 1, 1, 4); }
  if (s.bezHlasu) { R(g, '#c8453c', X - 4, Y - v + 8, 8, 2); R(g, '#c8453c', X + 2, Y - v + 10, 2, 4); }
  if (s.prejedeny) R(g, '#c8875a', X - 4, Y - 11, 9, 4);
  if (s.strnuly && u % 1.2 < .2) { R(g, '#f0c452', X + 6, Y - v + 9, 3, 1); R(g, '#f0c452', X + 6, Y - v + 12, 2, 1); }
  if (s.nevyspaly) { R(g, '#4c5876', X - 2, Y - v + 5, 2, 1); R(g, '#4c5876', X + 1, Y - v + 5, 2, 1); }
  if (s.kulha) R(g, '#f0ead6', X + 1, Y - 4, 3, 2);
}
export const barvaCin = (p) => (p.co?.typ === 'cin' && CIN_D[p.co.k] ? TONY[SKUPINY[CIN_D[p.co.k].g][1]] : null);
// Jak při činu stojí tělo: posun, otočení po čtvrtkruzích, o kolik je níž a kam se dívá.
export function poza(p, cas) {
  const c = p.co; if (!c || c.typ !== 'cin' || !c.z || p.kam || !CIN_D[c.k]) return null; const u = cas + p.id * .37, d = p.dir || 1, o = { dx: 0, dy: 0, rot: 0, dolu: 0, dir: d, krok: 0 }, kr = 1 + (u * 8 | 0) % 2;
  switch (CIN_D[c.k].poza) {
    case 'skace': o.dy = -Math.abs(Math.sin(u * 7)) * 7; break; case 'tanci': o.dx = Math.sin(u * 4) * 5; o.dy = -Math.abs(Math.sin(u * 8)) * 3; o.dir = Math.sin(u * 2) > 0 ? 1 : -1; o.krok = kr; break;
    case 'bezi': o.dx = Math.sin(u * 2.6) * 16; o.dir = Math.cos(u * 2.6) > 0 ? 1 : -1; o.krok = kr; break; case 'jde': case 'hlida': o.dx = Math.sin(u * .9) * 12; o.dir = Math.cos(u * .9) > 0 ? 1 : -1; o.krok = 1 + (u * 5 | 0) % 2; break;
    case 'pozadu': o.dx = Math.sin(u * .9) * 13; o.dir = Math.cos(u * .9) > 0 ? -1 : 1; o.krok = 1 + (u * 5 | 0) % 2; break; case 'plizi': o.dx = Math.sin(u * .8) * 7; o.dolu = 4; o.dir = Math.cos(u * .8) > 0 ? 1 : -1; o.krok = 1 + (u * 3 | 0) % 2; break;
    case 'lezi': o.rot = d; o.dy = -2; break; case 'plave': o.rot = d; o.dy = -2 + Math.sin(u * 3); o.dx = Math.sin(u) * 6; break; case 'hlavou': o.rot = 2; o.dx = Math.sin(u * 5) > .8 ? 1 : 0; break; case 'salto': { const z = u * .9 % 1; o.rot = z < .7 ? (z / .7 * 4 | 0) % 4 : 0; o.dy = z < .7 ? -Math.sin(z / .7 * 3.14) * 14 : 0; break; }
    case 'poklona': o.dolu = u * .7 % 1 < .5 ? 5 : 0; break; case 'cvici': o.dolu = Math.sin(u * 4) > 0 ? 6 : 0; break; case 'sedi': case 'cte': o.dolu = 6; break; case 'klekne': o.dolu = 5; break; case 'toci': o.dir = Math.sin(u * 6) > 0 ? 1 : -1; break;
    case 'blizko': o.dx = d * (3 + Math.abs(Math.sin(u * 2)) * 2); break; case 'strasi': o.dx = Math.sin(u * 22); o.dy = -Math.abs(Math.sin(u * 3)) * 4; break; case 'mava': o.dy = -Math.abs(Math.sin(u * 4)) * 1.5; break; case 'zameta': case 'micha': o.dx = Math.sin(u * 3) * 2; break;
  } return o;
}
const JAKO = { uder: 'stavi', kope: 'kope' };
function rekvizita(g, p, X, Y, cas) {
  const c = CIN_D[p.co.k]; if (!c) return false; const d = p.dir || 1, u = cas + p.id * .37, b = TONY[SKUPINY[c.g][1]], z = c.poza, B = (x, y, r, f) => { R(g, I, x - r, y - r + 1, r * 2 + 1, r * 2 - 1); R(g, f, x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1); };
  if (JAKO[z] && p.co.k !== 'facka' && !['souboj_', 'bit_se'].includes(p.co.k)) cinnost(g, { ...p, co: { typ: JAKO[z] } }, X, Y, cas);
  else if (z === 'uder') { const e = Math.abs(Math.sin(u * 6)) * 8; R(g, '#d9a27a', X + d * (5 + e), Y - 12, 3, 3); if (e > 7) for (let q = 0; q < 5; q++) R(g, '#ffe08a', X + d * 14 + Math.cos(q * 1.26) * 5, Y - 11 + Math.sin(q * 1.26) * 5, 2, 2); }
  else if (z === 'haze') { const a = u * 1.1 % 1, x = X + d * (5 + a * 20), y = Y - 12 - Math.sin(a * 3.14) * 13; B(x | 0, y | 0, 2, { koulovat: '#eef4f6', hodit: '#8fb5c4', med: '#f0c452', orechy: '#a07a50' }[p.co.k] || '#9aa39c'); }
  else if (z === 'zongluje') for (let q = 0; q < 4; q++) { const a = u * 3 + q * 1.57; B(X + Math.cos(a) * 9 | 0, Y - 24 + Math.sin(a) * 6 | 0, 2, ['#f2705a', '#f0c452', '#6db4e2', '#93c572'][q]); }
  else if (z === 'zameta') { const a = Math.sin(u * 3) * 5; cara(g, '#a07a50', X + d * 5, Y - 14, Math.atan2(12, d * (3 + a)), 12); R(g, '#d9b968', X + d * 8 + a - 3, Y - 3, 7, 3); }
  else if (z === 'cte') { R(g, I, X + d * 5 - 4, Y - 11, 9, 6); R(g, '#e2dcc6', X + d * 5 - 3, Y - 10, 3, 4); R(g, '#cfc8ae', X + d * 5 + 1, Y - 10, 3, 4); if (u % 2 < .3) R(g, '#fff', X + d * 5, Y - 13, 1, 5); }
  else if (z === 'micha') { R(g, I, X + d * 11 - 6, Y - 8, 13, 8); R(g, '#5f6866', X + d * 11 - 5, Y - 7, 11, 6); R(g, '#d99a58', X + d * 11 - 4, Y - 8, 9, 2); cara(g, '#a07a50', X + d * 11 + Math.sin(u * 4) * 3 | 0, Y - 16, 1.57, 8); for (let q = 0; q < 3; q++) R(g, '#c5cdc4', X + d * 11 + Math.sin(u * 2 + q) * 4, Y - 12 - (u * 8 + q * 5) % 14, 2, 1); }
  else if (z === 'nese') { R(g, I, X - 7, Y - 32, 14, 9); R(g, c.ik === 'drevo' ? '#8a6b4a' : '#c2a878', X - 6, Y - 31, 12, 7); }
  else if (z === 'mava' || z === 'gesto') { const a = Math.sin(u * 5) * 3; R(g, '#d9a27a', X + d * (8 + (z === 'gesto' ? a * .6 : 0)), Y - (z === 'mava' ? 21 : 14) + a, 3, 3); if (z === 'gesto' && c.g === 'nasili') for (let q = 0; q < 3; q++) R(g, b, X + d * (13 + q * 3), Y - 19 + q * 3 + a, 2, 1); }
  else if (z === 'strasi') { g.globalAlpha = .85; R(g, '#e2dcc6', X - 6, Y - 22, 12, 17); R(g, '#e2dcc6', X - 5, Y - 24, 10, 2); g.globalAlpha = 1; R(g, I, X - 3, Y - 19, 2, 3); R(g, I, X + 2, Y - 19, 2, 3); }
  else if (z === 'tanci') for (let q = 0; q < 2; q++) { const a = (u * .7 + q / 2) % 1; g.globalAlpha = 1 - a; R(g, b, X + (q ? 9 : -11), Y - 12 - a * 18, 2, 2); R(g, b, X + (q ? 11 : -9), Y - 17 - a * 18, 1, 6); g.globalAlpha = 1; }
  else if (z === 'plave') for (let q = -2; q < 3; q++) R(g, '#c9e4ec', X + q * 6 + Math.sin(u * 3 + q) * 2, Y - 1, 4, 1); else if (z === 'blizko') for (let q = 0; q < 3; q++) { const a = (u * .6 + q / 3) % 1; g.globalAlpha = 1 - a; const x = X + d * 5 + (q - 1) * 6, y = Y - 22 - a * 14; R(g, '#ee87a4', x - 1, y, 1, 2); R(g, '#ee87a4', x, y + 1, 1, 2); R(g, '#ee87a4', x + 1, y, 1, 2); g.globalAlpha = 1; }
  else if (z === 'plizi') for (let q = 0; q < 3; q++) R(g, I, X - d * (9 + q * 4), Y - 2, 2, 1);
  return false;
}
// Tečkovaná spojnice k tomu, koho se to týká.
export function spoj(g, X, Y, A, B, f, cas) { const n = Math.max(2, Math.hypot(A - X, B - Y) / 4 | 0); for (let q = 1; q < n; q++) { if ((q + (cas * 6 | 0)) % 3 === 0) continue; const u = q / n; R(g, f, X + (A - X) * u, Y - 14 + (B - Y) * u - Math.sin(u * 3.14) * 7, 2, 2); } }
export const ikonaCin = (p) => (p.spi ? 'spi' : p.co?.typ === 'cin' && !p.kam ? CIN_D[p.co.k]?.ik || 'otaznik' : p.co && !p.kam ? (p.co.typ === 'tvori' ? { obraz: 'stetec', socha: 'dlato', pisen: 'nota' }[p.co.d] || 'kniha' : CINNOST[p.co.typ]) : 0);
export function bublina(g, k, X, Y, cas = 0, bar = null) { const c = ikona(k, 1), y = Math.round(Y - 37 + Math.sin(cas * 2.2) * 1.2); if (bar) { R(g, I, X - 9, y - 1, 19, 13); R(g, I, X - 8, y - 2, 17, 15); R(g, bar, X - 8, y - 1, 17, 13); } obdelnik(g, X - 6, y, 13, 11, '#26302b'); R(g, I, X - 1, y + 12, 3, 1); R(g, I, X, y + 13, 1, 1); g.drawImage(c, X - 5, y); }

/* ---------- kdo je uvnitř ---------- */
// L: [plátno s hlavou, ja]; ik: ikona činnosti; X = střed, Y = vršek střechy
export function uvnitrJe(g, L, k, X, Y, cas) {
  const n = Math.min(4, L.length), w = n * 11 + 12 + (L.length > 4 ? 6 : 0), x = Math.round(X - w / 2), y = Math.round(Y - 16); obdelnik(g, x, y, w, 12, '#26302b'); R(g, '#3f4c44', x, y, w, 1); R(g, I, X - 2, y + 13, 5, 1); R(g, I, X - 1, y + 14, 3, 1); R(g, I, X, y + 15, 1, 1);
  for (let i = 0; i < n; i++) { const [c, ja, e] = L[i]; if (ja) R(g, '#2f7d70', x + i * 11 - 1, y, 13, 12); const b = Math.sin(cas * 5 + e * 1.7) > .35 ? 1 : 0; g.drawImage(c, x + i * 11, y + b, 11, 12 - b); if (ja) { R(g, '#7fe6d0', x + i * 11 - 1, y + 12, 13, 1); jaSipka(g, x + i * 11 + 5, y + 25, cas); } }
  if (L.length > 4) { R(g, '#e8c36a', x + 45, y + 5, 5, 1); R(g, '#e8c36a', x + 47, y + 3, 1, 5); } g.drawImage(ikona(k), x + w - 10, y + 2);
}
// Postavička přejde za oknem.
export function zaOknem(g, x, y, i, cas) { const u = (cas * .32 + i * .41) % 1.8; if (u < 1) R(g, '#3a2a1e', x - 1 + Math.floor(u * 7), y + 2, 2, 3); }
export function spanek(g, X, Y, cas, i) { for (let q = 0; q < 2; q++) { const u = (cas * .35 + q / 2 + i * .23) % 1; g.globalAlpha = Math.sin(u * 3.14) * .9; const x = Math.round(X + u * 7 + Math.sin(u * 7) * 2), y = Math.round(Y - u * 15), w = u > .5 ? 4 : 3; R(g, '#a9d8d0', x, y, w, 1); for (let e = 1; e < w - 1; e++) R(g, '#a9d8d0', x + w - 1 - e, y + e, 1, 1); R(g, '#a9d8d0', x, y + w - 1, w, 1); } g.globalAlpha = 1; }
// Průzkum divu: světlo baterky klouže po předmětu a občas někdo vykoukne.
export function baterka(g, x, y, w, h, cas, i) { const a = x + w * (.5 + Math.sin(cas * .9 + i) * .4), b = y + h * (.55 + Math.sin(cas * 1.3 + i * 2) * .35); g.globalCompositeOperation = 'lighter'; for (const [r, s] of [[7, .1], [5, .14], [3, .2]]) { g.globalAlpha = s; for (let e = -r; e <= r; e++) { const q = Math.round(Math.sqrt(r * r - e * e)); R(g, '#ffe6a0', a - q, b + e, q * 2 + 1, 1); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }

/* ---------- pocity, klepnutí, cesta ---------- */
export function pocit(g, k, X, Y, u) { const v = u < .15 ? u / .15 : 1, y = Math.round(Y - 34 - u * 9 + (1 - v) * 8); g.globalAlpha = u > .8 ? (1 - u) * 5 : 1; g.drawImage(ikona(k, 1), Math.round(X - 5 + Math.sin(u * 9) * 1.5), y); g.globalAlpha = 1; }
export const KLIKY = { zem: '#a9e0d5', clovek: '#f3c34a', dum: '#e08a3a', stavba: '#e08a3a', studna: '#5fa8d8', strom: '#8bc060', zver: '#d9b07a', div: '#a884e0', hrob: '#a5ada8', tabor: '#d9483a', ne: '#ff6a55', zprava: '#e8c36a' };
export function klik(g, X, Y, typ, u) {
  X = Math.round(X); Y = Math.round(Y); const c = KLIKY[typ] || KLIKY.zem; g.globalAlpha = Math.min(1, (1 - u) * 1.8);
  if (typ === 'ne') { for (let q = -4; q <= 4; q++) for (const e of [-1, 1]) { R(g, I, X + q, Y + q * e + 1, 2, 2); } for (let q = -4; q <= 4; q++) for (const e of [-1, 1]) R(g, c, X + q, Y + q * e, 2, 1); g.globalAlpha = 1; return; }
  for (const z of [0, .28]) { const v = u - z; if (v < 0) continue; const r = 3 + v * (typ === 'zprava' ? 34 : 17), n = Math.max(12, r * 5 | 0); for (let q = 0; q < n; q++) { const a = q / n * 6.283, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r * .6; R(g, I, x, y + 1, 1, 1); R(g, c, x, y, 1, 1); } } if (u < .5) R(g, '#ffffff', X - 1, Y - 1, 2, 2); g.globalAlpha = 1;
}
export function cesta(g, L, ox, oy, cas) {
  let z = -(cas * 9 % 7); for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, e] = L[i], d = Math.hypot(c - a, e - b) * T; for (; z < d; z += 7) { if (z < 0) continue; const u = z / d, x = Math.round((a + (c - a) * u) * T - ox), y = Math.round((b + (e - b) * u) * T - oy); R(g, I, x - 1, y - 1, 4, 4); R(g, '#a9e0d5', x, y, 2, 2); } z -= d; }
  const [x, y] = L[L.length - 1], X = Math.round(x * T - ox), Y = Math.round(y * T - oy); R(g, 'rgba(14,22,24,.35)', X - 4, Y, 9, 2); R(g, I, X - 1, Y - 17, 3, 18); R(g, '#d9d3bd', X, Y - 16, 1, 16); for (let q = 0; q < 9; q++) { const v = Math.round(Math.sin(cas * 5 - q * .6)); R(g, I, X + 1 + q, Y - 17 + v, 1, 9); R(g, q > 6 ? '#5fc0ac' : '#7fe6d0', X + 1 + q, Y - 16 + v, 1, 7); }
}
// Rohy kolem toho, nad čím je kurzor nebo co je vybrané. x, y, w, h v bodech plátna.
export function rohy(g, x, y, w, h, c, cas, silne) { const o = silne ? Math.round(Math.sin(cas * 4)) : 0, L = Math.min(6, w / 3 | 0, h / 3 | 0) + 1; x = Math.round(x) - 2 - o; y = Math.round(y) - 2 - o; w = Math.round(w) + 4 + o * 2; h = Math.round(h) + 4 + o * 2; for (const [k, z] of [[I, 1], [c, 0]]) for (const [a, b, e, f] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { R(g, k, e > 0 ? a : a - L, b + z, L, 1); R(g, k, a - (e < 0 ? 1 : 0) + z * e, f > 0 ? b : b - L, 1, L); } }
// Hráčova postava: světlý kruh pod nohama, vlna, která se od něj šíří, a velká šipka nad hlavou.
export function jaKruh(g, X, Y, cas) {
  X = Math.round(X); Y = Math.round(Y) - 1; const el = (r, c, a) => { g.globalAlpha = a; for (let y = -Math.round(r / 2); y <= Math.round(r / 2); y++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (y / (r / 2 + .3)) ** 2))); R(g, c, X - w, Y + y, w * 2 + 1, 1); } g.globalAlpha = 1; }, kr = (r, c, a) => { g.globalAlpha = a; const n = Math.ceil(r * 6); let z = ''; for (let q = 0; q < n; q++) { const u = q / n * 6.2832, x = Math.round(X + Math.cos(u) * r), y = Math.round(Y + Math.sin(u) * r * .5), k = x + ',' + y; if (k !== z) R(g, c, x, y); z = k; } g.globalAlpha = 1; };
  el(11, '#7fe6d0', .3); kr(12, I, .8); kr(11, '#7fe6d0', 1); const u = cas * .6 % 1; kr(12 + u * 9, '#c4fff2', (1 - u) * .8);
}
export function jaSipka(g, X, Y, cas) { X = Math.round(X); const y = Math.round(Y - 34 + Math.sin(cas * 4) * 1.6); for (let q = 0; q < 7; q++) R(g, I, X - 7 + q, y - 1 + q, 15 - q * 2, 3); for (let q = 0; q < 6; q++) R(g, q ? '#7fe6d0' : '#d8fff6', X - 5 + q, y + q, 11 - q * 2, 1); }
export function krouzek(g, X, Y, c, cas) { const r = 9 + Math.sin(cas * 4) * .8; for (let q = 0; q < 26; q++) { const a = q / 26 * 6.283 + cas * .6; if (q % 13 > 9) continue; const x = Math.round(X + Math.cos(a) * r), y = Math.round(Y - 1 + Math.sin(a) * r * .5); R(g, I, x, y + 1, 1, 1); R(g, c, x, y, 1, 1); } }

/* ---------- polární záře ---------- */
let sloup = null; const SL = 96;
const barvySloupu = () => { if (sloup) return sloup; sloup = []; for (const [spod, stred, vrch] of [['#d8ffe6', '#3fe08f', '#8a5fe0'], ['#c8fff0', '#38d6a8', '#d05a9a'], ['#e6ffd8', '#6fe070', '#5a6fe0']]) { const c = mk(1, SL), g = c.getContext('2d'); for (let y = 0; y < SL; y++) { const u = 1 - y / SL, a = u < .05 ? u / .05 : u < .14 ? 1 - (u - .05) * 3.2 : Math.pow(1 - (u - .14) / .86, 1.7) * .7; g.globalAlpha = Math.max(0, a); R(g, u < .07 ? spod : u < .45 ? mix(spod, stred, Math.min(1, (u - .07) / .12)) : mix(stred, vrch, Math.min(1, (u - .45) / .4)), 0, y, 1, 1); } sloup.push(c); } return sloup; };
// Tři opony, každá zřasená. Paprsky stojí svisle, spodní hrana je ostrá a jasná, nahoru se ztrácejí do fialova.
export function polar(g, W, H, ox, cas, sil) {
  const S = barvySloupu(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = sil * .07; R(g, '#2f9a6a', 0, 0, W, H);
  for (let e = 0; e < 3; e++) { const z0 = H * (.34 + e * .27), vys = H * (.4 - e * .05), X = (q) => q + Math.sin((q + ox * .3 + e * 517) * .02 + cas * .13 + e) * 30 + Math.sin((q + ox * .3 + e * 517) * .05 - cas * .21) * 7; let x0 = Math.round(X(-60));
    for (let q = -59; q < W + 60; q++) { const x = Math.round(X(q)), l = Math.min(x, x0), w = Math.abs(x - x0); x0 = x; if (!w || l > W || l + w < 0) continue; const u = q + ox * .3 + e * 517, pas = vn(u * .007 + cas * .03, e * 9 + cas * .02, 71), jas = Math.min(1, Math.max(0, pas - .22) * 2.4); if (jas <= .02) continue;
      const pap = .4 + .6 * vn(u * .11 + cas * .45, e * 5 + 2, 72), y = Math.round(z0 + Math.sin(u * .009 + cas * .07 + e * 2) * H * .1 + Math.sin(u * .037 + cas * .17) * 6), h = Math.round(vys * (.4 + .8 * vn(u * .05 - cas * .22, e + 7, 73))); g.globalAlpha = Math.min(1, sil * jas * pap * .95); g.drawImage(S[(e + (pas > .62 ? 1 : 0)) % 3], 0, 0, 1, SL, l, y - h, w, h); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

/* ---------- povodeň ---------- */
export const silaP = (s, d = 0) => { const u = (s.povoden - s.t - d) / 240; return u <= 0 ? 0 : Math.max(0, Math.min(1, (1 - u) / .12, u / .45)); };
const stredY = (k, y) => { y = Math.max(0, Math.min(MH - 1.001, y - .5)); const a = Math.floor(y), u = y - a; return k.stred[a] * (1 - u) + k.stred[a + 1] * u; };
const brehy = (s, y, si) => { const c = stredY(s.k, y) + .5; return [c - (3.4 + si * (2.4 + vn(1, y / 3.6, 81) * 4.6 + vn(9, y / .9, 82) * .5)), c + (3.4 + si * (2.4 + vn(5, y / 3.6, 83) * 4.6 + vn(3, y / .9, 84) * .5))]; };
export const veVode = (s, x, y, si) => { if (!si) return false; const [a, b] = brehy(s, y, si); if (x < a || x > b || !uvnitr(x | 0, y | 0)) return false; const t = s.k.ter[ix(x | 0, y | 0)]; return t !== MOST && t !== SKALA; };
export function povoden(g, s, ox, oy, W, H, cas, si) {
  const B = ['#54706e', '#607e78', '#7b9a8c', '#486360'], kr = 2, k = s.k;
  for (let py = -(((oy % kr) + kr) % kr); py < H; py += kr) { const wy = (py + oy) / T; if (wy < 0 || wy >= MH) continue; const [a, b] = brehy(s, wy, si), y = wy | 0, x0 = Math.max(0, a * T - ox), x1 = Math.min(W, b * T - ox); if (x1 <= x0) continue;
    let od = x0; const usek = (p, q) => { if (q <= p) return; g.globalAlpha = .93; for (let x = p; x < q;) { const wx = x + ox, d = 6, n = vn(wx / 17 + Math.sin(wy * 1.3 + cas * .4) * .5, wy * 2.3 - cas * .9, 86) * .75 + vn(wx / 6, wy * 6 - cas * 2, 94) * .25, m = Math.min(q - x, d); R(g, n > .69 ? B[2] : n > .52 ? B[1] : n > .33 ? B[0] : B[3], x, py, Math.ceil(m), kr); if (n > .76) R(g, '#c3d8c6', x, py, Math.ceil(m), 1); x += m; } g.globalAlpha = 1; };
    for (let x = Math.floor((x0 + ox) / T); x <= Math.floor((x1 + ox) / T); x++) { if (!uvnitr(x, y)) continue; const t = k.ter[ix(x, y)]; if (t === MOST || t === SKALA) { usek(od, x * T - ox); od = (x + 1) * T - ox; } } usek(Math.min(od, x1), x1);
    const V = Math.sin(wy * 2.1 + cas * 1.6) * 1.5; for (const [x, z] of [[a * T - ox, 1], [b * T - ox, -1]]) { const X = Math.round(x + V * z), t = uvnitr((X + ox) / T | 0, y) && k.ter[ix((X + ox) / T | 0, y)]; if (t === MOST || t === SKALA) continue; R(g, '#3a3a2c', z > 0 ? X - 2 : X + 1, py, 2, kr); { const w = 2 + (vn(wy * 3, cas * .8, 87) * 5 | 0); R(g, '#dfe8d8', z > 0 ? X : X - w + 1, py, w, kr); R(g, '#9fb8a8', z > 0 ? X + w : X - w - 1, py, 2, kr); } if (hs((py + oy) >> 1, 89) > .55) R(g, '#a9b39a', X + z * (5 + vn(cas * .4, wy, 90) * 6), py, 3, 1); } }
  // proud a co nese
  for (let q = 0; q < 110; q++) { const wy = (hs(q, 91) * MH + cas * (1.6 + hs(q, 92))) % MH, py = wy * T - oy; if (py < -8 || py > H + 8) continue; const [a, b] = brehy(s, wy, si), u = .08 + hs(q, 93) * .84, x = (a + (b - a) * u) * T - ox + Math.sin(cas + q) * 2; if (!veVode(s, (x + ox) / T, wy, si) || !veVode(s, (x + ox + 8) / T, wy, si)) continue;
    if (q < 9) { R(g, 'rgba(18,24,20,.4)', x - 1, py + 2, 13, 2); R(g, '#4a3729', x, py - 1, 11, 3); R(g, '#7d6146', x, py - 1, 11, 1); R(g, '#d9a873', x, py, 1, 2); R(g, '#c9d0b8', x + 11, py + 1, 3, 1); } else if (q < 13) { R(g, '#6b4f38', x, py - 4, 6, 6); R(g, '#8a6b4a', x, py - 4, 6, 1); R(g, '#33261d', x, py - 2, 6, 1); R(g, '#c9d0b8', x - 2, py + 2, 10, 1); } else if (q < 22) { R(g, '#5d7538', x, py, 3, 2); R(g, '#7b8a3d', x + 1, py - 1, 2, 1); } else { const w = 5 + q % 6; g.globalAlpha = .4 + .5 * Math.abs(Math.sin(cas * 1.2 + q)); R(g, '#dbe8d8', x, py, w, 1); R(g, '#dbe8d8', x - 2, py + 1, 3, 1); R(g, '#dbe8d8', x + w - 1, py + 1, 3, 1); R(g, '#41595a', x + 1, py + 1, w - 2, 1); g.globalAlpha = 1; } }
}
// Zpěněná hrana vody kolem zdí a kmenů, které stojí v povodni.
export function pena(g, x, y, w, cas, i) { g.globalAlpha = .9; R(g, '#607e78', x - 1, y - 3, w + 2, 5); g.globalAlpha = 1; for (let q = 0; q < w; q += 3) { const v = Math.sin(cas * 2 + q * .7 + i) > .2 ? 1 : 0; R(g, v ? '#d3dac4' : '#9aa58a', x + q, y - 4 + v, 3, 1); } }

/* ---------- mlha ---------- */
let mlhy = null; export function mlha(g, W, H, ox, oy, cas) {
  if (!mlhy) { mlhy = mk(256, 256); const G = mlhy.getContext('2d'), P = (x, y, z, n) => { const f = 256 / n, a = x / f, b = y / f, i = Math.floor(a), j = Math.floor(b); let u = a - i, v = b - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (e, r) => hs((e % n + n) % n, (r % n + n) % n, z); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; for (let y = 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) { const v = P(x, y * 1.0, 95, 4) * .55 + P(x, y, 96, 10) * .3 + P(x, y, 97, 26) * .15; const a = Math.max(0, Math.min(1, (v - .28) * 1.9)); G.globalAlpha = Math.round(a * 8) / 8 * .46; R(G, '#c3ccc6', x, y, 2, 2); } }
  for (const [f, vx, vy] of [[1, 7, 1.5], [.7, -4, 2.5]]) { const x0 = -((((ox * f + cas * vx) % 256) + 256) % 256), y0 = -((((oy * f + cas * vy) % 256) + 256) % 256); for (let y = y0; y < H; y += 256) for (let x = x0; x < W; x += 256) g.drawImage(mlhy, Math.round(x), Math.round(y)); }
}
