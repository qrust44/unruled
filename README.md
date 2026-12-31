# Unruled

Hra v prohlížeči o malém údolí, kde nikdo nevládne. Hráč vystoupí z lodi se sekerou a trochou jídla a je jeden z obyvatel, ne král: seznamuje se, staví si dům, prozkoumává neznámý kraj a dělá, co chce. Svět je inspirovaný středověkým Islandem: velké siluety v mlze, teplé světlo v dálce, a kam hráč nedošel, tam leží hustá mlha. Čím víc hráč zažije, tím víc se toho otevírá, i věci, které tam nepatří.

Je to čistý sandbox: hra nemá příběh, úkoly ani cíle a nikam hráče neposílá. Svět má jen vlastnosti (krajinu, zvířata, věci, počasí) a lidi, kteří mají vlastní záliby, pocity, nápady a přání. Kdokoli může po komkoli něco chtít, i hráč, a každý může odmítnout, smlouvat nebo slib nedodržet.

Hra nic neobhajuje a nemá skóre.

**Stav:** verze 0.10.0, pre-alpha (dřívější čísla 1.x a 2.x patřila ranějším podobám hry). Pro jednoho hráče, jen na počítač, anglicky a česky. Bez účtu, bez sledování, svět zůstává v prohlížeči. Světy z verzí 2.x jdou otevřít, z verzí 1.x ne, ty se dají jen uložit do souboru.
**Adresa:** https://unruled.hrot.org/

## Ovládání
| Klávesa | Co dělá |
|---|---|
| W A S D, šipky | chůze |
| Shift, mezerník | běh, skok (berou dech) |
| E | to, co je napsané nad věcí před postavou; podržením všechny možnosti |
| 1 až 9 | věc z lišty: jíst, svítit, házet kameny, pracovat s nástrojem |
| dvakrát rychle směr chůze, klávesa vlevo od 1 | úskok (chvíli žádná rána netrefí) |
| I, C, B, M, K, L, J | inventář, výroba, stavění, mapa, talenty, lidé, kronika |
| Q, R, V, kolečko | otočit pohled, shora, přiblížit |
| P, čárka, tečka | zastavit čas, rychlost |
| Esc | zavřít, nabídka |

Všechny klávesy jdou změnit v Nastavení. Myš jde používat taky: klik na věc nebo místo tam postavu pošle.

## Modely
Domy, místa, věci, příroda a lidé jsou poskládané z volných modelů (CC0 a MIT), upravené pro tuhle hru. Autoři a licence jsou v [modely/LICENCE.md](modely/LICENCE.md), skripty na skládání v `nastroje/modely/`.

## Spuštění
Žádná instalace ani sestavení, jen statické soubory:

    python3 -m http.server 8123

a otevřít `http://localhost:8123/`. Offline kopie se doma zapíná jen adresou `/?sw`.

