"""Ikony Unruled: trojúhelníková kamenná brána s tyrkysovým vírem v černém lese. Velké ikony mají mřížku 64×64, nejmenší 32×32.  python3 nastroje/ikony.py   (potřebuje Pillow)"""
import math, os
from PIL import Image
K = os.path.join(os.path.dirname(__file__), '..', 'icons')
hs = lambda x, y, z=0: ((int(x) * 374761393 + int(y) * 668265263 + z * 974634577 ^ 0x5bd1e995) * 1274126177 >> 13 & 1023) / 1023
B4 = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))  # rastr pro přechody
VIR = ['#0a1f27', '#0e2b33', '#14505a', '#1f8a8a', '#45c9b4', '#8fe6cc', '#e2fbea']
RUNY = {0: '101/111/101', 1: '110/011/110', 2: '010/111/010', 3: '111/001/111'}
def znak(N=64, jen=False, faze=0):
    P = {}; u = N / 32; cx = (N - 1) / 2; jemne = N > 32
    def R(c, x, y, w=1, h=1):
        for a in range(int(x), int(x + w)):
            for b in range(int(y), int(y + h)):
                if 0 <= a < N and 0 <= b < N: P[a, b] = c
    hz = int(23.5 * u)
    for y in range(N):
        for x in range(N): R('#2d4038' if (22 - y / u) / 22 * -9 + 13 - abs(x - cx) / u * .3 > B4[y % 4][x % 4] else '#1a2621', x, y)
    for s, v in ((1, 13), (6, 17), (26, 12), (31, 16), (22, 18), (11, 19)):  # hradba černých smrků
        for y in range(int(v * u), hz + 1):
            for x in range(N):
                if abs(x - s * u) <= (y / u - v) * .32 * u + ((y - v * u) % (3 * u)) * .5: R('#0f1613', x, y)
    for y in range(hz, N):
        for x in range(N): R('#2b3a24' if hs(x // (2 * u), y // u) > .35 else '#1f2b1c', x, y)
    def stred():  # celý obraz kousek níž: dole zbývá jen o trochu víc místa než nahoře
        o = 2 if jemne else 1; return {(x, y): P[x, y - o] if y >= o else pozadi[x, y - o + 4] for x in range(N) for y in range(N)}
    pozadi = dict(P)
    if jen: return stred()
    T0, pata, sir, sp = 3.5 * u, (25.5 if not jemne else 25.6) * u, 3.9 * u, .5  # vrchol, pata, šířka kamene, sklon
    for y in range(int(T0), int(pata)):
        s = (y - T0) * sp + (1.6 if jemne else 1)
        for x in range(N):
            d = abs(x - cx); k = s - d; leva = x < cx  # k = vzdálenost dovnitř od vnější hrany
            if k < -1 : continue
            if k < 0: R('#0f1412', x, y); continue
            if k < sir:
                # kvádry kolmo k rameni
                pod = (y - T0) + (sir - k) * .5; ka = int(pod // (4.6 * u)); sp0 = pod % (4.6 * u) < (1 if jemne else .9)
                t = .82 if leva and k < 1.3 * u else .5 if leva else .3 if k < 1 * u else .12
                t += (hs(ka, 3 if leva else 8) - .5) * .28 + ((hs(x // 2, y // 2, 4) - .5) * .22 if jemne else 0)
                c = '#a9ada2' if t > .86 else '#8b9087' if t > .62 else '#6c726c' if t > .32 else '#4d5450' if t > .08 else '#3a413e'
                if jemne:
                    if k > sir - 1.2: c = '#2f3633' if leva else '#5f6a66'
                    if hs(x // 3, y // 2, 11) > .8 and y > 26 and (k < 2.6 or pod % (4.6 * u) < 3): c = '#5d7538' if leva else '#3f5230'
                    if hs(x, y, 5) > .965: c = '#2a302f'
                if sp0 and y > 5 * u: c = '#1f2624'
                R(c, x, y)
            elif k < sir + (2 if jemne else 1): R('#0f1412', x, y)
            else:
                X, Y = (x - cx) / u, (y - 19.2 * u) / u / 1.15; r = math.hypot(X, Y); a = math.atan2(Y, X)
                v = (math.sin(a * 3 + r * .95 - faze) * .5 + .5) * .72 + max(0, 1 - r / 5) * .62 - (.16 if k < sir + 4 * u and jemne else 0)
                if jemne: v += (hs(x, y, 9) - .5) * .1
                R(VIR[min(6, max(0, int(v * 6.6)))], x, y)
    if jemne:
        for q in range(6): R('#0f1412', 30 - q // 2, 6 + q, 4 + q // 2 * 2, 1)  # vrcholový kámen
        for q in range(5): R('#c3c6b8' if q < 2 else '#a9ada2', 31 - q // 2, 7 + q, 1 + q // 2, 1); R('#6c726c', 32, 7 + q, 1 + q // 2, 1)
        for i, (y, st) in enumerate(((20, 0), (30, 1), (41, 2), (24, 3), (35, 0), (44, 1))):  # svítící znaky na kamenech
            leva = i < 3; s = (y - T0) * sp + 1.6; x0 = int(cx - s + 3.2) if leva else int(cx + s - 5.8)
            for b, ra in enumerate(RUNY[st].split('/')):
                for a, z in enumerate(ra):
                    if z == '1': R('#8fe6cc' if leva else '#45c9b4', x0 + a - (b * .5 if leva else -b * .5), y + b)
        for x in range(8, 56):  # ramena stojí v trávě, vír sahá až k zemi a jen pár stébel zasahuje před něj
            d = abs(x - cx)
            if d >= 25: continue
            if d < 13:
                if hs(x, 7) > .72: R('#1d5a4c', x, 50 - int(hs(x, 8) * 2.5), 1, 3)
                continue
            v = 1 + int(hs(x, 3) * 4)
            for e in range(v): R('#5d7538' if e == v - 1 and x < cx else '#3f5230', x, 50 - e)
            R('#2b3a24', x, 51)
    for y in range(int(25.5 * u) + (1 if jemne else 0), N):  # světlo padá ven na zem
        for x in range(N):
            v = 17 - abs(x - cx) / u * 1.35 - (y / u - 25.5) * 1.6 + 3 + 1.6 * math.sin(faze)
            if v * .8 > B4[y % 4][x % 4] + 1: R('#5fae72' if v > 15 and hs(x, y // 2, 6) > .5 else '#3f7a55' if v > 10 else '#2f5a40', x, y)
            if jemne and y > 53 and hs(x, y, 14) > .955: R('#8fd6a0' if v > 9 else '#4d6b38', x, y - 1, 1, 2)
    return stred()
def obr(P, N):
    im = Image.new('RGB', (N, N)); [im.putpixel(k, tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))) for k, c in P.items()]; return im
svg = lambda P, N: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" shape-rendering="crispEdges">' + ''.join(f'<path fill="{c}" d="' + ''.join(f'M{x} {y}h1v1h-1z' for (x, y), d in sorted(P.items(), key=lambda e: (e[0][1], e[0][0])) if d == c) + '"/>' for c in sorted(set(P.values()))) + '</svg>'
if __name__ == '__main__':
    os.makedirs(K, exist_ok=True); male, velke = znak(32), znak(64); im = obr(velke, 64)
    obr(male, 32).save(f'{K}/favicon-32.png', optimize=True)
    for n, j in ((64, 'favicon-64'), (192, 'icon-192'), (512, 'icon-512')): im.resize((n, n), Image.NEAREST).save(f'{K}/{j}.png', optimize=True)
    poz = obr(znak(64, True), 64)
    def okraj(n, k):  # širší okraj: pozadí pokračuje, brána zůstane celá uprostřed
        v = Image.new('RGB', (n, n), '#1a2621'); a = (n - 64 * k) // 2; m = poz.resize((64 * k, 64 * k), Image.NEAREST); [v.paste(m, (a + q * 64 * k, a)) for q in (-1, 1)]; v.paste(im.resize((64 * k, 64 * k), Image.NEAREST), (a, a)); v.paste('#1f2b1c', (0, a + 64 * k, n, n)); return v
    im.resize((192, 192), Image.NEAREST).crop((6, 6, 186, 186)).save(f'{K}/apple-touch-icon.png', optimize=True); okraj(512, 6).save(f'{K}/maskable-512.png', optimize=True)
    open(f'{K}/favicon.svg', 'w').write(svg(male, 32))
    # Načítací obrazovka: noční krajina přes celou šířku, brána s točícím se vírem (12 snímků), oheň a kytky. Postavy dělá nacitani.cjs.
    hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)); W, H, HZ = 384, 128, 84; kr = Image.new('RGB', (W, H), '#121815'); q = lambda x, y, c: 0 <= x < W and 0 <= y < H and kr.putpixel((int(x), int(y)), hx(c))
    for y in range(HZ):  # nebe: záře nad branou, hvězdy
        for x in range(W):
            v = 13 - math.hypot((x - 191.5) / 150, (HZ - y) / 78) * 15; b = B4[y % 4][x % 4]
            if v > b + 5: q(x, y, '#2a4742')
            elif v + 5 > b: q(x, y, '#1b2a27')
            if hs(x, y, 21) > .9965 and y < 60: q(x, y, '#c3c6b8' if hs(x, y, 22) > .5 else '#5f7a76')
    for x, v in [(int(6 + i * 15 + hs(i, 1, 31) * 9), 14 + hs(i, 2, 31) * 20) for i in range(26)]:  # vzdálený les
        for y in range(int(HZ - v), HZ):
            for a in range(-12, 13):
                if abs(a) <= (y - HZ + v) * .27 + ((y - HZ + v) % 5) * .4: q(x + a, y, '#16231f')
    def obd(c, x, y, w, h): [q(a, b, c) for a in range(x, x + w) for b in range(y, y + h)]
    T, O = '#0c1110', '#ffd06e'  # siluety osady: domek, maják, raketa, jurta, mlýn
    for x in (118, 262): [obd(T, x - e, 62 + e, 2 + 2 * e, 1) for e in range(11)]; obd(T, x - 8, 72, 18, 13); obd(O, x - 4, 76, 3, 3); obd(O, x + 3, 76, 3, 3); obd(T, x + 5, 60, 3, 8)
    obd(T, 146, 46, 7, 39); obd(T, 144, 44, 11, 2); obd(O, 147, 39, 5, 5); [obd(T, 146 + e, 38 - e, 7 - 2 * e, 1) for e in range(4)]; obd(O, 149, 60, 1, 3)
    [obd(T, 232 - min(4, e // 2), 44 + e, 2 * min(4, e // 2) + 1, 1) for e in range(36)]; [obd(T, 232 - 5 - e // 2, 74 + e, 11 + e // 2 * 2, 1) for e in range(8)]; obd(O, 231, 56, 3, 3)
    for y in range(12): w = int(math.sqrt(144 - (11 - y) ** 2)); obd(T, 76 - w, 73 + y, 2 * w, 1); obd(T, 306 - w, 73 + y, 2 * w, 1)
    obd(O, 74, 79, 4, 6); obd(O, 304, 79, 4, 6)
    for x, v in [(int(i * 29 + hs(i, 1, 41) * 14), 26 + hs(i, 2, 41) * 26) for i in range(14)]:  # smrky v popředí mimo cestu k bráně
        if 104 < x < 280: continue
        for y in range(int(HZ + 2 - v), HZ + 2):
            for a in range(-14, 15):
                if abs(a) <= (y - HZ - 2 + v) * .26 + ((y - HZ - 2 + v) % 6) * .5: q(x + a, y, '#0b100f')
    for y in range(HZ, H):
        for x in range(W):
            if (H - 1 - y) * .9 + .5 <= B4[y % 4][x % 4]: continue
            c = '#2b3a24' if hs(x // 5, y // 2, 1) > .42 else '#1f2b1c'; v = 15 - math.hypot((x - 191.5) / 5.4, (y - 90) / 2.4)
            if v > B4[y % 4][x % 4]: c = '#2f5a40' if v < 11 else '#3f7a55'
            u = 13 - math.hypot((x - 137) / 3, (y - 103) / 1.4)
            if u > B4[y % 4][x % 4]: c = '#6b5230'
            if hs(x, y, 14) > .985: c = '#5d7538'
            q(x, y, c)
    kr.quantize(64, dither=Image.Dither.NONE).save(f'{K}/nacitani.png', optimize=True)
    F = 12; br = Image.new('RGBA', (60 * F, 60)); poz_ = znak(64, True)
    for i in range(F):
        z = znak(64, faze=2 * math.pi * i / F)
        for x in range(60):
            for y in range(60):
                c = z[x + 2, y + 3]
                if c != poz_[x + 2, y + 3] and (y + 3 < 54 or c != '#2f5a40'): br.putpixel((60 * i + x, y), hx(c) + (255,))
    br.save(f'{K}/brana.png', optimize=True)
    oh = Image.new('RGBA', (16 * 4, 16))  # oheň: 4 snímky
    for i in range(4):
        for x in range(16):
            for y in range(16):
                h = 9.5 - abs(x - 7.5) * 1.7 + (hs(x // 2, i, 51) - .5) * 5; k = 13 - y; c = None
                if 0 <= k < h: c = '#fff0b0' if k < h * .35 and abs(x - 7.5) < 3 else '#ffb545' if k < h * .65 else '#e0622e'
                if y >= 13 and 2 <= x <= 13: c = '#6b4b2e' if (x + y) % 4 else '#3a2a1c'
                if c: oh.putpixel((16 * i + x, y), hx(c) + (255,))
    oh.save(f'{K}/ohen.png', optimize=True)
    kv = Image.new('RGBA', (9 * 5, 11))  # kytky, které vyrostou po klepnutí
    for i, (a, b) in enumerate((('#e06a8a', '#ffd88a'), ('#8fe0d2', '#ffffff'), ('#ffc82e', '#8a5a2e'), ('#b48ae0', '#ffd88a'), ('#d8433b', '#f3efe0'))):
        P = ['..a.a....', '.aabaa...', '..aba....', '.aabaa...', '..a.a....', '...g.....', '...g.g...', '...ggg...', '...g.....', '...g.....', '..ggg....'] if i < 4 else ['.........', '.........', '..aaaa...', '.aabaaa..', 'aaaaabaa.', 'abaaaaaa.', '...bb....', '...bb....', '...bb....', '...bb....', '..gbbg...']
        for y, r in enumerate(P):
            for x, c in enumerate(r):
                if c != '.': kv.putpixel((9 * i + x, y), hx({'a': a, 'b': b, 'g': '#5d9a4a'}[c]) + (255,))
    kv.save(f'{K}/kytky.png', optimize=True)
