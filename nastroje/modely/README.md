# Skládání modelů

Skripty, kterými vznikly soubory v `modely/`. Nic se tu nemodeluje od nuly: berou stažené volné sady (seznam v `modely/LICENCE.md`), skládají z nich domy, místa, věci a díly lidí, zjednoduší je a sjednotí barvy.

Potřebují Python 3.13 s balíčky `bpy`, `numpy`, `scipy` a `pillow`. Stažené sady se čekají ve složce `../vzory/` vedle této složky (cesty jsou na začátku `kit.py`, `lidi.py` a `textury.py`); do repozitáře nepatří, jsou velké.

    mkdir -p out
    python domy.py 0/2 & python domy.py 1/2 & wait      # totéž veci.py a priroda.py; s -r rychle, bez zastínění koutů
    python slozit.py                                    # modely/domy.bin, veci.bin, priroda.bin
    python textury.py out                               # vrstvy obrázku světa svet.webp + svet.json
    python lidi.py                                      # modely/lidi.bin, lidi.webp, lidi.json
