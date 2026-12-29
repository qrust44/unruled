# Pravidla projektu Unruled

- **Název je vždy Unruled.**
- **Žádná propaganda.** Hra je neutrální pískoviště: nic neobhajuje, nemoralizuje, nehodnotí. Každý způsob soužití může uspět i selhat a texty popisují, co se stalo, ne co je správně.
- Hráč je obyvatel, ne vládce. Jediná výjimka je okno Zásahy, které to o sobě říká.
- **Angličtina je v nabídkách vždy první**, čeština druhá. Každý text je v obou jazycích, jména se neskloňují.
- Simulace nesmí sahat na DOM ani na `Math.random`; náhoda jen přes `rnd(s)`. Stav je čistý JSON a po načtení musí běžet úplně stejně.
- Při změně souborů zvednout verzi (viz README) a spustit `npm test`.
- **Vzhled:** temné, ručně kreslené pixely, tmavé obrysy, v noci svítí jen okna, ohně a pár podivností. Krajina je pestrá: louka, vřesoviště, lávová pole, horké prameny, mokřad, rudé skály, duny, světélkující les. Míchají se různé doby i divné věci (srub vedle vagonu, skleník, větrná turbína, kostra obra, stroj v zemi), středověk je jen jedna z přísad. Nic přeslazeného. Žádná skutečná vlajka ani státní symboly.
- Nové kresby patří do `js/kresby3.js`, malé ikony do `js/ikony.js`, živé kreslení do `js/zive.js`, seznamy všeho, z čeho se dá vybírat, do `js/veci.js`, nové děje do `js/osudy.js`, nové texty do `js/texty7.js`, okolní osady a výpravy do `js/okoli.js`, vlastnosti, rysy, činy, stavy, reakce, příhody a zápletky do `nastroje/zdroj/*.txt` (pak spustit `python3 nastroje/zdroj/gen.py`; `js/povahy2.js`, `js/texty5.js` a `js/zapletky2.js` se ručně neupravují).
- **Zápletky** (`nastroje/zdroj/zapletky.txt`): příběh o 2–3 lidech, každý krok vybírá povaha a vztahy, každá větev musí někde skončit. Romantické jen mezi dospělými. Hráč do nich smí jednou denně. U zpráv je vidět herní den a hodina.
- Když přibude soubor v `js/`, patří do `CORE` v `sw.js` a do počtu `SOUBORU` v `js/nacitani.js` (hlídá `nastroje/kontrola.mjs`).
- **Rozvržení:** po každé změně oken nebo stylů pustit `node test/rozvrzeni.cjs chromium` a `xvfb-run -a node test/rozvrzeni.cjs webkit` (jádro Safari; `apt install webkit2gtk-driver xvfb`, díly 0–3 jdou souběžně). Hledá překryvy, vytékající, uříznuté a neviditelné texty ve všech oknech ve dvanácti velikostech okna. Žádné znaky typu ▶ jako ikony. Tlačítko nesmí být samo `display:grid`, když se v něm láme text (Safari spočítá špatnou výšku). Styly načítací obrazovky vždy pod `#start`.
- Pravidla hry popisují jen vlastní text, žádné zdroje ani odkazy na výzkum.
- Každá nová věc musí projít `test/extremy.mjs` (krajní světy, všechno naráz, nesmyslné vstupy, uložení uprostřed děje).
- Co hráč upravuje nebo s kým jedná, zůstává při posouvání vidět: náhled vedle voleb, jméno a zprávy v pevném záhlaví okna.
- Logo (`nastroje/logo.py`) a ikona (`nastroje/ikony.py`) se kreslí skriptem, ručně se neupravují. Nápis je z broušeného šedozeleného kamene rovnou na tmavém panelu, nikdy na světlém pruhu: ne zlatý, ne královský, ne oprýskaný. Ikona je konečná: trojúhelníková kamenná brána s tyrkysovým vírem, stojí v trávě bez kamene dole, má volný okraj, dole jen o trochu větší než nahoře, a žádné částice.
- **Svět nemá jiná pravidla než ta nastavená.** Rok má 100 dní. Lidem se nic nezakazuje: nevěra, násilí i práce dětí se stát můžou a nemusí. Majetek existuje, ale nikdo ho nemusí respektovat. Duševní vlastnictví není. Instituce vznikají samy a jejich lidé jsou lidé jako ostatní.
- Peníze jako mechanika ve hře nejsou.
- Vztahy, námluvy a nevěra jen mezi dospělými (`role === 'osadnik'`). Děti nejsou nikdy součástí ničeho milostného ani cílem vraždy. Násilí bez krvavých detailů.
- Každý čin patří do skupiny (`SKUPINY`) a ta určuje barvu na tlačítku, ve zprávě i nad hlavou. Nový čin potřebuje text, ikonu, postoj a musí projít `test/ciny.mjs`.
- **Přehlednost:** co kdo dělá, je vidět i uvnitř domu. Barva a ikona tlačítka mají význam, každé kliknutí je vidět, návrh na první pohled říká kdo, proti komu a co se stane.
- **Srozumitelnost pro člověka, který hry nehraje:** běžná slova, na každé obrazovce jedno zřejmé tlačítko, podrobná nastavení sbalená. První kroky (`KROKY` v `js/app.js`) se splní samy tím, že je hráč udělá. Otazník vždycky poradí, co dál. Když čas zastaví karta, po jejím zavření se zase rozběhne (`test/cas.cjs`).
- **Úvod je plakát:** živá osada v podvečerním světle přes celou obrazovku, text rovnou na ní bez krabice, kamera pomalu pluje. Logo musí být vidět hned, ještě než se načte svět (`#start` v `index.html`). Načítací obrazovka (`js/nacitani.js`) je živá noční krajina s bránou: poutníci a zvířata chodí dovnitř i ven, klepnutí něco udělá, proužek ukazuje skutečně načtené soubory. Zmizí nejdřív 1,5 s po otevření, aby jen neproblikla, jinak se nikdy neprodlužuje. Když přibude soubor v `js/`, uprav `SOUBORU`.
- **Barvy ovládání:** tyrkys z brány v ikoně (`#4cc2b0`), kámen a kostěná bílá, ploché tvary. Žádná zlatá tlačítka, pergamen ani ozdobné kovové rámy, působí to královsky a středověce. Zlatá jen tam, kde něco znamená (jídlo, sen, radost).
- Kdo je na výpravě (`p.pryc`), není na mapě a nic se s ním doma nesmí dít.
- **Plynulost:** déšť, mlha, záře i barva světla přecházejí přes `jdiP` v `K.kresli`, nic se nepřepíná skokem (`test/pocasi.cjs`). Kamera se posouvá i po zlomcích pixelu přes `transform` plátna; krajinu a domy pro úvod předkreslí `K.priprav` po kouscích.
- **Hráčova postava** musí být vidět na první pohled: světlý obrys, kruh pod nohama, šipka a cedulka se jménem (`V.jaKruh`, `V.jaSipka`, `jaJmeno`).
- Dění mezi lidmi patří do `js/mezi.js`, texty do `js/texty8.js`. Romantika jen mezi dospělými, děti nejsou terčem násilí. Nové věci musí projít `test/mezi.mjs` a `test/prosby.mjs`.

