// Unruled – seznamy všeho, co se dá postavit, chovat, najít, domluvit a spustit od verze 0.8. Jen data, nic nedovážejí.
export const STAVBY2 = { vcelin: { w: 2, h: 2, drevo: 7, prace: 5 }, sadky: { w: 3, h: 2, drevo: 9, prace: 7 }, pila: { w: 3, h: 2, drevo: 10, prace: 8 }, skola: { w: 3, h: 2, drevo: 12, prace: 8 }, knihovna: { w: 3, h: 2, drevo: 13, prace: 9 }, divadlo: { w: 4, h: 2, drevo: 15, prace: 10 }, arena: { w: 4, h: 2, drevo: 10, prace: 7 }, palirna: { w: 2, h: 2, drevo: 8, prace: 6 }, herna: { w: 3, h: 2, drevo: 11, prace: 7 }, laborator: { w: 3, h: 2, drevo: 14, prace: 9 }, tiskarna: { w: 3, h: 2, drevo: 12, prace: 8 }, svatyne: { w: 2, h: 2, drevo: 9, prace: 7 }, majak: { w: 2, h: 2, drevo: 15, prace: 10 }, bunkr: { w: 2, h: 2, drevo: 13, prace: 10 }, brana: { w: 3, h: 2, drevo: 18, prace: 12 } };
export const BUDOVY2 = Object.keys(STAVBY2);
export const DEKO2 = { totem: 4, zvon: 5, trampolina: 3, plamenak: 1, budka: 4, dalekohled: 4, kolotoc: 7, balon: 6, sachy: 2, snehulak: 1, delo: 6, akvarium: 5 };
// Drobnosti, které se dají použít, jednou denně každá.
export const POUZIT = ['zvon', 'delo', 'dalekohled', 'trampolina', 'kolotoc', 'houpacka', 'sachy', 'budka', 'balon'];
export const ZVER2 = { prase: { cena: 11, dava: .2, maso: 14, pase: 0 }, kun: { cena: 20, dava: -.2, maso: 8, pase: 2 }, kocka: { cena: 5, dava: -.1, maso: 0, pase: 0 }, husa: { cena: 8, dava: .35, maso: 3, pase: 0 }, pstros: { cena: 16, dava: .8, maso: 8, pase: 1 }, zelva: { cena: 13, dava: 0, maso: 0, pase: 1 }, mamut: { cena: 34, dava: 2.6, maso: 26, pase: 4 }, drak: { cena: 40, dava: -.5, maso: 0, pase: 0 } };
export const HLIDA = ['pes', 'husa', 'drak'], JEZDI = ['kun', 'pstros'], CIZI = ['vlk', 'stroj', 'duch'];
export const DIVY2 = { ponorka: [5, 2], raketa: [3, 2], ruka: [3, 2], pyramida: [5, 2], dvere: [2, 1], hodiny: [2, 2], ufo: [4, 2], chapadla: [4, 2] };
export const DOMA2 = { ponorka: 6, raketa: 5, ruka: 2, pyramida: 6, dvere: 7, hodiny: 1, ufo: 0, chapadla: 4 };
export const DOHODY2 = ['hrnec', 'spolek', 'svatek', 'nacelnik', 'losy', 'barva', 'mir'];
export const ZASAHY2 = ['rybyDest', 'mraz', 'zatmeni', 'kobylky', 'tornado', 'holiny', 'prales', 'stado', 'ufo', 'duchove', 'poklad', 'rovnym', 'vseJednomu', 'laska', 'nenavist', 'zapomneni', 'prohoz', 'klon', 'omlazeni', 'staroba', 'miminka', 'stehovani', 'prevleky', 'bezDohod'];
// Kolik má která volba světa možností (poslední platné číslo).
export const ROZSAH = { povahy: 4, duvera: 4, voda: 4, sila: 4, pocatek: 4, kraj: 8, rok: 3, zivly: 2, vek: 2, zasoby: 2, tma: 2, obyv: 2 };
// Kolik je čeho v podobě postavy: [kolik mohou mít ostatní, kolik si vybere hráč]
export const PODOBA = { plet: [6, 10], uces: [14, 14], vlasy: [14, 14], saty: [20, 20], kalhoty: [12, 12], klobouk: [26, 26], vousy: [8, 8], strecha: [12, 12], sukne: [4, 4], hlava: [11, 11], dopl: [13, 13], vzor: [8, 8] };
export const VLOHY = ['nic', 'sila', 'rec', 'nohy', 'zahrada', 'prsty', 'rybar', 'bohac', 'poutnik', 'zver'];
// Připravené světy: co se liší od běžného nastavení. Texty jsou v texty2.js pod stejným pořadím.
export const SVETY = [{}, { pocatek: 4, povahy: 4, duvera: 0 }, { pocatek: 3, povahy: 3, duvera: 4 }, { rok: 2, pocatek: 2, zasoby: 2 }, { kraj: 3, voda: 3, zivly: 2 }, { obyv: 2, pocatek: 3, tma: 1, kraj: 8 }, { voda: 4, kraj: 5, pocatek: 2 }, { rok: 1, zivly: 0, vek: 2, zasoby: 2 }, { zasoby: 0, voda: 3, pocatek: 3, kraj: 7 }, { rok: 3, zivly: 2, obyv: 2, povahy: 1, sila: 4, pocatek: 3 }];
export const BARVY_KRAJE = 8, STETCE = ['trava', 'voda', 'skala', 'les', 'holina', 'kraj0', 'kraj1', 'kraj2', 'kraj3', 'kraj4', 'kraj5', 'kraj6', 'kraj7'];
export const VLASTNOSTI = ['ch', 'po', 'od', 'dr', 'si', 'vi'], KOUZLA = ['nasyt', 'vyhladov', 'uzdrav', 'omladni', 'zestarni', 'zdvoj', 'podoba', 'teleport', 'vtel', 'zmiz'];
