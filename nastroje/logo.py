"""Logo Unruled jako obrázek: písmena stojí v ranní krajině jako kameny, zarůstá je tráva, v U vychází slunce, na patě L stojí poutník.
Tvary písmen: IM Fell Double Pica (OFL, podle tisku ze 17. století). Výstup: icons/logo.svg.  python3 nastroje/logo.py   (potřebuje fonttools)"""
import math, os, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
Z = os.path.dirname(os.path.abspath(__file__)); F = TTFont(os.path.join(Z, 'pismo', 'im-fell-double-pica-logo.ttf')); G, C = F.getGlyphSet(), F.getBestCmap(); R = random.Random(11)
I, PAPIR, VINO = '#17181c', '#f4ecd4', '#97304a'; n1 = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
def hladka(B, uz=False):
    d = f'M{n1(B[0][0])} {n1(B[0][1])}'
    for i in range(1, len(B)): (a, b), (c, e) = B[i - 1], B[i]; d += f'Q{n1(a)} {n1(b)} {n1((a + c) / 2)} {n1((b + e) / 2)}'
    return d + f'L{n1(B[-1][0])} {n1(B[-1][1])}' + ('Z' if uz else '')
lom = lambda B: 'M' + 'L'.join(f'{n1(x)} {n1(y)}' for x, y in B) + 'Z'
def trs(x, y, h):  # trs trávy, stébla od jednoho kořene
    d = ''
    for i in range(R.randint(4, 6)): u, v, o = R.uniform(-.55, .55) * h, h * R.uniform(.55, 1.05), x + R.uniform(-4, 4); d += f'M{n1(o - 1.6)} {n1(y)}Q{n1(o + u * .25)} {n1(y - v * .6)} {n1(o + u)} {n1(y - v)}Q{n1(o + u * .25 + 2)} {n1(y - v * .5)} {n1(o + 1.8)} {n1(y)}Z'
    return d
def main():
    V, ZAK, x, d, M = 168, 236, 64, [], []; b = BoundsPen(G); G[C[ord('E')]].draw(b); k = V / b.bounds[3]
    for i, c in enumerate('UNRULED'):
        g = G[C[ord(c)]]; b = BoundsPen(G); g.draw(b); x0, _, x1, _ = b.bounds; dy = [3, -2, 2, 0, 3, -1, 2][i]; p = SVGPathPen(G, ntos=n1); g.draw(TransformPen(p, (k, 0, 0, -k, x - x0 * k, ZAK + dy))); d.append(p.getCommands()); M.append((x, x + (x1 - x0) * k)); x += (x1 - x0) * k + 14
    W = x - 14 + 64; H = 322; zem = lambda q: ZAK - 9 + math.sin(q * .006 + .4) * 5 + math.sin(q * .019) * 2.5
    okraj = lambda y, a, s, o: [(q, y - a * math.sin(q / W * math.pi) ** .6 + math.sin(q * .021 + s) * 6 + R.uniform(-o, o)) for q in range(8, int(W) - 4, 22)]
    nahore, dole = okraj(74, 50, 1, 4), okraj(276, -30, 3, 4)[::-1]; obrys = hladka(nahore + [(W - 5, 160), (W - 22, 210)] + dole + [(14, 220), (6, 150), (12, 100), nahore[0]], True)
    def hory(y, a, kroky, s): return lom([(-10, H), (-10, y)] + [(q * W / kroky, y - a * (abs(math.sin(q * 1.9 + s)) * .7 + (q % 2) * .5) + R.uniform(-4, 4)) for q in range(kroky + 1)] + [(W + 10, y), (W + 10, H)])
    louka = lom([(-10, H)] + [(q, zem(q)) for q in range(-10, int(W) + 20, 10)] + [(W + 10, H)]); pred = lom([(-10, H)] + [(q, ZAK + 26 + math.sin(q * .008 + 2) * 9) for q in range(-10, int(W) + 20, 12)] + [(W + 10, H)])
    us = (M[3][0] + M[3][1]) / 2; tr1 = ''.join(trs(q + R.uniform(-5, 5), zem(q) + 13 + R.uniform(-2, 5), R.uniform(15, 34)) for a, c in M for q in range(int(a), int(c) + 6, 11)); tr2 = ''.join(trs(R.uniform(20, W - 20), R.uniform(ZAK + 22, ZAK + 52), R.uniform(12, 24)) for _ in range(34))
    kv = ''.join(f'<path d="M{n1(q)} {n1(y)}l{R.choice([-2, 2])}-17" stroke="#39563a" stroke-width="1.8"/><path fill="{b}" d="M{n1(q - 4)} {n1(y - 13)}l3-20 5 20Z"/>' for q, y, b in [(R.uniform(30, W - 30), R.uniform(ZAK + 18, ZAK + 40), R.choice(['#74588c', '#8b6ea3', VINO])) for _ in range(16)])
    sv = ''.join(f'M{n1(a + R.uniform(2, c - a - 26))} {n1(y)}l{R.randint(13, 26)}-{R.randint(5, 9)}' for a, c in M for y in range(ZAK - V + 12, ZAK, 9))
    L0, L1 = M[4]; px, py = L0 + (L1 - L0) * .66, ZAK - 10
    poutnik = f'<g transform="translate({n1(px)} {n1(py)})"><path d="M-4-8V2M4-8V2" stroke="{I}" stroke-width="4"/><path fill="{VINO}" stroke="{I}" stroke-width="2" stroke-linejoin="round" d="M-3-50Q-11-46-13-10L-14-5Q0 1 14-6L11-14Q10-45 3-50Z"/><circle cy="-55" r="6.500" fill="{I}"/><path d="M17-60L15 2" stroke="{I}" stroke-width="2.600" stroke-linecap="round"/></g>'
    ptaci = ''.join(f'<path d="M{x0} {y0}q6-7 11 0 5-7 12-1" stroke="{I}" stroke-width="2.200" fill="none" stroke-linecap="round"/>' for x0, y0 in [(n1(us + 74), 46), (n1(us + 108), 58), (n1(us - 118), 52)])
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H}" width="{W:.0f}" height="{H}"><title>Unruled</title><defs><clipPath id="o"><path d="{obrys}"/></clipPath><clipPath id="p"><path d="{''.join(d)}"/></clipPath><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb0a3"/><stop offset=".4" stop-color="#c3d3b8"/><stop offset=".72" stop-color="#f1e6c4"/></linearGradient><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa552"/><stop offset="1" stop-color="#4a6b3a"/></linearGradient></defs>
<g clip-path="url(#o)"><path fill="url(#n)" d="M0 0H{W:.0f}V{H}H0Z"/><circle cx="{n1(us)}" cy="112" r="62" fill="#fbf3d6" opacity=".55"/><circle cx="{n1(us)}" cy="112" r="41" fill="#fffae6"/><path fill="#a9bba6" d="{hory(196, 58, 17, .6)}"/><path fill="#8aa394" d="{hory(222, 44, 13, 2.2)}"/><path fill="url(#l)" d="{louka}"/></g>
{ptaci}<path fill="{I}" d="{''.join(d)}"/><g clip-path="url(#p)"><path d="{sv}" stroke="{PAPIR}" stroke-width="1.500" stroke-linecap="round" opacity=".42" fill="none"/></g>{poutnik}
<path fill="#6c8a43" d="{tr1}"/><g clip-path="url(#o)"><path fill="#3f6138" d="{pred}"/></g><path fill="#2c4a31" d="{tr2}"/>{kv}</svg>'''
    open(os.path.join(Z, '..', 'icons', 'logo.svg'), 'w').write(s); print('logo', len(s), round(W), H)
main()