<!-- společná pravidla: začátek (zdroj je qrust44/hrot tools/rules/shared.md; měnit tam a zkopírovat do všech projektů) -->
## Společná pravidla všech Hrotových projektů

Platí pro hrot.org, Sousto, Panev, Hraz, Kujon, Unruled i každý nový projekt (ne pro weby dělané pro jiné lidi).

- **Podpora:** kdekoli jsou vedle sebe možnosti podpory, je **Buy Me a Coffee vždy první**, Liberapay až za ním. Pořadí v okně podpory: Buy Me a Coffee (https://buymeacoffee.com/hrot), Liberapay (https://liberapay.com/qRust44/), Bitcoin, Lightning, Monero. Platí pro web, aplikace, rozšíření, texty do obchodů i výčty v textu.
- **Tlačítko podpory:** vždy „♥ Support me“ / „♥ Podpoř mě“ a okno „Support me“ / „Podpoř mě“, nikdy s názvem projektu („Support Hraz“, „Podpořit Sousto“ ne). Vzhled tlačítka zůstává podle projektu.
- **Texty v okně podpory** (všude stejné, jen název projektu se mění):
  - úvod: „{Projekt} is free, without ads or a subscription, and it stays that way. If it helps you, you can chip in. Thank you!“ / „{Projekt} je zdarma, bez reklam a předplatného, a tak to i zůstane. Jestli ti pomáhá, můžeš přispět. Díky!“ (u hry místo „If it helps you“ / „Jestli ti pomáhá“: „If you enjoy it“ / „Jestli tě baví“)
  - Buy Me a Coffee: „A one-off tip by card, in a couple of clicks.“ / „Jednorázové spropitné kartou, na pár kliknutí.“, tlačítko „☕ Buy me a coffee“ / „☕ Kup mi kafe“
  - Liberapay: „Pay by card. Liberapay is open source and takes no cut of its own.“ / „Platba kartou. Liberapay je open source a nebere si vlastní provizi.“, tlačítko „♥ Donate“ / „♥ Přispět“
  - Bitcoin: „On-chain, native SegWit address.“ / „Přímo na blockchainu (on-chain), nativní SegWit adresa.“
  - Lightning (BOLT12): „A reusable Lightning offer. Fast and cheap.“ / „Opakovaně použitelná platební nabídka (offer) přes Lightning. Rychlé a levné.“
  - Monero: „Private by default: amounts and addresses stay hidden.“ / „Soukromé už z principu: částky i adresy zůstanou skryté.“
  - kopírování: „Copy“ / „Kopírovat“
- **Adresy pro dary:** jediná veřejná on-chain Bitcoin adresa je `bc1q2ad3wgwvg7n7gvlhqsx9dcuwp743g20n052qwy`; žádná jiná (ani dřívější) se nikde nesmí objevit. Lightning nabídka (BOLT12, `lno1zrxq8pjw…`) a Monero adresa (`88o72i7Kh4nX…`) jsou ve všech projektech stejné jako na hrot.org.
- **Jazyky:** všechno je anglicky i česky. V přepínači jazyka je **angličtina vždy první** („English | Čeština“, „EN | CS“), češtinu zapne první spuštění podle jazyka telefonu nebo prohlížeče.
- **Značka Hraz:** rozšíření se jmenuje vždy „Hraz“ / „HRAZ“, nikdy „Hráz“ (ani česky). Slovo „hráz“ s diakritikou je jen podstatné jméno pro stavbu.
- **Patička výchozí stránky:** vlevo „Made by ★ Hrot and Claude“ (česky „Vytvořili ★ Hrot a Claude“) s pixelovou hvězdou `hrot-star.svg` a odkazem na hrot.org, uprostřed tlačítko podpory, vpravo verze a „Code on GitHub“ / „Kód na GitHubu“. Cokoli dalšího (soukromí, kontakt, zdroje dat) na řádku pod tím, menším písmem. Na mobilu a v úzkém panelu (třeba úvod Unruled) všechno pod sebou, zarovnané vlevo. Výjimka: hrot.org má vlastní patičku („Built by Hrot and Claude“, „Version …“ a odkazy, bez stavu).
- **Verze a stav:** v patičce je vždy **nejnovější verze**. **Stav se píše jen u toho, co ještě není vydané** („In development“ / „Ve vývoji“, „This version is on its way to the stores“ / „Tahle verze teprve míří do obchodů“); u vydaného jen „Version X.Y“ / „Verze X.Y“. Uvnitř aplikace nebo rozšíření (Nastavení, Přehled) je dole jen „Version X.Y.Z“ / „Verze X.Y.Z“, číslo z jednoho zdroje. Při každém vydání hned aktualizovat:
  - verzi v kódu: Sousto `VERSION` + `STATE` v `js/app.js`, Panev v `js/core.js` (prázdný `STATE` = vydáno); Kujon `VERSION` + `STATE` v `js/ui.js`; Hraz `manifest.base.json` → `node build.mjs` (píše `demo/version.js` i `version.json`), texty `state` v `index.html`; Unruled `package.json` a `version.json`; hrot.org `SITE_VER` v `symbol.js` (datum poslední změny),
  - cache service workeru (`sw.js`),
  - `version.json` v kořeni projektu (`version`, `state`: `live` / `in-store` / `store-pending` / `prep` / `in-development`, `updated` RRRR-MM-DD).
  - čísla, která o projektu píše hrot.org, jsou ve `version.json` v `facts` (Panev počet receptů, Sousto potraviny, jídla z řetězců a produkty, Hraz dřeva, dekorace a fáze, Unruled vlastnosti, skupiny, rysy a činnosti). Kontrola projektu hlídá, že sedí s kódem; když přibude recept, dřevo nebo činnost, oprav `facts` (Hraz je zapíše sám přes `node build.mjs`). Na hrot.org je pak přepíše stejná Action jako verze.
  Stránka hrot.org/projects.html čte `version.json` živě a GitHub Action v qrust44/hrot (`.github/workflows/versions.yml`) každé tři hodiny přepíše čísla i do HTML, takže tam není potřeba nic dělat ručně. Popisy novinek na hrot.org/web-development.html se ale píšou ručně. Nový projekt přidat na projects.html i web-development.html.
- **Změna patří vždy na oba weby:** při každé viditelné změně projektu (vzhled, barvy, ovládání, nová funkce) se ve stejném kroku, bez připomínání, upraví i **web projektu** (úvodní stránka, obrázky, ikony, `store/` snímky, případné další stránky) a **hrot.org** (snímky a logo v `assets/projects/<projekt>/`, popis na web-development.html, číslo na projects.html, zápis v changelog.html + `python3 tools/feed/make.py`, `V` v sw.js). Obojí commitnout a pushnout.
<!-- společná pravidla: konec -->
- **Jednoduché na první pohled:** okno nejdřív ukáže pár věcí, které se teď hodí, a pod nimi dlaždice s oddíly (`js/prehled.js`: `rozcestnik`, `zalozky`, `dlazdice`). Dlouhý seznam tlačítek do prvního pohledu nepatří. Spodní lišta má pět tlačítek: Já, Lidé, Stavět, Kronika, Nabídka. Nová věc jde do existujícího oddílu, ne vedle něj.
- **Společné plány** jsou v `js/plany.js`, nové kresby od 1.6 v `js/kresby4.js`, nové texty v `js/texty9.js`. Klíč v `NOVE…` nesmí přepsat starší klíč, hlídá to `test/texty.mjs`.
- Po každé změně oken pustit i `test/divoch.cjs` aspoň na čtyřech semínkách.
- **Jen pro počítač**, stejně jako Tertius. Telefon a tablet bez myši dostane místo hry lístek s odkazem (`oTelefon()` v `js/app.js`), kdo tam měl svět, může si ho uložit do souboru. Úzké okno na počítači hrát jde, nejužší zkoušené má 500 px. Ovládání je jen myš a klávesy, texty říkají „klikni“, ne „klepni“. Hlídá to `test/telefon.cjs`.
