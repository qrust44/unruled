# Z čitelných zdrojů v téhle složce vyrobí js/povahy2.js (data) a js/texty5.js (texty). Spouští se: python3 nastroje/zdroj/gen.py
import re, json, sys, os
D = os.path.dirname(os.path.abspath(__file__)); J = os.path.join(D, '../../js/'); chyby = []
def cti(f): return [l.rstrip('\n') for l in open(os.path.join(D, f), encoding='utf8') if l.strip() and not l.startswith('# ')]
q = lambda x: json.dumps(x, ensure_ascii=False)
def js(o): return '{ ' + ', '.join((k if re.match(r'^[A-Za-z_]\w*$', k) else q(k)) + ': ' + (js(v) if isinstance(v, dict) else q(v)) for k, v in o.items()) + ' }'
def blok(o, n=6):
    L = list(o.items()); return '{\n' + '\n'.join('  ' + js(dict(L[i:i + n]))[2:-2] + ',' for i in range(0, len(L), n)) + '\n}'
cin, cinT = {}, {}
for l in cti('ciny.txt') + cti('ciny2.txt') + cti('ciny3.txt'):
    p = [x.strip() for x in l.split('§')]
    if len(p) != 4: chyby.append('řádek ' + l[:60]); continue
    if p[0] in cin: chyby.append('dvakrát ' + p[0])
    cin[p[0]] = re.sub(r'\s+', ' ', p[1]); cinT[p[0]] = [p[2], p[3]]
    d = 'd' in cin[p[0]].split(' ')[1]
    if p[2].count('|') != (2 if d else 1) or p[3].count('|') != 1 or ('{y}' in p[3]) != d: chyby.append('text činu ' + p[0])
S, sek = {}, None
for l in cti('ostatni.txt'):
    if l.startswith('## '): sek = l[3:]; S[sek] = []
    else: S[sek].append([x.strip() for x in l.split('§')])
T = {}; dva = lambda s, a, b: {r[0]: [r[a], r[b]] for r in S[s]}
atr = {}
for g, k, *_ in S['ATR']: atr.setdefault(g, []).append(k)
T['at_'] = {r[1]: [r[2], r[3]] for r in S['ATR']}; T['as_'] = {'navyky': ['Návyky', 'Habits'], 'nitro': ['Nitro', 'Inner self']}
T['ry_'] = dva('RYSY', 2, 3); T['po_'] = dva('CITY', 2, 3); T['pr1_'] = dva('CITY', 4, 5); T['ve_'] = dva('VECI', 3, 4); T['sn_'] = dva('SNY', 1, 2); T['pt_'] = dva('POUTA', 2, 3); T['pa_'] = dva('PARTY', 2, 3)
T['prez_'] = dva('PREZ', 1, 2); T['cs_'] = dva('SKUP', 2, 3); T['na_'] = dva('NAZORY', 1, 2); T['naA_'] = dva('NAZORY', 3, 4); T['naB_'] = dva('NAZORY', 5, 6); T['bo_'] = dva('STRACHY', 1, 2)
N = {'st_': dva('STAVY', 3, 4), 'lib_': dva('LIB', 2, 3), 're_': dva('REAKCE', 4, 5), 'pov_': dva('POVEST', 1, 2)}
# příhody
pr, pt = {}, {}; L = cti('prihody.txt') + cti('prihody2.txt'); i = 0
while i < len(L):
    assert L[i][0] == '@', L[i]; k, *h = L[i][1:].split(' '); assert len(h) == 5, L[i]
    if k in pr: chyby.append('příhoda dvakrát ' + k)
    cs, en = L[i + 1].split('|'), L[i + 2].split('|'); assert len(cs) == len(en) == 2, L[i]; i += 3; O, Vc, Ve = [' '.join(h)], [], []
    while i < len(L) and L[i][0] == '+':
        d, a, b = L[i][2:].strip(), L[i + 1].split('>'), L[i + 2].split('>'); s = int(re.search(r' (\d+)\|', d).group(1)); n = 2 if s >= 100 else 3
        if len(a) != n or len(b) != n or d.count('|') != n - 1: chyby.append(f'volba {k}: {a[0]} {s} {len(a)} {len(b)} {d.count("|")}')
        O.append(d); Vc.append('>'.join(a)); Ve.append('>'.join(b)); i += 3
    pr[k] = O; pt[k] = [re.sub(r'\{(\w):([^/}]*)/([^}]*)\}', r'{\1:\2|\3}', '¦'.join(z)) for z in (cs + Vc, en + Ve)]
