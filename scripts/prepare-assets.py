"""
LRK website asset preparation.

Extracts real LRK catalogue product photos from the source catalogue PDF and
owner-supplied product photos, then writes web-ready WebP files into
public/images. Run from the project root:

    python scripts/prepare-assets.py

Source directory defaults to E:\\My Downloads\\Downloads and can be overridden
with the LRK_SOURCE_DIR environment variable. This script is a build-time
helper only; the Next.js app consumes the generated files in public/images.
"""

from __future__ import annotations

import io
import os
from pathlib import Path

import pymupdf as fitz
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(os.environ.get("LRK_SOURCE_DIR", r"E:\My Downloads\Downloads"))
PDF = SRC / "Acupressure Catalogue list.pdf"
PUBLIC = ROOT / "public" / "images"
PRODUCT_DIR = PUBLIC / "products"
CATEGORY_DIR = PUBLIC / "categories"
BRAND_DIR = PUBLIC / "brand"
STORE_DIR = PUBLIC / "store"
SOCIAL_DIR = PUBLIC / "social"

for d in (PRODUCT_DIR, CATEGORY_DIR, BRAND_DIR, STORE_DIR, SOCIAL_DIR, ROOT / "src" / "app"):
    d.mkdir(parents=True, exist_ok=True)

CANVAS = (840, 630)
CANVAS_BG = (251, 249, 243)  # warm near-white, matches --color-card

