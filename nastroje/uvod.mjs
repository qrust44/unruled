// Osada pro úvodní obrazovku. Počítá se tady předem, aby se na slabém telefonu nečekalo. Spustit po každé změně verze: node nastroje/uvod.mjs [semínko] [dní]
import fs from 'node:fs'; import * as S from '../js/sim.js';
const [, , sem = 507, dni = 44.35, kam = new URL('../js/uvod.json', import.meta.url).pathname] = process.argv, s = S.novySvet(+sem, { pocatek: 3, obyv: 2 }); s.autoHlas = s.navrhujSam = true;
for (let i = 0; i < S.DEN * dni; i++) { S.krok(s); s.karty = []; s.nove = []; }
s.mlha = false; s.dest = 0; const J = JSON.parse(JSON.stringify(S.uloz(s))); J.denik = J.denik.slice(-10); J.domy.forEach((d, i) => { if (d.maj && d.hot >= 1 && i % 5) { d.zrale = 1; d.ur = d.ur0 = .8 + i % 3 * .1; } }); // zlatá pole
fs.writeFileSync(kam, JSON.stringify(J)); console.log('úvod', s.lide.length, 'lidí', Math.round(fs.statSync(kam).size / 1024), 'kB'); for (const k in J) { const n = JSON.stringify(J[k])?.length; if (n > 9000) console.log(k, n); }
