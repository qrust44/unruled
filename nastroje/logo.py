"""Logo Unruled: broušený šedozelený kámen, velké krajní U a D, mezi nimi čára s čepelí. Patří na tmavý podklad, bez pruhu pod ním.
Výstup: icons/logo.svg.  python3 nastroje/logo.py   (potřebuje Pillow)"""
import os
from PIL import Image, ImageDraw
K = os.path.join(os.path.dirname(__file__), '..', 'icons'); M = 8; W, H = 286, 74
def drik(x, y0, y1, w=9, patka=3, dolu=True, nahoru=True):  # tah s klínovými patkami
    a, b = x, x + w; f = patka
    h = [(a - f, y0), ((a + b) / 2, y0 + 2), (b + f, y0), (b, y0 + 7)] if nahoru else [(a, y0), (b, y0)]
    d = [(b, y1 - 7), (b + f, y1), ((a + b) / 2, y1 - 2), (a - f, y1), (a, y1 - 7)] if dolu else [(b, y1), (a, y1)]
    return h + d + ([(a, y0 + 7)] if nahoru else [])
def U(x, y0, y1, s, w):  # rovné boky, dole špička
    c = x + s / 2; v = s * .3
    return [[(x - 3, y0), (x + w / 2, y0 + 2), (x + w + 3, y0), (x + w, y0 + 7), (x + w, y1 - v - w * .55), (c, y1 - w * 1.15), (x + s - w, y1 - v - w * .55), (x + s - w, y0 + 7), (x + s - w - 3, y0), (x + s - w / 2, y0 + 2), (x + s + 3, y0), (x + s, y0 + 7), (x + s, y1 - v), (c, y1 + 2), (x, y1 - v), (x, y0 + 7)]], []
def N(x, y0, y1): return [drik(x, y0, y1, 8), drik(x + 21, y0, y1, 8), [(x - 1, y0), (x + 8, y0), (x + 29, y1 - 3), (x + 29, y1), (x + 21, y1)]], []
def R(x, y0, y1):
    m = (y0 + y1) / 2 + 2
    return [drik(x, y0, y1, 8), [(x + 4, y0), (x + 18, y0), (x + 27, y0 + 9), (x + 27, m - 8), (x + 18, m + 2), (x + 4, m + 2)], [(x + 10, m - 1), (x + 19, m - 1), (x + 28, y1 - 5), (x + 33, y1), (x + 22, y1)]], [[(x + 8, y0 + 7), (x + 15, y0 + 7), (x + 19, y0 + 11), (x + 19, m - 10), (x + 15, m - 5), (x + 8, m - 5)]]
def L(x, y0, y1): return [drik(x, y0, y1, 8), [(x + 4, y1 - 7), (x + 18, y1 - 7), (x + 23, y1 - 12), (x + 22, y1), (x + 2, y1)]], []
def E(x, y0, y1):
    m = (y0 + y1) / 2
    return [drik(x, y0, y1, 8), [(x + 3, y0), (x + 22, y0), (x + 23, y0 + 11), (x + 18, y0 + 7), (x + 3, y0 + 7)], [(x + 3, y1 - 7), (x + 18, y1 - 7), (x + 23, y1 - 12), (x + 23, y1), (x + 3, y1)], [(x + 4, m - 3.5), (x + 15, m - 3.5), (x + 20, m), (x + 15, m + 3.5), (x + 4, m + 3.5)]], []
