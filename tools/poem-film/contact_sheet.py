"""Labeled contact sheet of stills, to review a batch of generated images at a glance.

Usage: python contact_sheet.py out.jpg <columns> img1.png img2.png ...
"""
import os
import sys

from PIL import Image, ImageDraw

out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W, H = 256, 448
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * W, rows * (H + 22)), "black")
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB").resize((W, H))
    x, y = (i % cols) * W, (i // cols) * (H + 22)
    sheet.paste(im, (x, y + 22))
    d.text((x + 4, y + 4), os.path.splitext(os.path.basename(f))[0], fill="white")
sheet.save(out, quality=85)
