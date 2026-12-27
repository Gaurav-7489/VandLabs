"""
The outlines behind the two words at the front of the homepage (components/home/front/letters.ts).

"Studio" is built from solid objects and "Intelligence" from thousands of small records, so both need the
shapes of the site's own typeface, Archivo (OFL), as plain curves. Run it only if the typeface changes:

  pip install fonttools brotli skia-pathops
  python3 scripts/render/letters.py path/to/Archivo-variable.woff2   (next build leaves one in .next/static/media)

Units: 1000 to an em, y up, baseline at 0. Commands: M x y, L x y, Q cx cy x y, Z.
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen

OUT = Path(__file__).resolve().parents[2] / "components/home/front/letters.ts"


class Path1000(BasePen):
    def __init__(self, glyphs, scale):
        super().__init__(glyphs)
        self.k, self.out = scale, []

    def _p(self, *pts):
        return " ".join(f"{round(x * self.k)} {round(y * self.k)}" for x, y in pts)

    def _moveTo(self, p): self.out.append("M" + self._p(p))
    def _lineTo(self, p): self.out.append("L" + self._p(p))
    def _qCurveToOne(self, c, p): self.out.append("Q" + self._p(c, p))
    def _closePath(self): self.out.append("Z")


def cut(source, weight, width, letters):
    font = instantiateVariableFont(TTFont(source), {"wght": weight, "wdth": width})
    glyphs, names = font.getGlyphSet(), font.getBestCmap()
    removeOverlaps(font, [names[ord(c)] for c in set(letters)])
    glyphs, scale = font.getGlyphSet(), 1000 / font["head"].unitsPerEm
    out = {}
    for c in dict.fromkeys(letters):
        g = glyphs[names[ord(c)]]
        pen, box = Path1000(glyphs, scale), BoundsPen(glyphs)
        g.draw(pen)
        g.draw(box)
        out[c] = dict(d="".join(pen.out), w=round(g.width * scale), box=[round(v * scale) for v in box.bounds])
    return out


def main():
    source = sys.argv[1]
    studio, mind = cut(source, 800, 115, "Studio"), cut(source, 700, 108, "Intelligence")
    def table(t):
        return "{\n" + "".join(f'  {c}: {{ w: {g["w"]}, box: {g["box"]}, d: "{g["d"]}" }},\n' for c, g in t.items()) + "}"
    OUT.write_text(
        "/* Made by scripts/render/letters.py from Archivo (OFL). 1000 units to an em, y up, baseline at 0. */\n\n"
        "/** w: how far the next letter stands. box: left, bottom, right, top. d: the outline, in M, L, Q and Z. */\n"
        "export type Glyph = { w: number; box: number[]; d: string };\n\n"
        f"export const STUDIO: Record<string, Glyph> = {table(studio)};\n\n"
        f"export const MIND: Record<string, Glyph> = {table(mind)};\n")
    print(OUT, OUT.stat().st_size, "bytes")
    for n, t in (("Studio", studio), ("Intelligence", mind)):
        print(n, "width", sum(t[c]["w"] for c in n), {c: (g["w"], g["box"]) for c, g in t.items()})


main()