def D(x, y0, y1, s, w): return [drik(x, y0, y1, w), [(x + 3, y0), (x + s * .55, y0), (x + s, y0 + s * .5), (x + s, y1 - s * .5), (x + s * .55, y1), (x + 3, y1)]], [[(x + w, y0 + 9), (x + s * .5, y0 + 9), (x + s - w - 1, y0 + s * .5 + 3), (x + s - w - 1, y1 - s * .5 - 3), (x + s * .5, y1 - 9), (x + w, y1 - 9)]]
def mrizka():
    # rozvržení: U n r u l e D
    casti = [U(5, 3, 70, 42, 11), N(57, 9, 50), R(97, 9, 50), U(135, 9, 50, 29, 8), L(174, 9, 50), E(203, 9, 50), D(236, 3, 70, 44, 11)]
    # čepel pod středními písmeny
    c = 141.5; casti.append(([[(50, 61), (c - 9, 59.4), (c, 55), (c + 9, 59.4), (231.5, 61), (c + 9, 62.6), (c, 67), (c - 9, 62.6)]], []))
    G = [[0] * W for _ in range(H)]
    for plne, diry in casti:
        im = Image.new('L', (W * M, H * M)); d = ImageDraw.Draw(im)
        for t in plne: d.polygon([(X * M, Y * M) for X, Y in t], fill=255)
        for t in diry: d.polygon([(X * M, Y * M) for X, Y in t], fill=0)
        m = im.resize((W, H), Image.BOX).load()
        for y in range(H):
            for x in range(W):
                if m[x, y] > 118: G[y][x] = 1
    return G
def mix(a, b, k): A, B = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]; return '#%02x%02x%02x' % tuple(round(p + (q - p) * k) for p, q in zip(A, B))
def barvy(G, pasy, obrys, hloub):
    q = lambda x, y: 0 <= x < W and 0 <= y < H and G[y][x]; o = {}
    for y in range(H):
        for x in range(W):
            if not q(x, y): continue
            # sklon broušené plochy = směr k nejbližším okrajům, s tolerancí kvůli hladkým šikminám
            kol = [((a * a + b * b) ** .5, a, b) for b in range(-9, 10) for a in range(-9, 10) if not q(x + a, y + b)]; nej = min(kol)[0]
            sx = sum(a / r for r, a, b in kol if r <= nej + .9); sy = sum(b / r for r, a, b in kol if r <= nej + .9)
            n = (sx * sx + sy * sy) ** .5 or 1; l = (-sx * .55 - sy * .83) / n
            i = 3 if l > .7 else 2 if l > .1 else 1 if l > -.6 else 0
            if nej <= 1 and l > .1: i = 4
            u = y / 70 * (len(pasy) - 1); k = int(u); u -= k; k += u > (.25, .75)[(x + y) % 2]; o[x, y] = pasy[min(k, len(pasy) - 1)][i]
    ven = {}
    for (x, y) in o:
        for b in range(-1, 4):
            for a in range(-1, 2):
                if (x + a, y + b) not in o: ven[x + a, y + b] = obrys if b < 2 or hloub is None else ven.get((x + a, y + b), hloub)
    for k, c in ven.items(): o[k[0], k[1]] = c
    return {(x + 1, y + 1): c for (x, y), c in o.items()}, W + 2, H + 2
def svg(o, w, h):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -.5 {w} {h}" shape-rendering="crispEdges"><title>Unruled</title>'
    for c in sorted(set(o.values())):
        s += f'<path stroke="{c}" d="'; px, py = 0, 0
        for y in range(h):
            x = 0
            while x < w:
                if o.get((x, y)) == c:
                    b = x
                    while o.get((b, y)) == c: b += 1
                    s += f'm{x - px} {y - py}h{b - x}'; px, py = b, y; x = b
                else: x += 1
        s += '"/>'
    return s + '</svg>'
# pět odstínů (stín až hrana) v pěti pásech shora dolů
rada = lambda c: [mix(c, '#1a100a', .62), mix(c, '#1a100a', .36), c, mix(c, '#fff3cf', .38), mix(c, '#fffaf0', .75)]
KOV = [rada(c) for c in ('#7d8b80', '#6c7a70', '#5b6a61', '#4c5a52', '#3f4b45')]
if __name__ == '__main__':
    o, w, h = barvy(mrizka(), KOV, '#070a09', '#000000'); open(f'{K}/logo.svg', 'w').write(svg(o, w, h)); print(w, '×', h)