# ---------------------------------------------------------------------------
# Product image sources
#   ("embedded", page_number, xref)      clean raster embedded in the catalogue
#   ("pagecrop", page_number, box)       box in 880x1100 reference coordinates
#   ("file", filename, optional_box)     owner-supplied standalone photo
# ---------------------------------------------------------------------------
PRODUCT_SOURCES: dict[str, tuple] = {
    # Acupressure instruments
    "acupressure-mat-i-super-copper": ("embedded", 1, 2087),
    "acupressure-mat-iii-general": ("embedded", 1, 2101),
    "acupressure-mat-vii-wooden": ("embedded", 1, 2107),
    "k-star-acu-magnetic-mat": ("embedded", 1, 2108),
    "acupressure-slipper-unisex": ("embedded", 1, 2171),
    "acupressure-slipper-uni": ("embedded", 1, 2175),
    "acupressure-slipper-k-star": ("embedded", 1, 2177),
    "acu-pakua-spring-slipper": ("embedded", 1, 2204),
    "acupressure-khadau-wooden": ("embedded", 1, 2211),
    "acs-twister-body-disc": ("embedded", 1, 2148),
    "acs-twister-slim-soft": ("embedded", 1, 2156),
    # Sujok
    "acs-sujok-ring-wrist-vega": ("pagecrop", 3, (32, 320, 104, 378)),
    "acs-sujok-ring-general-small": ("pagecrop", 3, (121, 322, 203, 377)),
    "acs-sujok-ring-colour-medium": ("pagecrop", 3, (376, 326, 433, 378)),
    "acs-sujok-ring-ball-7-colour": ("pagecrop", 3, (452, 316, 512, 378)),
    "acs-sujok-paper-tape": ("pagecrop", 3, (530, 320, 584, 378)),
    # Magnetic
    "acu-magnetic-bed-sheet": ("embedded", 4, 782),
    "acu-magnetic-bed-sheet-deluxe": ("embedded", 4, 784),
    "magnetic-back-belly-belt-551": ("embedded", 4, 861),
    "magnetic-back-belly-belt-561": ("embedded", 4, 869),
    "magnetic-shoulder-belt": ("embedded", 4, 925),
    "high-power-magnet-u-shape": ("embedded", 4, 829),
    "magnetic-water-stand": ("embedded", 4, 993),
    # Acupuncture
    "acupuncture-needles-tube-pack": ("embedded", 10, 1763),
    "sujok-needles-hand-acupuncture": ("embedded", 10, 1779),
    "ear-seed-vaccaria-plaster": ("embedded", 10, 1836),
    # Electrotherapy
    "acupressure-stimulator-2-channel-tens": ("embedded", 7, 1391),
    "acs-tens-10-channel-stimulator": ("embedded", 7, 1482),
    "acs-tens-8-channel-stimulator": ("embedded", 7, 1484),
    "acs-acupressure-stimulator-deluxe-979": ("embedded", 7, 1400),
    "acs-sujok-electro-probe": ("embedded", 8, 1605),
    # Physiotherapy
    "spine-traction-machine": ("file", "SPINE TRACTION MASHINE.jpg", None),
    "acs-walker-chi-exerciser": ("embedded", 8, 1542),
    "acs-muscle-stimulator": ("embedded", 8, 1598),
    # Cupping
    "vacuum-cupping-set-6-loose": ("embedded", 9, 1618),
    "vacuum-cupping-set-12-rotary": ("embedded", 9, 1656),
    "vacuum-cupping-set-24-economy": ("embedded", 9, 1683),
    "vacuum-cupping-set-24-guasha-oil": ("embedded", 9, 1638),
    "cupping-digital-meridian-machine": ("embedded", 9, 1721),
    # Massage
    "acs-multiplex-massager-pyramidal": ("embedded", 1, 2042),
    "acs-multiplex-massager-soft-pointed": ("embedded", 1, 2044),
    "acs-body-relief-massager": ("embedded", 7, 1406),
    "cordless-neck-shoulder-massager": ("file", "neck messager.jpg", None),
    "percussion-massage-gun": ("file", "message gun.jpeg", None),
    # Yoga & naturopathy
    "acs-nose-cleaner-neti-pot": ("embedded", 3, 740),
    "acs-yoga-rope-exerciser": ("embedded", 3, 597),
    "acs-hand-grip-deluxe": ("pagecrop", 3, (24, 660, 94, 718)),
    "acs-portable-steam-sauna": ("pagecrop", 3, (747, 866, 808, 948)),
    # Pyramid & Vaastu
    "acs-pyramid-set-white-8": ("embedded", 5, 1062),
    "acs-labham-swastik": ("embedded", 5, 1075),
    "acs-pyramid-navgrah-set": ("embedded", 5, 1221),
    "acs-bagua-outside": ("embedded", 6, 1269),
    "acs-shubham-om": ("embedded", 5, 1058),
    # Guasha
    "cupping-scrapping-oil-board": ("embedded", 9, 1700),
    # Anatomy models & charts (crop from page render for extra sharpness)
    "human-body-acupuncture-model": ("pagecrop", 10, (525, 779, 623, 1024)),
    "ear-acupuncture-model": ("pagecrop", 10, (188, 764, 295, 870)),
    "sujok-byol-meridian-chart": ("embedded", 11, 1863),
    "reflexology-chart-foot-hand": ("embedded", 11, 1861),
    "acupuncture-points-chart-meridians": ("embedded", 11, 1893),
    # Books (crop from page render so titles stay crisp)
    "sujok-therapy-book": ("pagecrop", 12, (500, 913, 609, 1052)),
    "magnetic-therapy-instruments-book": ("pagecrop", 12, (617, 911, 726, 1052)),
    "acs-instruments-book": ("pagecrop", 12, (732, 910, 848, 1052)),
}

CATEGORY_COVERS = {
    "acupressure-instruments": "acupressure-mat-i-super-copper",
    "sujok-acupressure-instruments": "acs-sujok-ring-ball-7-colour",
    "magnetic-instruments": "magnetic-back-belly-belt-551",
    "orthopaedic-surgical-supports": None,  # neutral placeholder
    "acupuncture-products": "acupuncture-needles-tube-pack",
    "electrotherapy-stimulators": "acs-tens-10-channel-stimulator",
    "physiotherapy-rehabilitation": "spine-traction-machine",
    "cupping-hijama": "vacuum-cupping-set-6-loose",
    "massage-equipment": "acs-body-relief-massager",
    "yoga-naturopathy": "acs-nose-cleaner-neti-pot",
    "pyramid-vaastu": "acs-pyramid-set-white-8",
    "guasha-moxa-tools": "cupping-scrapping-oil-board",
    "beauty-instruments": None,  # neutral placeholder
    "anatomy-models-charts": "human-body-acupuncture-model",
    "books-publications": "sujok-therapy-book",
}

