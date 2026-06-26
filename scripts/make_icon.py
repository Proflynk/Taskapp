"""Generate windows/installer/assets/taskforge.ico — multi-resolution Windows icon,
plus a 1024x1024 PNG used to build the macOS .icns and Linux AppImage icons.

Design: neo-brutalist TaskForge brand mark
  - lime green square (#A3E635) with thick black border
  - bold black "T" centered
  - 4px solid offset shadow at large sizes (skipped on tiny sizes)
"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import os

OUT = Path(__file__).resolve().parent.parent / "windows" / "installer" / "assets" / "taskforge.ico"
OUT.parent.mkdir(parents=True, exist_ok=True)

LIME = (163, 230, 53, 255)
BLACK = (10, 10, 10, 255)
TRANSPARENT = (0, 0, 0, 0)

SIZES = [16, 24, 32, 48, 64, 128, 256]


def find_bold_font(px):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, px)
    return ImageFont.load_default()


def render(size: int) -> Image.Image:
    img = Image.new("RGBA", (size, size), TRANSPARENT)
    draw = ImageDraw.Draw(img)

    # Border scales with size; cap so small icons don't lose the lime fill.
    border = max(1, round(size * 0.06))
    shadow = round(size * 0.06) if size >= 64 else 0

    # Active area leaves room for the shadow at the bottom-right.
    pad = 1 if size <= 32 else 2
    x0, y0 = pad, pad
    x1, y1 = size - 1 - shadow, size - 1 - shadow

    if shadow:
        draw.rectangle([x0 + shadow, y0 + shadow, x1 + shadow, y1 + shadow], fill=BLACK)

    # Black border (drawn as filled black, then inset lime)
    draw.rectangle([x0, y0, x1, y1], fill=BLACK)
    draw.rectangle([x0 + border, y0 + border, x1 - border, y1 - border], fill=LIME)

    # Bold T glyph
    font_px = int(size * 0.66)
    font = find_bold_font(font_px)
    text = "T"
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    inner_cx = (x0 + x1) / 2
    inner_cy = (y0 + y1) / 2
    tx = inner_cx - tw / 2 - bbox[0]
    ty = inner_cy - th / 2 - bbox[1]
    draw.text((tx, ty), text, fill=BLACK, font=font)
    return img


frames = [render(s) for s in SIZES]
# Save as a multi-resolution ICO. PIL picks sizes from `sizes` param using the
# largest frame as source; instead, give it the actual frames via append_images.
base = frames[-1]
base.save(
    OUT,
    format="ICO",
    sizes=[(s, s) for s in SIZES],
    append_images=frames[:-1],
)
print(f"Wrote {OUT}  ({OUT.stat().st_size} bytes, {len(SIZES)} resolutions)")

# Also write a large PNG for macOS .icns and Linux AppImage icon
ROOT = Path(__file__).resolve().parent.parent
PNG_1024 = ROOT / "assets" / "taskforge_1024.png"
PNG_256 = ROOT / "linux" / "AppDir" / "taskforge.png"
PNG_1024.parent.mkdir(parents=True, exist_ok=True)
PNG_256.parent.mkdir(parents=True, exist_ok=True)
render(1024).save(PNG_1024)
render(256).save(PNG_256)
print(f"Wrote {PNG_1024}")
print(f"Wrote {PNG_256}")
