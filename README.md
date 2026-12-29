# Unruled

Pixelartové pískoviště v prohlížeči: osada, kde nikdo nevládne. Hráč je jeden z obyvatel, ne král. Postaví si dům, ostatní přicházejí sami, staví, obchodují, zakládají rodiny, kradou, domlouvají se a hádají. Pravidla se dají jen navrhnout, přijmout, dodržet nebo porušit.

Hra nic neobhajuje a nemá skóre. Každý způsob soužití v ní může vyjít i selhat. Předpoklady modelu jdou na začátku změnit a hra otevřeně píše, co neumí.

**Stav:** verze 1.8.0. Hra pro jednoho hráče, jen na počítač (telefon a tablet bez myši ukáže lístek), anglicky a česky. Bez účtu, bez sledování, ukládá se jen v prohlížeči.
**Adresa:** https://unruled.hrot.org/

## Spuštění
Žádná instalace ani sestavení, jen statické soubory:

    python3 -m http.server 8123

a otevřít `http://localhost:8123/`. Offline kopie se doma zapíná jen adresou `/?sw`, aby neplácala staré soubory.

## Kde co je
| Soubor | Co dělá |
|---|---|
| `js/sim.js` | simulace: lidé, rozhodování, dohody, spory, domy. Bez grafiky, řízená semínkem |
| `js/zivot.js` | rodiny, věk, nemoc, zvířata, dluhy, ozdoby, události zvenku |
| `js/krajina.js` | terén ze semínka a hledání cesty |
| `js/veci.js` | seznamy: stavby, drobnosti, zvířata, dohody, zásahy, nastavení světa |
| `js/navic.js` | co dělají stavby a dohody z verze 0.8, zásahy, úpravy krajiny a lidí |
| `js/osudy.js` | verze 1.0: umění a díla, nevěra, násilí, zabírání cizích věcí, dětská práce, instituce, přetahování o počasí |
| `js/povahy.js` | vlastnosti, rysy, pocity, názory, strachy, sny, věci, pouta, party a prvních 205 činů |
| `js/povahy2.js`, `js/texty5.js`, `js/zapletky2.js` | rozšíření od verze 1.2: dalších zhruba 490 činů, 159 příhod, stavy, reakce, libůstky a 53 zápletek. **Vyrábí je skript** `python3 nastroje/zdroj/gen.py` z textových souborů v `nastroje/zdroj/`, ručně se neupravují |
| `js/okoli.js` | okolní osady a výpravy: cesty, obchod, poslové, stěhování |
| `js/prihody.js` | příhody: co se komu stane, jaké má možnosti a co z toho plyne |
| `js/zapletky.js` | zápletky: příběhy mezi lidmi na několik dní, další krok vybírá povaha a vztahy |
| `js/mezi.js` | verze 1.5, dění mezi lidmi: rozhovory, tajemství, sliby, setkání, chvíle, zvyky, druhy vztahů, výzvy, usmiřování, prosby, seznamování, řeči a dlouhodobé postoje |
| `js/plany.js` | verze 1.6: společné plány. Pár lidí se domluví, pár dní pracuje a pak to vyjde, nebo ne |
| `js/prehled.js` | dlaždice, záložky a rozcestníky, ze kterých jsou složená okna |
| `js/ciny.js` | povahy v pohybu: kdo co udělá, jak to dopadne a co po tom zůstane |
| `js/okna.js` | okna Jaký kdo je, Co všechno jde udělat a výběr rysů |
| `js/okna2.js` | okna Okolí, výprava, Příběh a Co teď? |
| `js/okna3.js` | okna Zápletky, jedna zápletka a karta, když jde o postavu hráče |
| `js/okna4.js` | okna Mezi lidmi, dvojice, setkání a řeč |
| `js/svet.js` | kreslení světa a postav |
| `js/kresby.js`, `js/kresby2.js`, `js/kresby3.js`, `js/kresby4.js` | kresby krajů, domů, staveb, hlav, doplňků, zvířat a divů |
| `js/zive.js` | co kdo právě dělá, kdo je uvnitř, pocity nad hlavou, kliknutí, polární záře, povodeň, mlha. Jen kreslí |
| `js/uvod.json` | hotová osada pro úvodní obrazovku, vyrábí ji `node nastroje/uvod.mjs` |
| `js/ikony.js` | malé ikony 9×9 |
| `js/app.js` | okna a ovládání |
| `js/texty.js`, `js/texty2.js`, `js/texty3.js`, `js/texty4.js`, `js/texty5.js`, `js/texty6.js`, `js/texty7.js`, `js/texty8.js`, `js/texty9.js` | všechny texty `[česky, anglicky]` |
| `nastroje/` | písmo, logo, ikony, náhled, kontrola před vydáním |

## Testy
`npm test` zkontroluje stránku, texty, rodinu, všechny činy (`test/ciny.mjs`), zápletky (`test/zapletky.mjs`), okolí a výpravy (`test/okoli.mjs`), dění mezi lidmi (`test/mezi.mjs`, `test/prosby.mjs`, `test/plany.mjs`, `test/zastani.mjs`), krajní kombinace (`test/extremy.mjs`) a půl minuty náhodně rozbíjí simulaci. V prohlížeči (Playwright, server na 8123): `test/opice.cjs`, `test/krajnosti.cjs`, `test/chovani.cjs`, `test/nove.cjs`, `test/pestrost.cjs`, `test/klikac.cjs` (každé tlačítko v každém okně), `test/divoch.cjs` (zběsilé a nesmyslné klikání: dvojkliky, zmizelá tlačítka, nesmyslná data, smrt uprostřed okna), `test/cas.cjs` (čas se po kartě zase rozběhne), `test/displeje.cjs`, `test/telefon.cjs` (telefon dostane lístek, počítač hraje), `test/rozvrzeni.cjs` (překryvy a uříznuté texty ve všech oknech, i v jádru Safari), `test/poskozene.cjs`, `test/okem.cjs`, `test/pocasi.cjs` (počasí a světlo přecházejí plynule). Vyvážení: `test/hrani.mjs`, `test/zivot.mjs`.

## Nová verze
Změnit číslo ve `version.json`, `package.json`, `sw.js` a `js/texty.js`, spustit `node nastroje/uvod.mjs` (jen když se měnila simulace) a `node nastroje/kontrola.mjs`.

## Licence písem
Alegreya Sans: SIL OFL (`pisma/LICENSE-alegreya-sans.txt`). Pixelové písmo je vlastní.

## Licence
Vlastní kód, texty a obrázky: [MIT](LICENSE), © Hrot. Cizí části mají dál svou licenci:
- písmo Alegreya Sans v `pisma/`: SIL OFL