# ---------------------------------------------------------------------------
# PDF helpers
# ---------------------------------------------------------------------------
doc = fitz.open(PDF)
_page_renders: dict[int, Image.Image] = {}


def page_render(pno: int) -> Image.Image:
    """300 dpi render of a catalogue page."""
    if pno not in _page_renders:
        pix = doc[pno - 1].get_pixmap(dpi=300)
        _page_renders[pno] = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    return _page_renders[pno]


def embedded(pno: int, xref: int) -> Image.Image:
    pix = fitz.Pixmap(doc, xref)
    if pix.n - pix.alpha >= 4:
        pix = fitz.Pixmap(fitz.csRGB, pix)
    if pix.alpha:
        pix = fitz.Pixmap(pix, 0)
    return Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")


def page_crop(pno: int, box: tuple[float, float, float, float]) -> Image.Image:
    """box is in the 880x1100 reference grid of a catalogue page."""
    im = page_render(pno)
    sx = im.width / 880.0
    sy = im.height / 1100.0
    x0, y0, x1, y1 = box
    return im.crop((int(x0 * sx), int(y0 * sy), int(x1 * sx), int(y1 * sy)))


# ---------------------------------------------------------------------------
# Image cleanup / normalisation
# ---------------------------------------------------------------------------
def trim_white(im: Image.Image, tolerance: int = 246) -> Image.Image:
    """Trim near-white outer margins, keeping the subject intact."""
    rgb = im.convert("RGB")
    px = rgb.load()
    w, h = rgb.size

    def is_bg(x: int, y: int) -> bool:
        r, g, b = px[x, y]
        return r >= tolerance and g >= tolerance and b >= tolerance

    def row_bg(y: int) -> bool:
        return all(is_bg(x, y) for x in range(0, w, 2))

    def col_bg(x: int) -> bool:
        return all(is_bg(x, y) for y in range(0, h, 2))

    top = 0
    while top < h - 1 and row_bg(top):
        top += 1
    bottom = h - 1
    while bottom > top and row_bg(bottom):
        bottom -= 1
    left = 0
    while left < w - 1 and col_bg(left):
        left += 1
    right = w - 1
    while right > left and col_bg(right):
        right -= 1
    return rgb.crop((left, top, right + 1, bottom + 1))


def fit_canvas(im: Image.Image, out_size: tuple[int, int] = CANVAS, pad: int = 34) -> Image.Image:
    """Place a product photo on a consistent warm ivory catalogue canvas."""
    canvas = Image.new("RGB", out_size, CANVAS_BG)
    im = ImageOps.exif_transpose(im).convert("RGB")
    max_w, max_h = out_size[0] - pad * 2, out_size[1] - pad * 2
    scale = min(max_w / im.width, max_h / im.height)
    # allow modest upscaling of small catalogue cut-outs, never beyond 4x
    scale = min(scale, 4.0)
    target = (max(1, round(im.width * scale)), max(1, round(im.height * scale)))
    im = im.resize(target, Image.LANCZOS)
    if scale > 1.2:
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=3))
    x = (out_size[0] - im.width) // 2
    y = (out_size[1] - im.height) // 2
    # soft contact shadow so cut-outs feel grounded, like studio product shots
    shadow = Image.new("RGBA", out_size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse((x + im.width * 0.12, y + im.height - 10, x + im.width * 0.88, y + im.height + 12), fill=(20, 40, 32, 34))
    shadow = shadow.filter(ImageFilter.GaussianBlur(9))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shadow).convert("RGB")
    canvas.paste(im, (x, y))
    return canvas


