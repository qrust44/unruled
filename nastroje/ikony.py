"""Ikony Unruled: trojúhelníková kamenná brána s tyrkysovým vírem v černém lese. Velké ikony mají mřížku 64×64, nejmenší 32×32.  python3 nastroje/ikony.py   (potřebuje Pillow)"""
import math, os
from PIL import Image
K = os.path.join(os.path.dirname(__file__), '..', 'icons')
hs = lambda x, y, z=0: ((int(x) * 374761393 + int(y) * 668265263 + z * 974634577 ^ 0x5bd1e995) * 1274126177 >> 13 & 1023) / 1023
B4 = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))  # rastr pro přechody
VIR = ['#0a1f27', '#0e2b33', '#14505a', '#1f8a8a', '#45c9b4', '#8fe6cc', '#e2fbea']
RUNY = {0: '101/111/101', 1: '110/011/110', 2: '010/111/010', 3: '111/001/111'}
def znak(N=64, jen=False):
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
    if jen: return P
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
                v = (math.sin(a * 3 + r * .95) * .5 + .5) * .72 + max(0, 1 - r / 5) * .62 - (.16 if k < sir + 4 * u and jemne else 0)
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
            v = 17 - abs(x - cx) / u * 1.35 - (y / u - 25.5) * 1.6 + 3
            if v * .8 > B4[y % 4][x % 4] + 1: R('#5fae72' if v > 15 and hs(x, y // 2, 6) > .5 else '#3f7a55' if v > 10 else '#2f5a40', x, y)
            if jemne and y > 53 and hs(x, y, 14) > .955: R('#8fd6a0' if v > 9 else '#4d6b38', x, y - 1, 1, 2)
    return P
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
