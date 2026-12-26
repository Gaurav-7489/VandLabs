"""The picture sheets of the opening (components/home/LiquidIntro.tsx): 6 x 4 cells of 4:3, built from
the site's own images. Run from the project root: python3 scripts/render/atlas.py"""
import os
from PIL import Image, ImageOps

P = "public/images/"
W, H = 540, 405
A, D, I, T = "automotive/", "disciplines/", "divisions/intelligence-tree", "divisions/intelligence-tree-day"
C, INV, L, K = A + "command-centre", A + "inventory", A + "leads", A + "stock-intelligence"
B, Y, R, O = "work/bhoomi-", "work/simplyes-", "process/", "about-capsules/observation"

SHEETS = {
    "atlas": [B + n for n in "1 2 3 4 5 6 challenge cover".split()] + [Y + n for n in "1 2 3 4 5 6 8 challenge cover".split()]
    + [R + n for n in "build design scale understand".split()] + [I, "divisions/studio-plane", "handshake"],
    "atlas-intelligence": [C, D + "ai-a", K, D + "data-a", L, D + "data-b", D + "ai-b", D + "engineering", R + "scale", I, "statement/district", "statement/screens",
                           D + "automation", INV, R + "understand", D + "ai-a", D + "strategy", O, K, D + "data-a", C, D + "ai-a", D + "data-a", "statement/district"],
    "atlas-intelligence-day": [C, T, K, R + "understand", L, R + "build", INV, K, R + "scale", T, R + "design", "statement/screens",
                               O, INV, R + "understand", T, C, R + "understand", L, R + "scale", C, T, K, INV],
}
for name, order in SHEETS.items():
    sheet = Image.new("RGB", (W * 6, H * 4))
    for i, f in enumerate(order):
        im = Image.open(P + f + ".webp")
        if im.mode == "RGBA":
            ground = Image.new("RGBA", im.size, (206, 222, 252, 255))
            ground.alpha_composite(im)
            im = ground
        im = im.convert("RGB")
        if f == I and name != "atlas":  # the red render, in Intelligence's blue
            r, g, b = im.split()
            im = Image.merge("RGB", (g, Image.blend(g, r, 0.35), r))
        im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(0.5, 0.2 if A in f else 0.5))
        sheet.paste(im, (i % 6 * W, i // 6 * H))
    out = P + "tunnel/" + name + ".webp"
    sheet.save(out, quality=82, method=6)
    print(out, os.path.getsize(out) // 1024, "KB")
