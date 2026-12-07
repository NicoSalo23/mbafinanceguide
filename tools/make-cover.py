"""Brand cover image for an article: 1200x675 JPEG, navy + gold.

Usage:
  python tools/make-cover.py <slug> "<CATEGORY>" "<Title>" [motif]
motif: bars (default) | line | steps | grid
Writes images/<slug>.jpg (quality tuned to stay under 200 KB).
"""
import io
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 675
NAVY, NAVY2 = (13, 21, 38), (26, 39, 68)
GOLD, GOLD_LIGHT = (201, 168, 76), (232, 201, 106)
FONTS = Path("C:/Windows/Fonts")


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size)


def wrap(draw, text, fnt, max_w):
    lines, cur = [], ""
    for word in text.split():
        test = (cur + " " + word).strip()
        if draw.textlength(test, font=fnt) <= max_w:
            cur = test
        else:
            lines.append(cur)
            cur = word
    lines.append(cur)
    return lines


def background():
    img = Image.new("RGB", (W, H), NAVY)
    px = img.load()
    for y in range(H):
        for x in range(0, W, 2):
            t = min(1, (x / W) * 0.55 + (y / H) * 0.45)
            c = tuple(int(NAVY[i] + (NAVY2[i] - NAVY[i]) * t) for i in range(3))
            px[x, y] = c
            if x + 1 < W:
                px[x + 1, y] = c
    return img


def motif(layer, kind, rnd):
    d = ImageDraw.Draw(layer)
    x0, x1, base = 700, 1130, 560
    if kind == "bars":
        n = 9
        bw = (x1 - x0) / n
        for i in range(n):
            h = 90 + i * 32 + rnd.randint(-18, 18)
            a = 95 + i * 18
            d.rounded_rectangle([x0 + i * bw + 8, base - h, x0 + (i + 1) * bw - 8, base], 6, fill=GOLD + (a,))
    elif kind == "line":
        pts, y = [], base - 60
        for i in range(12):
            y -= rnd.randint(-10, 34)
            pts.append((x0 + i * (x1 - x0) / 11, y))
        d.polygon(pts + [(x1, base), (x0, base)], fill=GOLD + (45,))
        d.line(pts, fill=GOLD_LIGHT + (255,), width=6, joint="curve")
        for p in pts:
            d.ellipse([p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8], fill=GOLD_LIGHT + (255,))
    elif kind == "steps":
        n = 6
        sw = (x1 - x0) / n
        for i in range(n):
            sx = x0 + i * sw
            top = base - (i + 1) * 62
            d.rectangle([sx + 4, top, sx + sw - 4, base], fill=GOLD + (90 + i * 27,))
            d.line([(sx + 4, top), (sx + sw - 4, top)], fill=GOLD_LIGHT + (255,), width=4)
        d.ellipse([x1 - sw / 2 - 12, base - n * 62 - 40, x1 - sw / 2 + 12, base - n * 62 - 16], fill=GOLD_LIGHT + (255,))
    else:  # grid
        for i in range(7):
            for j in range(5):
                r = 6 + ((i * 3 + j * 5) % 7) * 3
                cx, cy = x0 + 30 + i * 62, base - 40 - j * 70
                d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GOLD + (50 + r * 5,))
    # baseline and light grid
    d.line([(x0, base), (x1, base)], fill=GOLD + (120,), width=2)
    for k in range(1, 5):
        d.line([(x0, base - k * 90), (x1, base - k * 90)], fill=(255, 255, 255, 14), width=1)


def main():
    slug, category, title = sys.argv[1], sys.argv[2], sys.argv[3]
    kind = sys.argv[4] if len(sys.argv) > 4 else "bars"
    rnd = random.Random(slug)

    img = background().convert("RGBA")
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([760, -220, 1380, 400], fill=(60, 90, 160, 70))
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(120)))

    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    motif(layer, kind, rnd)
    img = Image.alpha_composite(img, layer)

    d = ImageDraw.Draw(img)
    d.rectangle([28, 28, W - 29, H - 29], outline=GOLD + (110,), width=2)

    eyebrow = font("segoeuib.ttf", 22)
    d.text((80, 92), "  ".join(category.upper()), font=eyebrow, fill=GOLD)
    d.line([(80, 132), (150, 132)], fill=GOLD, width=3)

    size = 66
    while True:
        tf = font("georgiab.ttf", size)
        lines = wrap(d, title, tf, 640)
        if len(lines) <= 4 or size <= 44:
            break
        size -= 4
    y = 170
    for line in lines:
        d.text((80, y), line, font=tf, fill=(255, 255, 255))
        y += int(size * 1.22)

    logo_path = ROOT / "logo" / "logo.png"
    if logo_path.exists():
        logo = Image.open(logo_path).convert("RGBA")
        logo = logo.crop(logo.getbbox())
        logo.thumbnail((300, 100))
        img.alpha_composite(logo, (80, H - 60 - logo.height))
    d.text((W - 80, H - 72), "mbafinanceguide.com", font=font("segoeui.ttf", 20),
           fill=(255, 255, 255, 150), anchor="ra")

    out = ROOT / "images" / f"{slug}.jpg"
    rgb = img.convert("RGB")
    for q in (88, 82, 76, 70):
        buf = io.BytesIO()
        rgb.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
        if buf.tell() < 200_000:
            break
    out.write_bytes(buf.getvalue())
    print(f"{out} {buf.tell() // 1024} KB q={q}")


if __name__ == "__main__":
    main()
