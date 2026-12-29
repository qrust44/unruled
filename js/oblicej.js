// Tvář hráče vlevo dole. Ukazuje, jak na tom je (zdraví, hlad, síla, dech), co dělá a co se právě stalo, a mezitím se rozhlíží a mrká.
import { podobizna } from './figurka.js';
const KLID = { oci: 1, usmev: 1, pohled: 0, oboci: 0, zved: 0 };
/** Krátké výrazy po nějaké události: [jak dlouho v sekundách, výraz, barva pozadí]. */
const UDALOST = {
  au: [1.3, { oci: .1, usta: 'zuby', oboci: -1 }, '#8c3f46'], radost: [1.1, { oci: .7, usta: 'smich', zved: 1 }], uzas: [2.4, { oci: 1.4, usta: 'o', zved: 1.6 }, '#a8935a'],
  smutek: [2.6, { oci: .6, usmev: -1.4, oboci: 1 }], laska: [2.2, { oci: .6, usmev: 1.9, zved: .8 }, '#9c6672'], vztek: [2, { oci: .65, usta: 'zuby', oboci: -1.3 }], naraz: [.8, { oci: .1, usmev: -1, oboci: 1 }],
};
/** Co postava dělá jen tak, když se nic neděje: [váha, délka, výraz]. */
const KDYZ_NIC = [[5, 1.1, { pohled: -1 }], [5, 1.1, { pohled: 1 }], [2, 1.4, { usmev: 1.8, oci: .8 }], [1, .5, { mrka: 1, usmev: 1.8 }], [2, 1, { zved: 1.5, oci: 1.1 }], [1, 1.2, { oboci: -.7, oci: .7, pohled: .6 }]];
/** Trvalý výraz podle toho, jak na tom hráč je. V: zdravi, hlad (sytost), sila, dech v procentech; D: co dělá. */
export function nalada(V, D = {}) {
  const v = { ...KLID }; if (V.zdravi < 85) v.modrina = V.zdravi < 35 ? 3 : V.zdravi < 60 ? 2 : 1;
  if (D.spi) return { ...v, oci: 0, usmev: .4 };
  const nej = Math.min(V.zdravi, V.hlad, V.sila);
  if (nej < 55) v.usmev = 0; if (V.hlad < 30) Object.assign(v, { usmev: -1.2, oboci: .9 }); if (V.sila < 35) Object.assign(v, { oci: V.sila < 15 ? .32 : .55, usmev: Math.min(v.usmev, -.3) }); if (V.zdravi < 35) Object.assign(v, { oci: .55, usmev: -1.4, oboci: 1, slza: V.zdravi < 18 });
  if (D.leze) Object.assign(v, { usta: 'zuby', oboci: -.9 }); else if (D.prace) Object.assign(v, { oboci: -.6, usmev: Math.min(v.usmev, .2) });
  if (V.dech < 45) Object.assign(v, { usta: 'dech', pot: true }); return v;
}
/** Vrátí { platno, stalo(co), kresli(cas, vzhled, V, D, pozadi) }; kreslí se dvanáctkrát za sekundu, víc není na papíru vidět. */
export function tvarHrace(klid = false) {
  const p = document.createElement('canvas'); p.width = p.height = 208; const c = p.getContext('2d'); let ud = null, nic = null, dalsi = 3, mrk = 2, zivl = 0, posl = -1, spal = false;
  return { platno: p, get vyraz() { return ud?.k || ''; }, stalo(k) { if (UDALOST[k] && !(ud && ud.k === 'au' && ud.zb > .4)) ud = { k, zb: UDALOST[k][0] }; },
    kresli(t, look, V, D, pozadi) {
      if (posl > t) posl = -1; if (posl >= 0 && t - posl < .083) return; const dt = posl < 0 ? 0 : Math.min(.4, t - posl); posl = t; let v = nalada(V, D), poz = pozadi;
      if (ud && (ud.zb -= dt) <= 0) ud = null; if (!D.spi) { if ((dalsi -= dt) < 0) { let r = Math.random() * KDYZ_NIC.reduce((a, q) => a + q[0], 0), q = KDYZ_NIC[0]; for (q of KDYZ_NIC) if ((r -= q[0]) < 0) break; nic = { zb: q[1], v: q[2] }; dalsi = q[1] + 2.5 + Math.random() * 5; if (V.sila < 45 && Math.random() < .5) { zivl = 1.6; nic = null; } } if (nic && (nic.zb -= dt) <= 0) nic = null; if ((mrk -= dt) < -.13) mrk = 2 + Math.random() * 3.5; }
      if (nic) v = { ...v, ...nic.v, usmev: Math.min(nic.v.usmev ?? v.usmev, v.usmev < 0 ? v.usmev : 9), usta: v.usta }; if (zivl > 0) { zivl -= dt; v = { ...v, usta: 'ziv', oci: 0, zved: 1.4 }; } if (mrk < 0) v.oci = 0; if (D.spi) { zivl = 0; spal = true; } else if (spal) { spal = false; zivl = 1.4; }
      if (ud) { v = { ...v, usta: undefined, mrka: 0, ...UDALOST[ud.k][1] }; poz = UDALOST[ud.k][2] || poz; } if (V.zdravi < 25 && !ud) poz = '#7d4a48';
      const ry = klid ? -.15 : -.15 + (v.pohled || 0) * .28 + (ud?.k === 'au' ? Math.sin(t * 30) * .12 : 0); podobizna(c, 208, 208, look, ry, { vek: D.vek, cas: t, vyraz: v, blizko: 1 }, poz);
      if (D.spi) { c.fillStyle = '#e9dec5'; for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.font = `800 ${18 + u * 22}px Alegreya, serif`; c.fillText('z', 140 + u * 34, 78 - u * 44); } c.globalAlpha = 1; } } };
}
