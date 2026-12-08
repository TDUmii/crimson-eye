"""Use the approved concept as a reference for a real 168 x 74 glyph field.

Authoring only: requires Pillow. The web runtime consumes the resulting JSON,
never the reference PNG. Run this before build-web.cjs after editing the concept.
"""
import hashlib
import json
import math
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parent.parent
reference = root / "assets/hello-kitty-horror.png"
image = Image.open(reference).convert("RGB")
columns, rows = 168, 74
ramp = " .,:;!/|\\~+-=?*#%@MW&8$"
cells = []
for row in range(rows):
    for col in range(columns):
        box = (round(col * image.width / columns), round(row * image.height / rows),
               round((col + 1) * image.width / columns), round((row + 1) * image.height / rows))
        block = image.crop(box)
        pixels = sorted((block.getpixel((x, y)) for y in range(block.height)
                         for x in range(block.width)), key=max, reverse=True)
        mean = sum(max(pixel) for pixel in pixels) / (len(pixels) * 255)
        peak = max(pixels[0]) / 255
        density = min(1, mean * 1.25 + math.sqrt(mean * peak) * .35)
        # Sparse white strands still get a small punctuation glyph on the grid.
        glyph = min(len(ramp) - 1, int(density * (len(ramp) - 1))) if mean > .008 else 0
        ink = pixels[:max(1, len(pixels) // 4)]
        color = [min(255, round(sum(p[channel] for p in ink) / len(ink) / 17) * 17)
                 for channel in range(3)]
        cells.extend([glyph, *color])
assert len(cells) == columns * rows * 4
data = {"columns": columns, "rows": rows, "cellWidth": 6, "cellHeight": 9,
        "ramp": ramp, "reference": "hello-kitty-horror.png",
        "referenceSha256": hashlib.sha256(reference.read_bytes()).hexdigest(), "cells": cells}
target = root / "assets/kitty-ascii.json"
target.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"Baked {columns} x {rows} actual glyph cells: {sum(cells[i] > 0 for i in range(0, len(cells), 4))} visible")