# rod: „m|f“ v češtině bez složených závorek znamená tvar podle osoby
def rod(o): return {k: ([('{x:%s|%s}' % tuple(a.split('|'))) if '|' in a and '{' not in a else a, b]) for k, (a, b) in o.items()}
for g in ('ry_', 'pr1_', 'sn_', 'po_'): T[g] = rod(T[g])
dat = f"""// Unruled – druhá půlka povah a činů. Soubor vyrábí nastroje/zdroj/gen.py z textových zdrojů vedle něj, ručně se neupravuje.
export const ATR_SK2 = {js(atr)};
export const RYSY2 = {blok({r[0]: r[1] for r in S['RYSY']})};
export const PROTI2 = {q(' '.join(r[0] for r in S['RYSY']))};
export const CITY2 = {blok({r[0]: r[1].split(' ') for r in S['CITY']})};
export const VECI2 = {blok({r[0]: r[1] for r in S['VECI']})}, VEC_IK2 = {blok({r[0]: r[2] for r in S['VECI']}, 10)};
export const SNY2 = {q([r[0] for r in S['SNY']])}, NAZORY2 = {q([r[0] for r in S['NAZORY']])}, STRACHY2 = {q([r[0] for r in S['STRACHY']])};
export const POUTA2 = {js({r[0]: r[1].split(' ') for r in S['POUTA']})};
export const PARTY2 = {js({r[0]: r[1].split(' ') for r in S['PARTY']})};
export const SKUPINY2 = {js({r[0]: r[1].split(' ') for r in S['SKUP']})};
// Dočasný stav: ikona, barva, kolik dní trvá | co na tu dobu mění.
export const STAVY = {blok({r[0]: r[1] + '|' + r[2] for r in S['STAVY']}, 4)};
// Libůstka: co má člověk ve zvyku dělat častěji než ostatní.
export const LIB = {blok({r[0]: r[1] for r in S['LIB']}, 10)};
// Reakce: na které pocity, k = i děti, n = jen mezi dospělými, ikona | vlastnosti | jak se změní vztah reagujícího a toho druhého.
export const REAKCE = {blok({r[0]: '|'.join(r[1:4]) for r in S['REAKCE']}, 4)};
export const CINY2 = {blok(cin, 6)};
// Příhody: "k děti i dospělí / d dospělí, s kým, podmínka (* = jen jako pokračování), ikona, barva", pak volby "vlastnosti šance|když vyjde|když ne".
export const PRIHODY = {blok(pr, 1)};
"""
open(J + 'povahy2.js', 'w', encoding='utf8').write(dat)
o = f"""// Unruled – texty k js/povahy2.js. Vyrábí nastroje/zdroj/gen.py, ručně se neupravuje.
export const CIN5 = {blok(cinT, 5)};
// Příhoda: nadpis¦co se děje¦volba>vyšlo to>nevyšlo to¦…
export const PRIH5 = {blok(pt, 1)};
export const PRIDEJ5 = {{
{chr(10).join('  ' + g + ': ' + js(v) + ',' for g, v in T.items())}
}};
export const NOVE5 = {{
{chr(10).join('  ' + g + ': ' + js(v) + ',' for g, v in N.items())}
}};
"""
open(J + 'texty5.js', 'w', encoding='utf8').write(o)
# zápletky: příběhy mezi dvěma nebo třemi lidmi, které se větví podle povah
ATRY = {g for r in S['ATR'] for g in [r[1]]} | set(re.findall(r"'(\w+)'", re.search(r'ATR_SK = \{(.*?)\}', open(J + 'povahy.js', encoding='utf8').read()).group(1)))
Z, ZT, k, L = {}, {}, None, cti('zapletky.txt'); i = 0
while i < len(L):
    l = L[i]
    if l[0] == '@':
        k, h = l[1:].split(' ', 1); h = h.split(' '); Z[k] = [' '.join(h[:4]) + '|' + ' '.join(h[4:])]; a, b = L[i + 1].split(' § '); ZT[k] = [a, b]; n3 = h[1] == '3'; i += 2
    elif l[0] == '=':
        f, dn, *e = l[1:].split(' '); cs, en = L[i + 1], L[i + 2]; ZT[k + '.' + f] = [cs, en]; i += 3; V = []
        if not n3 and '{z' in cs + en: chyby.append(f'zápletka {k}.{f}: třetí člověk')
        while i < len(L) and L[i][0] == '>':
            c, z, vh, *at = L[i][2:].split(' '); i += 1
            for w in at:
                m = re.match(r'^-?([xyz])\.(\w+)$', w)
                if not m or m.group(2) not in ATRY or m.group(1) == 'z' and not n3: chyby.append(f'zápletka {k}.{f}: {w}')
            if z not in '+-0' or not vh.isdigit(): chyby.append(f'zápletka {k}.{f}: {c}')
            V.append('>' + ' '.join([c, z, vh, *at]))
        if (dn == '0') != (not V): chyby.append(f'zápletka {k}.{f}: konec')
        Z[k].append('|'.join([f + ' ' + dn, ' '.join(e), *V]))
    else: chyby.append('zápletka ' + l); i += 1
for k, F in Z.items():
    J2 = {x.split(' ')[0] for x in F[1:]}; C = {v.split(' ')[0] for x in F[1:] for v in x.split('|>')[1:]}
    if C - J2 or J2 - C - {'start'}: chyby.append(f'zápletka {k}: nesedí {C ^ J2 - {"start"}}')
open(J + 'zapletky2.js', 'w', encoding='utf8').write(f"""// Unruled – zápletky: data a texty. Vyrábí nastroje/zdroj/gen.py ze zapletky.txt, ručně se neupravuje.
// První řádek: "k děti i dospělí / d dospělí, kolik lidí, ikona, barva|podmínky". Další: "krok dní|účinky|>kam ráz váha vlastnosti".
export const ZAPLETKY = {blok(Z, 1)};
export const ZAPT = {blok(ZT, 1)};
""")
print(len(Z), 'zápletek', sum(len(x) - 1 for x in Z.values()), 'kroků')
print(*chyby, sep='\n'); print(len(cin), 'činů', len(pr), 'příhod', {k: len(v) for k, v in S.items()}); sys.exit(1 if chyby else 0)
