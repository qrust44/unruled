// Odkaz na svět (#svet=semínko-nastavení) a podobizny v detailu člověka.  node test/odkaz.cjs  (server na 8123)
const { chromium } = require('playwright'); const assert = require('assert'); const OUT = process.argv[2] || require('os').tmpdir();
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 860 }, locale: 'cs-CZ' }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8123/#svet=4242-3200000000000000000'); await p.waitForSelector('.odkazK', { timeout: 30000 }); await p.waitForTimeout(800); await p.screenshot({ path: OUT + '/un-odkaz.png' });
assert.equal(await p.evaluate(() => location.hash), '');
await p.click('.odkazK .titB button >> nth=0'); await p.waitForTimeout(500);
await p.click('button.hl.druhe'); await p.waitForFunction(() => window.__unruled?.s && !window.__unruled.s.lide?.length === false, null, { timeout: 30000 }); await p.waitForTimeout(1500);
const info = await p.evaluate(() => { const U = window.__unruled; return { seed: U.s.seed, kraj: U.s.nast.kraj, poc: U.s.nast.pocatek, ids: U.s.lide.filter(q => q.id !== U.s.ja).map(q => q.id) }; });
console.log(info); assert.equal(info.seed, 4242); assert.equal(info.kraj, 3);
for (const [i, id] of info.ids.slice(0, 3).entries()) { await p.evaluate((id) => window.__unruled.otevri('clovek', { id }), id); await p.waitForSelector('.por.podob'); await p.waitForTimeout(300); await p.locator('#okno').screenshot({ path: OUT + `/un-por${i}.png` }); }
// odkaz z menu
await p.evaluate(() => window.__unruled.otevri('menu', { sek: 'nast' })); await p.waitForTimeout(300); await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
await p.click('button:has-text("Poslat odkaz")'); await p.waitForTimeout(300); const u = await p.evaluate(() => navigator.clipboard.readText()); console.log(u); assert.match(u, /#svet=4242-3/);
console.log('ERR', errs); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
