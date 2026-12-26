// Unruled – krajina: terén ze semínka, řeka, lesy, půda a hledání cesty. Bez grafiky.
export const T = 16, MW = 112, MH = 84;
export const TRAVA = 0, VODA = 1, BROD = 2, MOST = 3, SKALA = 4;
export const ix = (x, y) => y * MW + x, uvnitr = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
export const sum = (x, y, z = 0) => { let h = Math.imul(x + 11, 374761393) + Math.imul(y + 7, 668265263) + Math.imul(z + 3, 974634577); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function hladky(x, y, z) { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = (t) => t * t * (3 - 2 * t), m = (p, q, k) => p + (q - p) * k; return m(m(sum(a, b, z), sum(a + 1, b, z), s(u)), m(sum(a, b + 1, z), sum(a + 1, b + 1, z), s(u)), s(v)); }
const vlny = (x, y, z) => hladky(x / 17, y / 17, z) * .6 + hladky(x / 7, y / 7, z + 1) * .3 + hladky(x / 3, y / 3, z + 2) * .1;

// Kraje: louka, vřesoviště, lávová pole, horké prameny, mokřad, rudé skály, duny, světélkující les, ledová pláň, solná pláň, bambusový háj, květná pole. Jen vzhled a půda.
export const KRAJE = ['louka', 'vres', 'lava', 'prameny', 'mokrad', 'rudy', 'duny', 'zare', 'led', 'sul', 'bambus', 'kvety', 'savana', 'houby', 'koral', 'mesic'];
const PUDA = [1, .86, 1.04, .84, .98, .8, .74, .92, .72, .68, 1.02, 1.08, .86, .96, .8, .62];
function kraje(z, chci, verze) {
  const L = verze > 4 ? [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].filter((k) => k !== 1 + Math.floor(sum(z, 3, 70) * 15) || k === chci - 1).slice(0, 17) : verze > 3 ? [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, Math.floor(sum(z, 3, 70) * 12), Math.floor(sum(z, 4, 70) * 12)] : [0, 0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(sum(z, i, 71) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  if (L.length > 16) L.splice(L.lastIndexOf(0), 1); if (chci) { const j = L.indexOf(chci - 1), i = [5, 6, 9, 10][z & 3]; [L[i], L[j]] = [L[j], L[i]]; } // vybraný kraj patří doprostřed
  const B = L.map((k, i) => ({ k, x: (i % 4 + .15 + sum(z, i, 72) * .7) * MW / 4, y: ((i >> 2) + .15 + sum(z, i, 73) * .7) * MH / 4 })), v = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const X = x + (hladky(x / 6, y / 6, z + 74) - .5) * 11, Y = y + (hladky(x / 6, y / 6, z + 75) - .5) * 11; let b = 0, bd = 1e9; for (const q of B) { const d = (q.x - X) ** 2 + (q.y - Y) ** 2; if (d < bd) { bd = d; b = q.k; } } v[ix(x, y)] = b; }
  return { v, B };
}

// Terén se dá kdykoliv spočítat znovu ze semínka, do uložené hry nepatří.
export function teren(seed, verze = 4, chci = 0) {
  const z = seed % 100003, ter = new Uint8Array(MW * MH), puda = new Float32Array(MW * MH), stromy = new Uint8Array(MW * MH), stred = [];
  let rx = MW * (.52 + sum(z, 1) * .2), sm = 0; for (let y = 0; y < MH; y++) { sm += (sum(z, y, 5) - .5) * .5; sm *= .9; rx += sm + Math.sin(y / 11 + z) * .35; rx = Math.max(MW * .4, Math.min(MW * .82, rx)); stred[y] = rx; }
  const brody = [Math.round(MH * (.22 + sum(z, 2) * .1)), Math.round(MH * (.72 + sum(z, 3) * .12))];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = ix(x, y), d = Math.abs(x + .5 - stred[y]), sir = 1.7 + hladky(y / 6, z % 97, 9) * 1.3; const les = vlny(x, y, z + 20), kraj = Math.min(x, y, MW - 1 - x, MH - 1 - y);
    if (d < sir) ter[i] = Math.abs(y - brody[0]) < 1.6 || Math.abs(y - brody[1]) < 1.6 ? BROD : VODA; else if (vlny(x, y, z + 60) > .77) ter[i] = SKALA;
    puda[i] = Math.max(.35, Math.min(1.3, .45 + vlny(x, y, z + 40) * .75 + Math.max(0, .35 - d * .03)));
    const l = les + Math.max(0, .28 - kraj * .035) - Math.max(0, .14 - Math.hypot(x - MW * .38, (y - MH * .5) * 1.2) * .008); if (ter[i] === TRAVA && d > sir + .8 && l > .56 && sum(x, y, z) < (l - .5) * 3.4) stromy[i] = 40 + Math.floor(sum(x, y, z + 1) * 60);
  }
  const { v: kraj, B } = kraje(z, chci, verze); if (verze < 3) return { ter, puda, stromy, stred, kraj };
  // Jezera a tůně. Starší uložené světy je nemají, aby se nikomu nezaplavil dům.
  const jezero = (cx, cy, r) => { for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r * 1.5 - 2); x <= cx + r * 1.5 + 2; x++) { if (x < 4 || y < 4 || x > MW - 5 || y > MH - 5 || Math.abs(x - stred[y]) < 7) continue; const i = ix(x, y), d = Math.hypot((x - cx) / 1.4, y - cy) + (hladky(x / 2.5, y / 2.5, z + 80) - .5) * 1.6; if (d < r) { ter[i] = VODA; stromy[i] = 0; } else if (d < r + .8 && ter[i] === TRAVA) stromy[i] = 0; } };
  B.forEach((q, i) => { const a = sum(z, i, 81); if (q.k === 3) for (let n = 0; n < 4; n++) jezero(q.x + (sum(i, n, z + 82) - .5) * 17, q.y + (sum(i, n, z + 83) - .5) * 13, 1.1 + sum(i, n, z + 84) * .9); else if (q.k === 4) for (let n = 0; n < 3; n++) jezero(q.x + (sum(i, n, z + 82) - .5) * 16, q.y + (sum(i, n, z + 83) - .5) * 12, 1.4 + sum(i, n, z + 84) * 1.6); else if (a > .62) jezero(q.x, q.y, 2 + a * 1.6); });
  const RID = [1, .55, .45, .5, 1, .4, .35, 1, .45, .12, 1, .4, .3, .9, .4, .1]; for (let i = 0; i < kraj.length; i++) { puda[i] *= PUDA[kraj[i]]; if (stromy[i] && sum(i % MW, i / MW | 0, z + 85) > RID[kraj[i]]) stromy[i] = 0; }
  return { ter, puda, stromy, stred, kraj };
}

