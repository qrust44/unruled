# Pravidla projektu Unruled

- **Název je vždy Unruled.**
- **Žádná propaganda.** Hra je neutrální pískoviště: nic neobhajuje, nemoralizuje, nehodnotí. Každý způsob soužití může uspět i selhat a texty popisují, co se stalo, ne co je správně.
- Hráč je obyvatel, ne vládce. Jediná výjimka je okno Zásahy, které to o sobě říká.
- **Angličtina je v nabídkách vždy první**, čeština druhá. Každý text je v obou jazycích, jména se neskloňují.
- Simulace nesmí sahat na DOM ani na `Math.random`; náhoda jen přes `rnd(s)`. Stav je čistý JSON a po načtení musí běžet úplně stejně.
- Podpora: „♥ Support me“ / „♥ Podpoř mě“, Buy Me a Coffee vždy první. V patičce „Made by Hrot and Claude“, verze, stav a odkaz na GitHub.
- Při změně souborů zvednout verzi (viz README) a spustit `npm test`.
- **Vzhled:** temné, ručně kreslené pixely, tmavé obrysy, v noci svítí jen okna, ohně a pár podivností. Krajina je pestrá: louka, vřesoviště, lávová pole, horké prameny, mokřad, rudé skály, duny, světélkující les. Míchají se různé doby i divné věci (srub vedle vagonu, skleník, větrná turbína, kostra obra, stroj v zemi), středověk je jen jedna z přísad. Nic přeslazeného. Žádná skutečná vlajka ani státní symboly.
- Nové kresby patří do `js/kresby3.js`, malé ikony do `js/ikony.js`, živé kreslení do `js/zive.js`, seznamy všeho, z čeho se dá vybírat, do `js/veci.js`, nové děje do `js/osudy.js`, nové texty do `js/texty4.js`, vlastnosti, rysy, činy, stavy, reakce a příhody do `nastroje/zdroj/*.txt` (pak spustit `python3 nastroje/zdroj/gen.py`; `js/povahy2.js` a `js/texty5.js` se ručně neupravují).
- Pravidla hry popisují jen vlastní text, žádné zdroje ani odkazy na výzkum.
- Každá nová věc musí projít `test/extremy.mjs` (krajní světy, všechno naráz, nesmyslné vstupy, uložení uprostřed děje).
- Co hráč upravuje nebo s kým jedná, zůstává při posouvání vidět: náhled vedle voleb, jméno a zprávy v pevném záhlaví okna.
- Logo (`nastroje/logo.py`) a ikona (`nastroje/ikony.py`) se kreslí skriptem, ručně se neupravují. Nápis je z broušeného šedozeleného kamene rovnou na tmavém panelu, nikdy na světlém pruhu: ne zlatý, ne královský, ne oprýskaný. Ikona je konečná: trojúhelníková kamenná brána s tyrkysovým vírem, stojí v trávě bez kamene dole, má volný okraj a žádné částice.
- **Svět nemá jiná pravidla než ta nastavená.** Rok má 100 dní. Lidem se nic nezakazuje: nevěra, násilí i práce dětí se stát můžou a nemusí. Majetek existuje, ale nikdo ho nemusí respektovat. Duševní vlastnictví není. Instituce vznikají samy a jejich lidé jsou lidé jako ostatní.
- Peníze jako mechanika ve hře nejsou.
- Vztahy, námluvy a nevěra jen mezi dospělými (`role === 'osadnik'`). Děti nejsou nikdy součástí ničeho milostného ani cílem vraždy. Násilí bez krvavých detailů.
- Každý čin patří do skupiny (`SKUPINY`) a ta určuje barvu na tlačítku, ve zprávě i nad hlavou. Nový čin potřebuje text, ikonu, postoj a musí projít `test/ciny.mjs`.
- **Přehlednost:** co kdo dělá, je vidět i uvnitř domu. Barva a ikona tlačítka mají význam, každé kliknutí je vidět, návrh na první pohled říká kdo, proti komu a co se stane.
