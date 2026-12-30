// Práce vlastníma rukama: malý proužek nad postavou, do kterého se trefuje jednou klávesou. Bez grafiky světa, jen plátno 2D a čas.
/** Co se jak dělá: mir = trefit zelené pole, zaber = počkat na rybu, drz = držet a včas pustit, takt = mačkat do rytmu. */
export const RUCNI = { ryby: 'zaber', rybyM: 'zaber', hrat: 'takt', varit: 'mir', udit: 'drz', terc: 'mir' };
const NAH = Math.random;
/** Jedna malá hra. stisk() a pust() vrací 0 vedle, 1 dobře, 2 přesně, nebo null, když se zatím nic nerozhodlo. */
export function rucniHra(druh, obt = 1) {
  const H = { druh, t: 0, x: 0, blik: 0, blikK: 0, drzi: false, rada: 0, tonu: 0 }; const nove = () => { H.a = druh === 'drz' ? .55 + NAH() * .2 : .2 + NAH() * .6; H.w = (druh === 'drz' ? .13 : .12) / obt; H.dalsi = H.t + 1 + NAH() * 2.4; H.zabral = 0; }; nove(); H.x = 0;
  const konec = (k) => { H.blik = .35; H.blikK = k; H.rada = k ? H.rada + 1 : 0; H.stop = k ? .16 : .45; nove(); return k; };
  H.krok = (dt) => { H.t += dt; H.blik = Math.max(0, H.blik - dt); if (H.stop > 0) { H.stop -= dt; return null; }
    if (druh === 'mir') { H.f = (H.f || 0) + dt * (.62 + Math.min(.3, H.rada * .03)); H.x = 1 - Math.abs(1 - H.f % 2); } else if (druh === 'takt') { H.f = (H.f || 0) + dt * 1.15; if (H.f >= 1.18) { H.f = 0; H.rada = 0; } H.x = Math.min(1, H.f); H.a = .8; H.w = .1 / obt; } else if (druh === 'drz') { if (H.drzi) { H.x += dt * .95; if (H.x > 1) { H.drzi = false; H.x = 0; return konec(0); } } else H.x = Math.max(0, H.x - dt * 3); }
    else { if (!H.zabral && H.t > H.dalsi) { H.zabral = H.t; H.novy = 1; } if (H.zabral && H.t - H.zabral > .95 / obt) return konec(0); } return null; };
  H.stisk = () => { if (H.stop > 0) return null; if (druh === 'drz') { H.drzi = true; return null; } if (druh === 'zaber') return konec(!H.zabral ? 0 : H.t - H.zabral < .42 ? 2 : 1); const d = Math.abs(H.x - H.a), k = d < H.w * .38 ? 2 : d < H.w ? 1 : 0; if (druh === 'takt') { H.f = 0; H.tonu++; } return konec(k); };
  H.pust = () => { if (druh !== 'drz' || !H.drzi) return null; H.drzi = false; const d = Math.abs(H.x - H.a); if (H.x < .15) return null; H.xp = H.x; return konec(d < H.w * .4 ? 2 : d < H.w ? 1 : 0); };
  return H; }
/** Nakreslí hru na plátno 220 × 40 (dvojnásobné rozlišení). hot je, kolik práce je hotovo (0–1). */
export function kresliHru(c, H, hot) { const W = 440, V = 80, x0 = 14, w = W - 28; c.clearRect(0, 0, W, V); c.save(); c.beginPath(); [[2, 14], [130, 6], [300, 11], [438, 5], [434, 70], [280, 76], [120, 71], [5, 75]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = H.blik > .1 ? (H.blikK ? H.blikK > 1 ? '#3b7d5e' : '#2c5945' : '#6d2c40') : '#21231e'; c.fill(); c.clip();
  if (H.druh === 'zaber') { const z = H.zabral ? 1 : 0, y = 40 + Math.sin(H.t * (z ? 26 : 2.4)) * (z ? 9 : 4); c.strokeStyle = '#5b8a96'; c.lineWidth = 3; for (let k = 0; k < 2; k++) { c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, 46 + k * 12 + Math.sin(x * .05 + H.t * 2 + k) * 3); c.stroke(); } c.fillStyle = z ? '#e58d9f' : '#e9dec5'; c.beginPath(); c.arc(W / 2, y, z ? 13 : 10, 0, 7); c.fill(); c.fillStyle = '#97304a'; c.beginPath(); c.arc(W / 2, y, z ? 13 : 10, Math.PI, 0); c.fill(); }
  else { c.fillStyle = '#0f110c'; c.fillRect(x0, 27, w, 22); c.fillStyle = '#4d9a72'; c.fillRect(x0 + (H.a - H.w) * w, 27, H.w * 2 * w, 22); c.fillStyle = '#a5dcb4'; c.fillRect(x0 + (H.a - H.w * .38) * w, 27, H.w * .76 * w, 22); if (H.druh === 'drz') { c.fillStyle = '#e9dec566'; c.fillRect(x0, 33, H.x * w, 10); } c.fillStyle = '#f4ead2'; c.fillRect(x0 + H.x * w - 4, 20, 8, 36); }
  c.fillStyle = '#e9dec533'; c.fillRect(x0, 62, w, 4); c.fillStyle = '#e9dec5'; c.fillRect(x0, 62, w * Math.max(0, Math.min(1, hot)), 4); c.restore(); }
