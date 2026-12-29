# Pravidla projektu Unruled

- **Název je vždy Unruled.** Od verze 2.0 je to úplně nová hra: trojrozměrná krajina místo pixelů, od 2.1 celá z papíru, málo věcí na začátku, hlavní jsou rozhovory a objevování. Stará hra (do 1.8) je jen v historii gitu.
- **Žádná propaganda.** Hra je neutrální: nic neobhajuje, nemoralizuje, nehodnotí. Texty popisují, co se stalo, ne co je správně. Hráč je obyvatel, ne vládce.
- **Zasazení:** inspirace středověkým Islandem (drnové domy, ohniště, ovce, lodě, láva, horké prameny). Žádná skutečná vlajka, znak ani jméno země.
- **Málo věcí, postupně víc.** Na začátku jen pár lidí, pár domů a pár možností. Další se odemykají tím, že hráč něco najde nebo zažije. Podivné věci (lidé odnikud, krystaly, vagon, houby, kopule, vznášející se věc) přicházejí až s postupem (`DIVNE` a `postup` v `js/sim.js`), objeví se samy od sebe a hra napíše „Odemčeno: …“.
- **Brána je jen znak hry** (ikona, načítání). Ve světě nestojí, nic z ní nevychází a v textech se o ní nepíše.
- **Klid:** žádná okna, která vyskakují sama každou chvíli. Příběh soused jen nabídne (značka nad hlavou), hráč si pro něj přijde.
- **Angličtina je v nabídkách vždy první**, čeština druhá. Každý text je `[anglicky, česky]`. Jména jsou mezinárodní a neskloňují se, čeština se vyhýbá rodu (žádné „(a)“ ani minulé časy s rodem u jmen).
- Simulace nesmí sahat na DOM ani na `Math.random`; náhoda jen přes `rnd(s)`. Stav je čistý JSON a po načtení musí běžet úplně stejně. Poškozený svět se při načtení opraví nebo odmítne (`srovnej` v `js/sim.js`).
- Vztahy a námluvy jen mezi dospělými. Děti nikdy nejsou součástí ničeho milostného ani terčem násilí dospělých. Násilí bez krvavých detailů, alkohol jen dospělí.
- Peníze jako mechanika ve hře nejsou, duševní vlastnictví také ne.
- **Vzhled světa: papír.** Hlavní identita hry, ve směru Paper Mario: krajina z vystřižených vrstev se světlou hranou a stínem, ploché postavy, stromy a zvířata s okrajem papíru, v prostoru, který se dá otáčet. Kam hráč nedošel, je prázdný papír s tužkou, a když tam dojde, opravdu se vybarví (tahy se šíří od něj, nikdy naráz). Tvary musí sedět a být dotažené, ne neohrabaná vystřihovánka. Nic nesmí blikat (žádné plochy přes sebe ve stejné rovině) ani být rozmazané (na obyčejné obrazovce rozlišení neklesá pod 80 %).
- **Ovládání je hlavně klávesnice**, myš je navíc: WASD, Shift běh, mezerník skok, E na věc před sebou (popisek nad ní říká, co se stane), I C B M J L okna, Esc. Každé okno, nabídka i rozhovor jde projít klávesami. Když se stojí nebo mluví, postava nešlape na místě. Hlídá `test/ovladani.cjs`.
- **Postup:** dech, dovednosti, výbava (mačky otevřou hory), truhly s listy deníku a milníky (`js/postup.js`). Milníky nic nenařizují. Svět má čtyři druhy krajiny a tři velikosti, velikost je vždy ve stavu (`s.n`), nikdy pevné číslo.
- **Vzhled ovládání:** tištěná kniha. Papír (`#ebe1ca`), inkoust (`#17181c`), jediná hlavní barva borová zelená (`#2b5a43`), vínová (`#97304a`) jen pro zlé zprávy, hlad a srdce podpory. Obrys oken je tažený od ruky (`.arch` a filtr `#hrub`). **Nikdy:** zaoblené šedé panely, stíny a záře, průhledné tmavé karty, oranžová, tyrkysová ani zlatá tlačítka, řady ikon místo slov. Tlačítko je slovo, zářezy místo proužků, obloha místo hodin.
- **Logo** (`nastroje/logo.py`) je obrázek: písmena stojí v ranní krajině a zarůstá je tráva. Ne komiks (barevný stín a tlustý obrys), ne holé písmo, ne elfské ani královské. **Ikona** (`nastroje/brana.mjs`, `nastroje/ikony.cjs`): kamenná brána v louce, venku ráno, uvnitř noc, celá a s volným okrajem, bez víru a drobných ozdob. Obojí kreslí skript, ručně se neupravuje.
- **Jen pro počítač.** Telefon a tablet bez myši dostane lístek s odkazem, hlídá `test/telefon.cjs`. Nejužší zkoušené okno má 500 px.
- Srozumitelnost pro člověka, který hry nehraje: běžná slova, na každé obrazovce jedno zřejmé tlačítko, vlevo nahoře vždy rada, co dál (`rada` v `js/app.js`).
- Když přibude soubor v `js/`, patří do `CORE` v `sw.js` a do počtu `SOUBORU` v `js/nacitani.js` (hlídá `nastroje/kontrola.mjs`).
- Při změně zvednout verzi (viz README) a spustit `npm test`. Po změně oken a stylů `test/rozvrzeni.cjs` ve dvanácti velikostech (`z0` až `z11`, jdou souběžně) v Chromiu i ve WebKitu a `test/divoch.cjs` aspoň na čtyřech semínkách.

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