## Kde co je
| Soubor | Co dělá |
|---|---|
| `js/sim.js` | simulace: lidé, dny, stavby, dohody, počasí, postup a odemykání, uložení. Bez grafiky, řízená semínkem |
| `js/svet.js` | krajina ze semínka: čtyři druhy, tři velikosti, místa, skrýše, hledání cesty |
| `js/postup.js` | přímá chůze, běh a dech, dovednosti, výbava, truhly, deník, milníky |
| `js/mluva.js` | rozhovory: co se dá říct a jak na to kdo zareaguje |
| `js/ozdoby.js`, `js/nameti.js` | výtvory na lidech a v domech, námět vytvořený do věci |
| `js/zvyky.js` | zvyky osady, které vznikají z opakování |
| `js/spor.js`, `js/rec.js` | spory beze zbraní, řeč těla |
| `js/touhy.js` | vnitřní život lidí: záliby, nálady a přání skládaná z volných dílů, výtvory z čehokoli |
| `js/prani.js` | domluvy: kdo co po kom chce, co za to dá, odmítnutí, smlouvání, sliby splněné i porušené |
| `js/nahoda.js` | náhodné události světa, skládané ze stejných dílů |
| `js/mista.js` | místa ve světě a volby v nich |
| `js/jinam.js` | jeskyně, čtyři ostrovy a plavba lodí: kde hráč je, když není doma |
| `js/zvirata.js` | pes, kůň a stádo, které se zatoulá |
| `js/remesla.js` | dílny, recepty a druhy ryb |
| `js/zivot.js` | slavnosti, vyprávění u ohně, hvězdy, dopisy, pěšiny, škody po bouři, stárnutí a dědictví |
| `js/dila.js` | okna s malými hrami k předchozím souborům |
| `js/divadlo.js` | malé hry přímo ve světě: kdo kde stojí, co se hýbe a odkud se dívá kamera |
| `js/osada.js` | co si lidé sami postaví kolem domů: cesty, lampy, stánek, lavice, záhony |
| `js/kresba.js` | kreslení světa (three.js): krajina, mlha, světlo podle hodiny, kamera, počasí |
| `js/latky.js` | shadery: země, voda, obloha, hory, oheň, mlha a závěrečný obraz |
| `js/hlina.js` | modelování z hladkých objemů: slévání tvarů, povrch, stínění v záhybech, vazba na kosti |
| `js/pevne.js` | co je pevné: otisky tvarů pro kroky hráče, políčka pro cesty obyvatel, rozmístění balvanů |
| `js/telo.js`, `js/zver.js` | postavy (tělo, oblečení, hlava, pohyby); zvířata |
| `js/priroda.js` | stromy, tráva a kameny |
| `js/podoba.js` | podobizny, obrázky věcí a mlžné pozadí tvorby postavy |
| `js/sceny.js`, `js/nastroje.js` | činnosti předvedené ve světě (šplhání, rituály); nástroje v ruce a skener |
| `js/pokoje.js`, `js/veci.js` | vnitřky domů, nábytek a truhly; věci v inventáři a na liště |
| `js/hrani.js`, `js/klavesy.js`, `js/zvuk.js` | práce vlastníma rukama; klávesy a jejich změna; zvuky |
| `js/oblicej.js` | tvář hráče vlevo dole: nálada podle zdraví, hladu, síly a dechu, reakce na události |
| `js/mapa.js` | mapa a náhledy krajin |
| `js/tvary.js`, `js/vzhledy.js` | tvary domů a staveb; oblečení a účesy |
| `js/app.js` | okna a ovládání |
| `js/texty.js` až `js/texty5.js` | texty `[anglicky, česky]` |
| `js/ikony.js`, `js/nacitani.js` | znaky surovin a počasí; načítací obrazovka |
| `js/modely.js`, `modely/` | hotové modely domů, věcí, přírody a lidí a jejich načtení |
| `js/three.js` | knihovna three.js, zmenšená z `nastroje/three-vstup.mjs` |
| `nastroje/` | logo, ikona, náhled, kontrola před vydáním |

## Testy
`npm test` zkontroluje stránku, texty, rozhovory, přání a domluvy, simulaci (stejný běh po uložení a načtení), náhodné hraní a poškozené světy. V prohlížeči (Playwright, server na 8123): `test/hra.cjs` (nový život od úvodu po uložení), `test/ovladani.cjs` (všechno klávesnicí, díly 0 až 3), `test/prekazky.cjs` (do každé věci se dojde ze všech stran, nesmí se jí projít ani v ní uvíznout, díly 0 až 2), `test/zive.cjs` (věci na sobě a doma, zastrašení, ústup, zvyky, zarostlý dům), `test/pribylo.cjs` (zvířata, dílny, jeskyně, loď, slavnosti, přání, výtvory a dědictví, díly 0 až 2), `test/divoch.cjs` (zběsilé klikání), `test/poskozene.cjs`, `test/offline.cjs`, `test/telefon.cjs`, `test/rozvrzeni.cjs` (překryvy a uříznuté texty ve všech oknech, i v jádru Safari).

## Nová verze
Změnit číslo ve `version.json`, `package.json`, `sw.js` a `js/app.js` (`VERZE`), případně `facts` ve `version.json`, a spustit `npm test`.

## Licence
Vlastní kód, texty a obrázky: [MIT](LICENSE), © Hrot. Cizí části mají dál svou licenci:
- písma Barlow Condensed a Barlow Semi Condensed v `pisma/`: SIL OFL
- písmena loga z písma Spectral (`nastroje/pismo/`): SIL OFL
- modely (`modely/`): CC0 a MIT, autoři v [modely/LICENCE.md](modely/LICENCE.md)
- three.js (`js/three.js`): MIT, © three.js authors
