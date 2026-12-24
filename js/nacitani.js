// Načítací obrazovka: noční krajina s bránou. Poutníci a zvířata přicházejí i vycházejí, dá se do toho klepat.
// Obyčejný skript (ne modul), aby běžel dřív než hra. Pohyby jsou v CSS a Web Animations, takže jedou i když se hra zrovna skládá.
(() => {
  const SOUBORU = 31, NEJMIN = 1500, E = document.querySelector('#start'), K = E.querySelector('.krajina'), P = E.querySelector('p'), start = performance.now(), klid = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let l = '', n = 0, i = Math.random() * 8 | 0, konec = false, hotovo = null; const nah = (a, b) => a + Math.random() * (b - a), z = () => K.offsetHeight / 128;
  try { l = JSON.parse(localStorage.getItem('unruled:nastaveni') || '{}').jazyk || ''; } catch { /* bez úložiště */ }
  const T = (l ? l === 'cs' : /^(cs|sk)\b/i.test(navigator.language || '')) ? ['Lidé si balí věci na cestu', 'Někdo rozdělává oheň', 'Kozy hledají, co by snědly', 'Sousedé se už stihli pohádat', 'Brána se otevírá', 'Slepice jde první', 'Někdo zapomněl klíče', 'Ladí se kytara'] : ['People are packing for the road', 'Someone is lighting a fire', 'The goats are looking for a snack', 'The neighbours have already argued', 'The gate is opening', 'The hen goes first', 'Someone forgot their keys', 'A guitar is being tuned'];
  const dal = () => { P.textContent = T[i++ % T.length] + '…'; }; dal();
  const el = (tr, kam = K) => { const e = document.createElement('i'); e.className = tr; kam.append(e); return e; }, hrany = () => innerWidth / 2 / z() + 16;
  // x je od středu brány, y od horního okraje krajiny (v pixelech kresby)
  const kde = (x, y) => `translate(${x * z()}px,${y * z()}px)`;
  function tvor(kdo, x, y, smer) { const e = el('tvor'), v = document.createElement('b'), s = document.createElement('u'); v.append(s); e.append(v); s.style.backgroundPositionY = `${kdo / 19 * 100}%`; if (smer < 0) v.style.scale = '-1 1'; e.style.zIndex = Math.round(y); e.style.transform = kde(x, y); return e; }
  const zablesk = () => el('zab').addEventListener('animationend', (q) => q.target.remove());
  // cast: jakou část cesty už mají za sebou, aby bylo hned od začátku živo
  function jdi(ven = Math.random() < .35, cast = 0, kdo = Math.random() * 20 | 0) {
    if (konec || K.querySelectorAll('.tvor').length > 13) return; const s = Math.random() < .5 ? -1 : 1, y = nah(94, 114), hr = hrany(), A = [s * hr, y], B = [nah(-3, 3), 87], [a, b] = ven ? [B, A] : [A, B], e = tvor(kdo, a[0], a[1], b[0] > a[0] ? 1 : -1), dl = Math.hypot(hr, 20) / nah(13, 24) * 1000;
    e.style.zIndex = 90; const w = e.animate([{ transform: kde(...a), opacity: ven ? 0 : 1 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .95 }, { transform: kde(...b), opacity: ven ? 1 : 0 }], { duration: dl, fill: 'both' }); w.currentTime = cast * dl; if (ven && !cast) zablesk(); w.onfinish = () => { e.remove(); if (!ven) zablesk(); };
  }
  const poskoc = (e) => { const v = e.firstChild; v.animate([{ translate: '0 0' }, { translate: `0 ${-9 * z()}px` }, { translate: '0 0' }, { translate: `0 ${-4 * z()}px` }, { translate: '0 0' }], { duration: 620, easing: 'ease-out' }); const c = el('cit', e); c.textContent = '♥!♪?'[Math.random() * 4 | 0]; setTimeout(() => c.remove(), 1100); };
  function hvezda(x = nah(-90, 60), y = nah(6, 26)) { const e = el('kom'); e.animate([{ transform: kde(x, y), opacity: 1 }, { transform: kde(x + 46, y + 18), opacity: 0 }], { duration: 750, fill: 'both' }).onfinish = () => e.remove(); }
  function kytka(x, y) { const e = el('kyt'); e.style.backgroundPositionX = `${(Math.random() * 5 | 0) * 25}%`; e.style.left = `calc(50% + ${(x - 4.5) * z()}px)`; e.style.top = `${(y - 11) * z()}px`; e.style.zIndex = Math.round(y); const L = K.querySelectorAll('.kyt'); if (L.length > 40) L[0].remove(); }
  E.addEventListener('pointerdown', (q) => {
    if (konec) return; if (hotovo) return pryc(); const r = K.getBoundingClientRect(), x = (q.clientX - r.left - r.width / 2) / z(), y = (q.clientY - r.top) / z();
    const kdo = [...K.querySelectorAll('.tvor')].find((e) => { const o = e.firstChild.getBoundingClientRect(); return q.clientX > o.left + o.width * .2 && q.clientX < o.right - o.width * .2 && q.clientY > o.top + o.height * .3 && q.clientY < o.bottom + 6; });
    if (kdo) poskoc(kdo); else if (Math.abs(x) < 24 && y > 38 && y < 90) jdi(true); else if (y > 84 && y < 122) kytka(x, y); else hvezda(x - 10, Math.max(4, Math.min(y, 40)));
  });
  // u ohně se sedí hned od začátku
  const u = [tvor(3, -73, 104, 1), tvor(13, -40, 107, -1), tvor(8, -38, 101, -1)]; u.forEach((e) => e.classList.add('stoji'));
  if (!klid) { [.15, .4, .62, .8].forEach((c, j) => jdi(j % 2 === 1, c, [6, 10, 1, 17][j])); }
  const ca = klid ? [] : [setInterval(() => jdi(), 1100), setInterval(() => hvezda(), 3400), setInterval(() => poskoc(u[Math.random() * 3 | 0]), 2600), setInterval(dal, 2600)];
  const pokrok = (p) => E.style.setProperty('--p', p);
  let poz = null; try { poz = new PerformanceObserver((q) => { n += q.getEntries().filter((x) => /\/js\/[^/]+\.js/.test(x.name)).length; if (!hotovo) pokrok(Math.min(.94, n / SOUBORU * .94)); }); poz.observe({ type: 'resource', buffered: true }); } catch { /* starý prohlížeč: proužek skočí až na konci */ }
  function pryc() { if (konec) return; konec = true; ca.forEach(clearInterval); poz?.disconnect(); E.classList.add('pryc'); setTimeout(() => E.remove(), 700); }
  // Hra je připravená. Obrazovka jen neproblikne: zmizí nejdřív půldruhé vteřiny po otevření, klepnutím hned.
  window.nacteno = () => { hotovo = true; pokrok(1); setTimeout(pryc, Math.max(300, NEJMIN - (performance.now() - start))); };
  if (klid) dal();
})();
