"""Logo Unruled: vzdušné antikvové verzálky z obrysů písma Spectral 600 (OFL), krémové, stín přidává až stránka.
Výstup: icons/logo.svg.  python3 nastroje/logo.py   (potřebuje fonttools)"""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
Z = os.path.dirname(os.path.abspath(__file__)); F = TTFont(os.path.join(Z, 'pismo', 'spectral-600-logo.ttf')); G, C = F.getGlyphSet(), F.getBestCmap(); n1 = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
b = BoundsPen(G); G[C[ord('E')]].draw(b); V = 220; k = V / b.bounds[3]; em = F['head'].unitsPerEm * k; x, d = 0, ''
for i, c in enumerate('UNRULED'):
    g = G[C[ord(c)]]; b = BoundsPen(G); g.draw(b)
    if i == 0: x = -b.bounds[0] * k + 6
    p = SVGPathPen(G, ntos=n1); g.draw(TransformPen(p, (k, 0, 0, -k, x, V + 8))); d += p.getCommands(); konec = x + b.bounds[2] * k; x += g.width * k + em * .04
W, H = round(konec + 6), V + 16
open(os.path.join(Z, '..', 'icons', 'logo.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Unruled"><path fill="#fff5e0" d="{d}"/></svg>\n'); print(W, H)
