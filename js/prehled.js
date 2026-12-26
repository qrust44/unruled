// Unruled – rozcestníky: dlaždice, záložky, „teď se hodí“ a „další…“. Na první pohled jen pár věcí, zbytek o klepnutí dál.
import { t, seznam } from './texty.js';
import { ik } from './ikony.js';
export function prehled({ h, otevri, prekresli }) {
  // Dlaždice: velká ikona, krátký název, případně počet.
  const dl = (na, ikn, ton, on, o = {}) => h('button', { type: 'button', class: 'dl t-' + ton + (o.stisk ? ' ted' : ''), on, disabled: o.dis, title: o.po, 'data-dl': o.co, 'aria-pressed': o.stisk == null ? null : String(!!o.stisk) }, ik(ikn, 3), h('b', {}, na), o.n ? h('i', { class: 'pocD' }, String(o.n)) : '');
  const dlazdice = (...L) => { const D = L.flat().filter(Boolean); return D.length ? h('div', { class: 'dlazd' }, ...D) : ''; };
  // Záložky nahoře v okně. Vybraná drží v datech okna, takže po překreslení zůstane.
  const zalozky = (d, k, L, f) => h('div', { class: 'zal', role: 'tablist' }, ...L.filter(Boolean).map(([v, ikn, na, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(d[k] === v), on: () => { d[k] = v; if (f) f(v); prekresli(true); } }, ik(ikn), h('span', {}, na, n ? h('i', { class: 'pocD' }, String(n)) : ''))));
  // Prvních pár, zbytek sbalený pod jedním řádkem.
  const par = (L, n, obal) => { const D = L.filter(Boolean); return D.length <= n + 2 ? [obal(D)] : [obal(D.slice(0, n)), h('details', { class: 'sbal dalsiS' }, h('summary', {}, t('dalsichN', { n: D.length - n })), obal(D.slice(n)))]; };
  const zpetB = (na, f) => h('button', { type: 'button', class: 'zpetB', on: f }, h('i', { 'aria-hidden': 'true' }), na);
  // Tlačítka se rozdělí do skupin. Bez vybrané skupiny se ukáže pár vhodných a rozcestník, s vybranou jen ona.
  function rozcestnik({ typ, d, B, sk, hodi, navic = [] }) {
    const S = sk.map((q) => ({ ...q, L: q.L.map((k) => B[k]).filter(Boolean) })).filter((q) => q.L.length || q.vzdy), ted = S.find((q) => q.k === d.sek);
    if (ted) return { sek: ted, obsah: [h('section', { class: 'odd o-t-' + ted.ton }, h('h3', {}, ik(ted.ik), ' ', ted.na), ...(ted.pred || []), ...par(ted.L, 9, (L) => h('div', { class: 'volby' }, ...L)), ...(ted.po || []))] };
    const H = [...new Set(hodi)].filter((k) => B[k] && !B[k].disabled).slice(0, 4).map((k) => B[k]);
    return { sek: null, obsah: [H.length ? h('h3', { class: 'nadp' }, t('hodiSe')) : '', H.length ? h('div', { class: 'volby dva rychle' }, ...H) : '', dlazdice(...S.map((q) => dl(q.na, q.ik, q.ton, () => otevri(typ, { ...d, sek: q.k }), { co: q.k, n: q.n })), ...navic)] };
  }
  // Ukazatel potřeby: ikona, číslo a slovo. Když dochází, zčervená.
  const miska = (ikn, na, x, malo) => h('div', { class: 'miska' + (malo ? ' malo' : '') }, ik(ikn, 2), h('b', {}, x), h('span', {}, na));
  return { dl, dlazdice, zalozky, par, zpetB, rozcestnik, miska, seznam };
}
