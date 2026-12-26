// Náhled postavy a světa musí zůstat vidět při každém posunutí a měnit se s volbou. Spuštění: node test/nahled.cjs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let spatne = 0, ok = 0; const over = (p, c) => { if (p) ok++; else { spatne++; console.log('CHYBA', c); } };
  const cast = process.argv[2]; for (const [w, v] of [[320, 568], [390, 664], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1920, 1080]].filter((q, i) => cast === undefined || i % 3 === +cast)) for (const jazyk of ['cs-CZ', 'en-GB']) {
    const c = await b.newContext({ viewport: { width: w, height: v }, locale: jazyk, hasTouch: w < 900 }), p = await c.newPage(), kde = `${w}×${v} ${jazyk}`; p.on('pageerror', (e) => over(false, kde + ' ' + e.message));
    await p.goto('http://localhost:8123/'); await p.click('.hl');
    const vidi = () => p.evaluate(() => { const o = document.querySelector('#okno'), n = o.querySelector('canvas'), r = n.getBoundingClientRect(); return [[.1, .1], [.9, .1], [.5, .5], [.1, .9], [.9, .9]].every(([a, q]) => document.elementFromPoint(r.x + r.width * a, r.y + r.height * q) === n); });
    const otisk = () => p.evaluate(() => document.querySelector('#okno canvas').toDataURL());
    for (const okno of ['tvorba', 'svet']) {
      for (let i = 0; i <= 5; i++) { await p.evaluate((q) => { const o = document.querySelector('#okno'); o.scrollTop = (o.scrollHeight - o.clientHeight) * q / 5; }, i); over(await vidi(), `${kde} ${okno}: náhled není vidět, posun ${i}/5`); }
      over(await p.evaluate(() => document.querySelector('#okno').scrollWidth <= document.querySelector('#okno').clientWidth), `${kde} ${okno}: přetéká do strany`);
      await p.evaluate(() => document.querySelectorAll('#okno details').forEach((q) => { q.open = true; })); const pred = await otisk(); if (okno === 'tvorba') await p.locator('#okno .zal button').nth(1).click(); await p.locator(okno === 'tvorba' ? '#okno .zal ~ fieldset button[aria-pressed=false]' : 'fieldset:nth-of-type(2) button[aria-pressed=false]').nth(3).click();
      over(await otisk() !== pred, `${kde} ${okno}: náhled se nezměnil`); over(await vidi(), `${kde} ${okno}: po volbě náhled zmizel`);
      if (okno === 'tvorba') await p.click('.spodek .hl');
    }
    const cislo = await otisk(); await p.fill('#seme', '777'); over(await otisk() !== cislo, kde + ' svět: číslo nemění mapu'); for (const q of ['', '-5', '9999999', '1.5']) await p.fill('#seme', q);
    await p.click('.spodek .hl'); await p.waitForSelector('.o-prvni');
    for (const okno of ['ja', 'stavet', 'kronika', 'navrh', 'zasahy']) { await p.evaluate((q) => __unruled.otevri(q, {}), okno); over(await p.evaluate(() => { const o = document.querySelector('#okno'), z = o.querySelector('.zav'); o.scrollTop = 1e5; const r = z.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return z === e; }), `${kde} ${okno}: křížek není po posunutí vidět`); }
    await c.close();
  }
  await b.close(); console.log(spatne ? `${spatne} chyb` : `ok  náhled ${ok}`); process.exit(spatne ? 1 : 0);
})();
