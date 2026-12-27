"""
The Earth as dots: writes lib/earth-dots.ts from two maps of the world (NASA Blue Marble / Black Marble, public domain).

    python3 scripts/globe/dots.py

The globe is covered with rows of points that stand equally far apart. One character a point, from the south to the
north and from 180 degrees west to the east: 0 is water, 1 the edge of the sea, and 2 to f land, brighter where more lights burn at night.
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).parent.parent.parent
SEA = np.asarray(Image.open(ROOT / "public/textures/earth-specular.webp").convert("L"), float) / 255
LIT = np.asarray(Image.open(ROOT / "public/textures/earth-night.webp").convert("L"), float) / 255
SOUTH = -58  # Antarctica is left out
EDGE = 0.86  # up to this share of water, a point belongs to a coast


def mean(picture, south, north, west, east):
    h, w = picture.shape
    top, bottom = (90 - north) / 180 * h, (90 - south) / 180 * h
    left, right = (west + 180) / 360 * w, (east + 180) / 360 * w
    rows = np.arange(int(top), max(int(top) + 1, int(np.ceil(bottom)))) % h
    columns = np.arange(int(np.floor(left)), max(int(np.floor(left)) + 1, int(np.ceil(right)))) % w
    return picture[np.ix_(rows, columns)].mean()


def points(rows):
    step, out = 180 / rows, []
    for i in range(rows):
        lat = -90 + (i + 0.5) * step
        count = max(1, int(2 * rows * np.cos(np.radians(lat)) + 0.5))
        for j in range(count):
            # every other row is moved by half a step
            lon = -180 + (j + 0.5 * (i % 2)) / count * 360
            half = 180 / count
            water = 1 if lat < SOUTH else mean(SEA, lat - step / 2, lat + step / 2, lon - half, lon + half)
            if water > 0.5:
                out.append(None if water > EDGE else -1)
            else:
                out.append(mean(LIT, lat - step / 2, lat + step / 2, lon - half, lon + half))
    # from the darkest deserts to the brightest one in fifty
    land = np.array([v for v in out if v is not None and v >= 0])
    dark, bright = np.percentile(land, 8), np.percentile(land, 98)
    level = lambda v: 1 if v < 0 else 2 + round(13 * float(np.clip((v - dark) / (bright - dark), 0, 1)) ** 0.85)
    return "".join("0" if v is None else "%x" % level(v) for v in out), sum(v is not None for v in out)


if __name__ == "__main__":
    fine, many = points(120)
    coarse, few = points(92)
    (ROOT / "lib/earth-dots.ts").write_text(
        f'''/**
 * The land of the Earth as dots, written by scripts/globe/dots.py: {many} of them, and {few} for modest devices.
 * How they are read: lib/earth.ts.
 */
export const FINE = {{
  rows: 120,
  dots: "{fine}",
}};
export const COARSE = {{
  rows: 92,
  dots: "{coarse}",
}};
'''
    )
    print(many, few, len(fine), len(coarse))
