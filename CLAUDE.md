# Pravidla projektu Unruled

- **Název je vždy Unruled.**
- **Žádná propaganda.** Hra je neutrální pískoviště: nic neobhajuje, nemoralizuje, nehodnotí. Každý způsob soužití může uspět i selhat a texty popisují, co se stalo, ne co je správně.
- Hráč je obyvatel, ne vládce. Jediná výjimka je okno Zásahy, které to o sobě říká.
- **Angličtina je v nabídkách vždy první**, čeština druhá. Každý text je v obou jazycích, jména se neskloňují.
- Simulace nesmí sahat na DOM ani na `Math.random`; náhoda jen přes `rnd(s)`. Stav je čistý JSON a po načtení musí běžet úplně stejně.
- Podpora: „♥ Support me“ / „♥ Podpoř mě“, Buy Me a Coffee vždy první. V patičce „Made by Hrot and Claude“, verze, stav a odkaz na GitHub.
- Při změně souborů zvednout verzi (viz README) a spustit `npm test`.
- **Vzhled:** temné, ručně kreslené pixely, tmavé obrysy, v noci svítí jen okna, ohně a pár podivností. Krajina je pestrá: louka, vřesoviště, lávová pole, horké prameny, mokřad, rudé skály, duny, světélkující les. Míchají se různé doby i divné věci (srub vedle vagonu, skleník, větrná turbína, kostra obra, stroj v zemi), středověk je jen jedna z přísad. Nic přeslazeného. Žádná skutečná vlajka ani státní symboly.
- Nové kresby patří do `js/kresby.js`.
- Logo (`nastroje/logo.py`) a ikona (`nastroje/ikony.py`) se kreslí skriptem, ručně se neupravují. Nápis je z tmavého broušeného kamene na světlém podkladu: ne zlatý, ne královský, ne oprýskaný. Ikona zůstává hrubá, mřížka 32×32 s velkými plochami.
