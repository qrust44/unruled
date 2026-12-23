"""Ikony Unruled z jedné mřížky 32×32: příkrý štít v černém lese, vchod ve tvaru runy úr (hláska U).  python3 nastroje/ikony.py   (potřebuje Pillow)"""
import math, os
from PIL import Image
K = os.path.join(os.path.dirname(__file__), '..', 'icons'); N = 32
hs = lambda x, y, z=0: ((x * 374761393 + y * 668265263 + z * 974634577 ^ 0x5bd1e995) * 1274126177 >> 13 & 1023) / 1023
B4 = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))  # rastr pro přechody
def znak(jen=False):
    P = {}; R = lambda c, x, y, w=1, h=1: [P.__setitem__((a, b), c) for a in range(x, x + w) for b in range(y, y + h) if 0 <= a < N and 0 <= b < N]
    for y in range(N):
        for x in range(N): R('#2d4038' if (22 - y) / 22 * -9 + 13 - abs(x - 15.5) * .3 > B4[y % 4][x % 4] else '#1a2621', x, y)
    for x in range(-2, N + 2):  # hradba černých smrků
        for s, v in ((1, 13), (6, 17), (26, 12), (31, 16), (22, 18), (11, 19)):
            for y in range(v, 26):
                if abs(x - s) <= (y - v) * .32 + ((y - v) % 3) * .5: R('#0f1613', x, y)
    for y in range(25, N):
        for x in range(N): R('#2b3a24' if hs(x // 2, y) > .35 else '#1f2b1c', x, y)
    if jen: return P
    cx = 15.5; vr = 3  # příkrý štít
    for y in range(vr, 27):
        s = (y - vr) * .62 + 1
        for x in range(N):
            d = x - cx
            if abs(d) <= s and y < 22: R('#7b6a4a' if d < 0 and s - abs(d) < 1 else '#5a4b37' if d < 0 and s - abs(d) < 3 else '#1a1712' if s - abs(d) < 3 else '#3d3022' if (x + 1) % 3 else '#2a2018', x, y)
            elif abs(d) <= 9 and y >= 22: R('#0f1412' if (x + (y // 2) * 2) % 4 == 0 else '#6c726c' if hs(x, y // 2) > .5 else '#4d5450', x, y)
    for q in range(3): R('#7b6a4a', 14 - q, vr - 1 - q, 1, 2); R('#5a4b37', 17 + q, vr - 1 - q, 1, 2)
    prekl = lambda x: 12 + round(max(0, x - 11) * .55)  # vchod ve tvaru runy úr
    for x in range(10, 22):
        for y in range(prekl(x) - 1, 27): R('#0f1412', x, y)
    for x in range(13, 19):
        for y in range(prekl(x) + 2, 27): R('#ffe08a' if y > 22 and 13 < x < 18 else '#f2a03a' if y > 18 else '#c4562a', x, y)
    for x in range(11, 21): R('#e2dcc6', x, prekl(x), 1, 2)
    R('#e2dcc6', 11, 12, 2, 15); R('#e2dcc6', 19, 17, 2, 10)
    for y in range(27, N):  # světlo padá ven na zem
        for x in range(N):
            v = 16 - abs(x - 15.5) * 1.5 - (y - 27) * 1.6 + 4
            if v > B4[y % 4][x % 4]: R('#d9913a' if v > 14 else '#8a5a2a', x, y)
    return P
def obr(P, n=N):
    im = Image.new('RGBA', (N, N)); [im.putpixel(k, tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)) for k, c in P.items()]; return im
svg = lambda P: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" shape-rendering="crispEdges">' + ''.join(f'<path fill="{c}" d="' + ''.join(f'M{x} {y}h1v1h-1z' for (x, y), d in sorted(P.items(), key=lambda e: (e[0][1], e[0][0])) if d == c) + '"/>' for c in sorted(set(P.values()))) + '</svg>'
if __name__ == '__main__':
    P = znak(); im = obr(P).convert('RGB'); os.makedirs(K, exist_ok=True)
    for n, j in ((32, 'favicon-32'), (64, 'favicon-64'), (192, 'icon-192'), (512, 'icon-512')): im.resize((n, n), Image.NEAREST).save(f'{K}/{j}.png', optimize=True)
    poz = obr(znak(jen=True)).convert('RGB')
    def okraj(n, k):  # širší okraj: pozadí pokračuje, kopec zůstane celý uprostřed
        v = Image.new('RGB', (n, n), '#1a2621'); a = (n - N * k) // 2; m = poz.resize((N * k, N * k), Image.NEAREST); [v.paste(m, (a + q * N * k, a)) for q in (-1, 1)]; v.paste(im.resize((N * k, N * k), Image.NEAREST), (a, a)); v.paste('#1f2b1c', (0, a + N * k, n, n)); return v
    okraj(180, 5).save(f'{K}/apple-touch-icon.png', optimize=True); okraj(512, 12).save(f'{K}/maskable-512.png', optimize=True)
    open(f'{K}/favicon.svg', 'w').write(svg(P))