def process_product(slug: str, spec: tuple) -> Image.Image:
    kind = spec[0]
    if kind == "embedded":
        im = trim_white(embedded(spec[1], spec[2]))
    elif kind == "pagecrop":
        im = trim_white(page_crop(spec[1], spec[2]), tolerance=249)
    elif kind == "file":
        src_file = SRC / spec[1]
        im = Image.open(src_file)
        if spec[2]:
            im = im.crop(spec[2])
        im = trim_white(im.convert("RGB"), tolerance=244)
    else:
        raise ValueError(f"Unknown source type: {spec}")
    out = fit_canvas(im)
    out.save(PRODUCT_DIR / f"{slug}.webp", "WEBP", quality=90, method=6)
    return out


print(f"Preparing {len(PRODUCT_SOURCES)} product images from {PDF.name} ...")
product_images: dict[str, Image.Image] = {}
for slug, spec in PRODUCT_SOURCES.items():
    product_images[slug] = process_product(slug, spec)
print("  products done")

# Category covers (copy chosen product visual) + neutral placeholder
for cat, slug in CATEGORY_COVERS.items():
    if slug:
        product_images[slug].save(CATEGORY_DIR / f"{cat}.webp", "WEBP", quality=90, method=6)

PLACEHOLDER_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 630" role="img" aria-labelledby="title desc">
  <title id="title">Product image to be added</title>
  <desc id="desc">Neutral catalogue placeholder for a category whose product photography is pending.</desc>
  <rect width="840" height="630" fill="#E8EEE7"/>
  <g fill="none" stroke="#0B4A3A" stroke-opacity="0.16" stroke-width="1.5">
    <circle cx="420" cy="285" r="150"/>
    <circle cx="420" cy="285" r="108"/>
    <path d="M420 135v300M270 285h300"/>
  </g>
  <g transform="translate(420 285)" fill="none" stroke="#0B4A3A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <rect x="-88" y="-86" width="176" height="172" rx="22" stroke-opacity="0.35"/>
    <path d="M-52 -10l104 -34M-30 32l72 -70"/>
    <circle cx="-46" cy="-34" r="12"/>
    <circle cx="46" cy="38" r="12"/>
  </g>
  <text x="420" y="505" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="26" font-weight="600" fill="#0B4A3A" fill-opacity="0.72">Product image to be added</text>
  <text x="420" y="542" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="19" fill="#68756F">Catalogue range available on enquiry</text>
