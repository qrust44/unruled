# Unruled

Hra v prohlížeči o malém údolí, kde nikdo nevládne. Hráč vystoupí z lodi se sekerou a trochou jídla a je jeden z obyvatel, ne král: seznamuje se, staví si dům, prozkoumává bílá místa na mapě a rozhoduje v příbězích sousedů. Krajina je kreslená inkoustem a inspirovaná středověkým Islandem. Čím víc hráč zažije, tím víc se toho otevírá, i věci, které tam nepatří.

Hra nic neobhajuje a nemá skóre.

**Stav:** verze 2.0.0, úplně nová hra. Pro jednoho hráče, jen na počítač, anglicky a česky. Bez účtu, bez sledování, svět zůstává v prohlížeči. Světy z verzí 1.x převést nejdou, dají se jen uložit do souboru.
**Adresa:** https://unruled.hrot.org/

## Spuštění
Žádná instalace ani sestavení, jen statické soubory:

    python3 -m http.server 8123

a otevřít `http://localhost:8123/`. Offline kopie se doma zapíná jen adresou `/?sw`.

## Kde co je
| Soubor | Co dělá |
|---|---|
| `js/sim.js` | simulace: lidé, dny, stavby, dohody, počasí, postup a odemykání, uložení. Bez grafiky, řízená semínkem |
| `js/svet.js` | krajina ze semínka, místa, hledání cesty |
| `js/mluva.js` | rozhovory: co se dá říct a jak na to kdo zareaguje |
| `js/pribehy.js` | příběhy sousedů, místa ve světě a volby v nich |
| `js/kresba.js` | kreslení světa (three.js): inkoust, šrafy, počasí, světlo, podobizny |
| `js/tvary.js`, `js/vzhledy.js` | tvary domů, stromů, lidí a zvířat; oblečení a účesy |
| `js/app.js` | okna a ovládání |
| `js/texty.js` | texty `[anglicky, česky]` |
| `js/ikony.js`, `js/nacitani.js` | znaky surovin a počasí; načítací obrazovka |
| `js/three.js` | knihovna three.js, zmenšená z `nastroje/three-vstup.mjs` |
| `nastroje/` | logo, ikona, náhled, kontrola před vydáním |

## Testy
`npm test` zkontroluje stránku, texty, příběhy, simulaci (stejný běh po uložení a načtení), náhodné hraní a poškozené světy. V prohlížeči (Playwright, server na 8123): `test/hra.cjs` (nový život od úvodu po uložení), `test/divoch.cjs` (zběsilé klikání), `test/poskozene.cjs`, `test/offline.cjs`, `test/telefon.cjs`, `test/rozvrzeni.cjs` (překryvy a uříznuté texty ve všech oknech, i v jádru Safari).

## Nová verze
Změnit číslo ve `version.json`, `package.json`, `sw.js` a `js/app.js` (`VERZE`), případně `facts` ve `version.json`, a spustit `npm test`.

## Licence
Vlastní kód, texty a obrázky: [MIT](LICENSE), © Hrot. Cizí části mají dál svou licenci:
- písma Alegreya a Alegreya Sans v `pisma/`: SIL OFL
- tvary písmen v logu podle IM Fell Double Pica (`nastroje/pismo/`): SIL OFL
- three.js (`js/three.js`): MIT, © three.js authors