/* ---------- cesty ---------- */
// Nejdřív se zkusí přímka, a teprve když překáží voda nebo dům, hledá se obchůzka. Vyšlapaná místa jsou levnější, proto vznikají pěšiny.
const g = new Float32Array(MW * MH), od = new Int32Array(MW * MH), znam = new Int32Array(MW * MH); let kolo = 0; const hx = new Int32Array(MW * MH * 2), hf = new Float32Array(MW * MH * 2);
export function volno(k, x, y) { if (!uvnitr(x, y)) return false; const i = ix(x, y), t = k.ter[i]; return t !== VODA && t !== SKALA && !k.dum[i]; }
function primka(k, x0, y0, x1, y1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2); for (let i = 1; i < n; i++) if (!volno(k, Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n))) return false; return true; }
// Nejbližší volné políčko (jeho střed), nebo null.
export function vedle(k, x, y, R = 12) { x |= 0; y |= 0; if (volno(k, x, y)) return [x + .5, y + .5]; for (let r = 1; r < R; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && volno(k, x + a, y + b)) return [x + a + .5, y + b + .5]; return null; }
export function cesta(k, x0, y0, x1, y1) {
  const tx = Math.max(0, Math.min(MW - 1, Math.floor(x1))), ty = Math.max(0, Math.min(MH - 1, Math.floor(y1))), d0 = Math.hypot(x1 - x0, y1 - y0); if (d0 < 5 && primka(k, x0, y0, x1, y1)) return [[x1, y1]];
  const s = ix(Math.floor(x0), Math.floor(y0)), c = ix(tx, ty); if (s === c) return [[x1, y1]]; kolo++; let n = 0; const h = (i) => Math.hypot(i % MW - tx, (i / MW | 0) - ty) * .72;
  const push = (i, f) => { let a = n++; while (a > 0) { const p = (a - 1) >> 1; if (hf[p] <= f) break; hf[a] = hf[p]; hx[a] = hx[p]; a = p; } hf[a] = f; hx[a] = i; };
  const pop = () => { const r = hx[0], f = hf[--n], v = hx[n]; let a = 0; for (;;) { let b = a * 2 + 1; if (b >= n) break; if (b + 1 < n && hf[b + 1] < hf[b]) b++; if (hf[b] >= f) break; hf[a] = hf[b]; hx[a] = hx[b]; a = b; } hf[a] = f; hx[a] = v; return r; };
  g[s] = 0; znam[s] = kolo; od[s] = -1; push(s, h(s)); let kr = 0, nalez = false;
  while (n && kr++ < 7000) {
    const i = pop(); if (i === c) { nalez = true; break; } const x = i % MW, y = i / MW | 0, gi = g[i];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (!uvnitr(a, b)) continue; const j = b * MW + a; if (j !== c && !volno(k, a, b)) continue; if (dx && dy && (!volno(k, x, b) || !volno(k, a, y))) continue;
      const ce = (dx && dy ? 1.42 : 1) * (1 + (k.stromy[j] ? .9 : 0) + (k.pole[j] ? .8 : 0) + (k.ter[j] === BROD ? 1.6 : 0) - Math.min(.28, k.slap[j] * .0028)), ng = gi + ce; if (znam[j] !== kolo || ng < g[j] - 1e-4) { znam[j] = kolo; g[j] = ng; od[j] = i; push(j, ng + h(j)); } }
    if (n > hx.length - 12) break;
  }
  if (!nalez) return null; const r = [[x1, y1]]; let i = od[c]; while (i >= 0 && i !== s) { r.push([i % MW + .5, (i / MW | 0) + .5]); i = od[i]; } return r.reverse();
}