</svg>
"""
(CATEGORY_DIR / "placeholder.svg").write_text(PLACEHOLDER_SVG, encoding="utf-8")

# ---------------------------------------------------------------------------
# Brand assets
# ---------------------------------------------------------------------------
logo_src = Image.open(SRC / "LRK LOGO HIGH QUALITY.png").convert("RGB")
# Emblem (top mark). The source is 1254x1254; crop a square around the medallion.
_emblem_crop = logo_src.crop((126, 52, 1124, 934))  # medallion only, no wordmark text
emblem = Image.new("RGBA", (1000, 1000), "#000000")
emblem.paste(_emblem_crop, ((1000 - _emblem_crop.width) // 2, (1000 - _emblem_crop.height) // 2))
emblem = emblem.resize((512, 512), Image.LANCZOS)
emblem.save(BRAND_DIR / "lrk-logo-mark.png", optimize=True)
emblem.resize((256, 256), Image.LANCZOS).save(BRAND_DIR / "lrk-logo-mark-256.png", optimize=True)
emblem.resize((256, 256), Image.LANCZOS).save(ROOT / "src" / "app" / "icon.png", optimize=True)
emblem.resize((180, 180), Image.LANCZOS).save(ROOT / "src" / "app" / "apple-icon.png", optimize=True)
emblem.resize((64, 64), Image.LANCZOS).save(ROOT / "src" / "app" / "favicon.ico", sizes=[(64, 64)])
# Full stacked logo for dark surfaces
full_logo = logo_src.resize((640, 640), Image.LANCZOS)
full_logo.save(BRAND_DIR / "lrk-logo-full.png", optimize=True)

# Storefront photo
store = Image.open(SRC / "LRK Store Image .jpeg").convert("RGB")
store.save(STORE_DIR / "lrk-store.jpg", quality=88, optimize=True)

# ---------------------------------------------------------------------------
# Open Graph image (1200x630) composed from real logo + catalogue products
# ---------------------------------------------------------------------------
W, H = 1200, 630
og = Image.new("RGB", (W, H), "#071F19")
d = ImageDraw.Draw(og)
# subtle emerald glow panel
for i in range(60):
    d.rectangle((700 + i * 0.8, 0, W, H), fill=(7 + int(i * 0.15), 31 + int(i * 0.45), 25 + int(i * 0.35)))
# gold hairline
d.rectangle((0, 0, W, 6), fill="#D9BD79")


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


segoe_bold = r"C:\Windows\Fonts\segoeuib.ttf"
segoe = r"C:\Windows\Fonts\segoeui.ttf"
georgia = r"C:\Windows\Fonts\georgiai.ttf"

# logo mark
mark = emblem.resize((112, 112), Image.LANCZOS)
og.paste(mark, (72, 58))
d.text((202, 78), "LRK", fill="#F7F4EC", font=font(segoe_bold, 36))
d.text((202, 122), "ACUPRESSURE HEALTHCARE SYSTEMS", fill="#D9BD79", font=font(segoe, 17))

d.text((72, 228), "Explore the LRK", fill="#F7F4EC", font=font(georgia, 70))
d.text((72, 312), "Product Catalogue.", fill="#F7F4EC", font=font(georgia, 70))
d.text((76, 418), "Wholesale & retail  •  Single-piece & bulk orders", fill="#D9BD79", font=font(segoe, 23))
d.text((76, 454), "Online orders within Hyderabad city", fill="#D9BD79", font=font(segoe, 23))
d.rounded_rectangle((76, 514, 486, 580), radius=33, fill="#D9BD79")
d.text((112, 534), "Browse Product Catalogue", fill="#071F19", font=font(segoe_bold, 23))

# product mosaic tiles on the right
tiles = [
    ("acupressure-mat-i-super-copper", 704, 70),
    ("acupressure-slipper-unisex", 938, 70),
    ("acs-tens-10-channel-stimulator", 704, 240),
    ("vacuum-cupping-set-6-loose", 938, 240),
    ("acs-sujok-ring-wrist-vega", 704, 410),
    ("magnetic-back-belly-belt-551", 938, 410),
]
tile_w, tile_h = 214, 156
for slug, tx, ty in tiles:
    tile = product_images[slug].resize((tile_w, tile_h), Image.LANCZOS)
    mask = Image.new("L", (tile_w, tile_h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, tile_w - 1, tile_h - 1), radius=18, fill=255)
    og.paste(tile, (tx, ty), mask)

og.save(SOCIAL_DIR / "og-image.jpg", "JPEG", quality=90, optimize=True)

# ---------------------------------------------------------------------------
# Review sheet for manual QA (kept outside public/)
# ---------------------------------------------------------------------------
import math

slugs = list(PRODUCT_SOURCES.keys())
cols, tw, th, label = 6, 280, 210, 22
rows = math.ceil(len(slugs) / cols)
sheet = Image.new("RGB", (cols * tw, rows * (th + label)), "white")
sd = ImageDraw.Draw(sheet)
for i, slug in enumerate(slugs):
    im = product_images[slug].resize((tw - 8, int((tw - 8) * 0.75)), Image.LANCZOS)
    x = (i % cols) * tw + 4
    y = (i // cols) * (th + label) + 4
    sheet.paste(im, (x, y))
    sd.text((x, y + th - 4), slug[:36], fill="black")
review = ROOT / ".asset-review.jpg"
sheet.save(review, quality=85)
print(f"All assets written. Review sheet: {review}")
