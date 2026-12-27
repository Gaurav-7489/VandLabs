"""The two screens in the word "Studio" at the front of the homepage (components/home/front/studio.ts): a client's
website as one long strip, and two clients' phone pages side by side. Both are made of the site's own pictures.
Run from the project root: python3 scripts/render/front.py"""
import os
from PIL import Image

P = "public/images/"
W, H = 720, 880
os.makedirs(P + "front", exist_ok=True)

pages = ("home", "services", "project", "work", "contact")
strip = Image.new("RGB", (W, 450 * len(pages)))
for i, n in enumerate(pages):
    strip.paste(Image.open(P + f"work/bhoomi/floor-{n}.webp").convert("RGB").resize((W, 450), Image.LANCZOS), (0, 450 * i))
strip.save(P + "front/site.webp", quality=80, method=6)

phones = ("work/simplyes/site-m", "work/bhoomi/phone-home", "work/bhoomi/phone-services")
w = round(H * 585 / 1266)
sheet = Image.new("RGB", (w * len(phones), H))
for i, f in enumerate(phones):
    p = Image.open(P + f + ".webp").convert("RGB")
    sheet.paste(p.resize((w, round(p.height * w / p.width)), Image.LANCZOS).crop((0, 0, w, H)), (w * i, 0))
sheet.save(P + "front/phones.webp", quality=80, method=6)
