# Unruled

Pixelartové pískoviště v prohlížeči: osada, kde nikdo nevládne. Hráč je jeden z obyvatel, ne král. Postaví si dům, ostatní přicházejí sami, staví, obchodují, zakládají rodiny, kradou, domlouvají se a hádají. Pravidla se dají jen navrhnout, přijmout, dodržet nebo porušit.

Hra nic neobhajuje a nemá skóre. Každý způsob soužití v ní může vyjít i selhat. Předpoklady modelu jdou na začátku změnit a hra otevřeně píše, co neumí.

**Stav:** ve vývoji, verze 0.8.0. Hra pro jednoho hráče, anglicky a česky. Bez účtu, bez sledování, ukládá se jen v prohlížeči.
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
| `js/svet.js` | kreslení světa a postav |
| `js/kresby.js`, `js/kresby2.js` | kresby krajů, domů, staveb, hlav, doplňků, zvířat a divů |
| `js/app.js` | okna a ovládání |
| `js/texty.js`, `js/texty2.js` | všechny texty `[česky, anglicky]` |
| `nastroje/` | písmo, logo, ikony, náhled, kontrola před vydáním |

## Testy
`npm test` zkontroluje stránku, texty, rodinu, krajní kombinace (`test/extremy.mjs`) a půl minuty náhodně rozbíjí simulaci. V prohlížeči (Playwright, server na 8123): `test/opice.cjs`, `test/krajnosti.cjs`, `test/chovani.cjs`, `test/nove.cjs`, `test/pestrost.cjs`, `test/displeje.cjs`, `test/poskozene.cjs`, `test/okem.cjs`. Vyvážení: `test/hrani.mjs`, `test/zivot.mjs`.

## Nová verze
Změnit číslo ve `version.json`, `package.json`, `sw.js` a `js/texty.js`, spustit `node nastroje/kontrola.mjs`.

## Licence písem
Alegreya Sans: SIL OFL (`pisma/LICENSE-alegreya-sans.txt`). Pixelové písmo je vlastní.
