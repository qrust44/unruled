// Věci v batohu a na liště: co je co, co z toho hráč má a kam to patří. Bez grafiky a bez DOM.
import { VECI } from './sim.js';
import { VYBAVA, ma } from './postup.js';
/** Kolik kusů se vejde na jedno políčko. */
export const STOH = 100;
/** Věci, které se berou do ruky a dají se dát na lištu. t je klíč názvu, vždy je má každý (v), nebo je nosí hráč od začátku (n), nebo se vyrobí (y). */
export const RUKA = { kos: { v: 1 }, kladivo: { v: 1 }, sekera: { n: 1 }, prut: { n: 1 }, semena: { n: 1 }, pistala: { n: 1 }, lucerna: { y: 1 }, lopata: { y: 1 }, krumpac: { y: 1 }, ostep: { y: 1 }, luk: { y: 1 }, mec: { y: 1 } };
/** Výbava, která jen sedí na těle a pomáhá sama. Pořadí je i pořadí políček kolem postavy. */
export const TELO = ['plast', 'batoh', 'boty', 'macky', 'mech', 'hul', 'lano', 'sekera2', 'sit', 'lucerna', 'lopata', 'podkovy', 'hacky', 'zvonek', 'kotlik', 'deka', 'plachta', 'dzban', 'lampa2', 'kozich', 'skener', 'sekera', 'krumpac', 'ostep', 'luk', 'stit', 'zbroj', 'mec'];
export const maVeci = (j, k) => VECI.includes(k) ? Math.floor(j.ma[k] || 0) : RUKA[k] ? RUKA[k].v || (RUKA[k].n ? j.nes === k || k === 'sekera' && (ma(j, 'sekera2') || ma(j, 'sekera')) : ma(j, k)) ? 1 : 0 : ma(j, k) ? 1 : 0;
export const nazevV = (k) => VECI.includes(k) ? k : RUKA[k]?.v ? 'nv_' + k : RUKA[k]?.n ? 'n_' + k : 'vy_' + k, popisV = (k) => VYBAVA[k] ? 'vyP_' + k : 'nvP_' + k;
/** Obrázek věci (klíč tvaru v tvary.js). */
export const tvarV = (k, j) => 'v_' + (k === 'sekera' && j && ma(j, 'sekera2') ? 'sekera2' : k);
/** Obsah batohu rozdělený na políčka po hromádkách. */
export function policka(M, kap, rada = 8) { void kap; const P = []; for (const k of VECI) { let n = Math.floor(M[k] || 0); while (n > 0) { P.push([k, Math.min(STOH, n)]); n -= STOH; } } const m = Math.max(rada * 3, rada * 4); while (P.length < m || P.length % rada) P.push(null); return P; }
/** Lišta devíti věcí ve stavu hry: doplní, co chybí, a vyhodí neplatné. nove přidá věc na první volné místo. */
export function lista9(s, j) { if (!Array.isArray(s.pas) || s.pas.length !== 9) s.pas = [j.nes || 'sekera', 'kladivo', 'kamen', 'jidlo', 'pokrm', 'byliny', '', '', '']; for (let i = 0; i < 9; i++) { const k = s.pas[i]; if (typeof k !== 'string' || k && !VECI.includes(k) && !RUKA[k] || k && s.pas.indexOf(k) < i) s.pas[i] = ''; } for (const k of ['sekera', 'prut', 'semena', 'pistala', 'lucerna', 'lopata', 'krumpac', 'ostep', 'luk', 'mec']) if (maVeci(j, k) && !s.pas.includes(k) && !s.pasX?.includes(k)) { const i = s.pas.indexOf(''); if (i >= 0) s.pas[i] = k; } return s.pas; }
export function naListu(s, i, k) { const p = s.pas, a = p.indexOf(k); if (a === i) return; if (a >= 0) p[a] = p[i]; p[i] = k; }
