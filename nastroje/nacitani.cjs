// Postavy a zvířata na načítací obrazovku: icons/poutnici.png, řádek = kdo, sloupec = krok chůze, buňka 40×40.  node nastroje/nacitani.cjs   (server na 8123)
const { chromium } = require('playwright'), fs = require('fs'); (async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:8123/'); await p.waitForSelector('.hl');
  const d = await p.evaluate(async () => {
    const V = await import('/js/svet.js'), s = await (await fetch('/js/uvod.json')).json(), L = [26, 31, 34, 37, 41, 44, 47, 163, 372, 438].map((i) => s.lide.find((q) => q.id === i).look);
    const Z = ['koza', 'ovce', 'pes', 'kocka', 'husa', 'slepice', 'lama', 'robopes', 'krava', 'stroj'], c = V.mk(160, 800), g = c.getContext('2d');
    for (let r = 0; r < 20; r++) for (let f = 0; f < 4; f++) { const m = V.mk(40, 40), k = m.getContext('2d'); if (r < 10) V.postava(k, 20, 37, L[r], f, 1); else V.zvire(k, { typ: Z[r - 10], id: r, dir: 1 }, 20, 37, f); const q = k.getImageData(0, 0, 40, 40); for (let i = 3; i < q.data.length; i += 4) if (q.data[i] < 200) q.data[i] = 0; k.putImageData(q, 0, 0); V.obrys(m, 0); g.drawImage(m, f * 40, r * 40); }
    return c.toDataURL();
  });
  fs.writeFileSync('icons/poutnici.png', Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
