#!/usr/bin/env python3
"""
Genera los memes del Slide 4 a partir de plantillas clásicas + textos adaptados a AWS,
con Kiro (el fantasma de kiro.dev) de sticker con gorrito navideño.

Requisitos (una sola vez):
  python -m venv .venv
  .venv/Scripts/activate            # macOS/Linux: source .venv/bin/activate
  pip install pillow "svg.path>=6"

Uso:
  python scripts/build_memes.py              # descarga plantillas si faltan y genera todo
  python scripts/build_memes.py --only ec2-reserved
  python scripts/build_memes.py --preview    # además guarda PNG de revisión en raw_memes/preview/

Las plantillas y el icono de Kiro se descargan a raw_memes/ (ignorado por Git).
La salida va a public/assets/memes/<nombre>.webp (lado mayor 900 px, < 120 KB).
Para adaptar los chistes a tu comunidad, edita solo la lista MEMES.
"""
from __future__ import annotations

import argparse
import sys
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
    from svg.path import parse_path
except ImportError:
    print('[ERROR] Falta Pillow o svg.path. Ejecuta: pip install pillow "svg.path>=6"', file=sys.stderr)
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw_memes"
TEMPLATES = RAW / "templates"
OUT = ROOT / "public" / "assets" / "memes"
KIRO_SVG = RAW / "kiro-icon.svg"
KIRO_SVG_URL = "https://kiro.dev/icon.svg"

MAX_SIDE = 900
WEBP_QUALITY = 82
MAX_KB = 120

# Kiro: geometría del icono oficial (viewBox 0 0 1200 1200). Se lee de kiro.dev/icon.svg;
# estas constantes son el respaldo si no hay red.
KIRO_BODY = (
    "M398.554 818.914C316.315 1001.03 491.477 1046.74 620.672 940.156C658.687 1059.66 801.052 970.473 "
    "852.234 877.795C964.787 673.567 919.318 465.357 907.64 422.374C827.637 129.443 427.623 128.946 "
    "358.8 423.865C342.651 475.544 342.402 534.18 333.458 595.051C328.986 625.86 325.507 645.488 313.83 "
    "677.785C306.873 696.424 297.68 712.819 282.773 740.645C259.915 783.881 269.604 867.113 387.87 "
    "823.883L399.051 818.914H398.554Z"
)
KIRO_EYES = ((636.0, 486.7, 39.0, 62.6), (771.2, 486.7, 39.0, 62.6))  # cx, cy, rx, ry
KIRO_PURPLE = (144, 70, 255, 255)

# ---------------------------------------------------------------------------------------------
# Definición de los memes. Coordenadas en píxeles de la plantilla ORIGINAL.
#   box = (x0, y0, x1, y1)
#   style "impact": blanco con borde negro, mayúsculas (clásico de meme sobre foto)
#   style "dark":   texto oscuro sobre fondo blanco (Drake, Doge, Pikachu...)
#   cover = rectángulo a tapar antes de escribir (texto quemado de la plantilla)
# ---------------------------------------------------------------------------------------------


@dataclass
class Text:
    box: tuple[int, int, int, int]
    text: str
    style: str = "impact"
    align: str = "center"
    valign: str = "center"
    cover: tuple[int, int, int, int] | None = None
    cover_fill: tuple[int, int, int] = (0, 0, 0)
    max_size: int = 200


@dataclass
class Meme:
    name: str
    url: str
    texts: list[Text] = field(default_factory=list)
    kiro_at: tuple[int, int] = (0, 0)   # esquina superior izquierda del sticker (coords originales)
    kiro_h: int = 100                   # alto del sticker (coords originales)
    kiro_rot: float = 0.0


MEMES: list[Meme] = [
    Meme(
        name="root-chaos",  # IAM Root Account (Leads / organizadores)
        url="https://i.imgflip.com/wxica.jpg",  # This Is Fine
        texts=[
            Text((6, 6, 284, 58), "El organizador a las 18:59", max_size=40),
            Text((6, 214, 284, 278), "Proyector sin HDMI, Wi-Fi caído, 40 sin credencial", max_size=34),
            Text((378, 26, 538, 62), "Todo bajo control.", style="dark", cover=(372, 24, 545, 64),
                 cover_fill=(255, 255, 255), max_size=40),
        ],
        kiro_at=(214, 58), kiro_h=62, kiro_rot=-8,
    ),
    Meme(
        name="ec2-reserved",
        url="https://i.imgflip.com/30b1gx.jpg",  # Drake Hotline Bling
        texts=[
            Text((640, 60, 1170, 560), "Ir al meetup cuando me acuerdo", style="dark", max_size=96),
            Text((640, 640, 1170, 1000), "Reservar todo el año en primera fila", style="dark", max_size=96),
        ],
        kiro_at=(1025, 1010), kiro_h=170, kiro_rot=6,
    ),
    Meme(
        name="lambda-timeout",
        url="https://i.imgflip.com/5c7lwq.png",  # Anakin Padme 4 Panel
        texts=[
            Text((12, 296, 372, 378), "Le di \"Asistiré\" en Meetup", max_size=44),
            Text((396, 296, 756, 378), "¿Y vas a ir, verdad?", max_size=44),
            Text((396, 680, 756, 762), "¿Vas a ir... verdad?", max_size=44),
        ],
        kiro_at=(296, 676), kiro_h=82, kiro_rot=-6,
    ),
    Meme(
        name="s3-glacier",
        url="https://i.imgflip.com/1nck6k.jpg",  # Sleeping Shaq
        texts=[
            Text((18, 40, 302, 300), "Los 9 meetups normales del año", style="dark", max_size=54),
            Text((18, 360, 302, 540), "El Community Day con pizza y stickers gratis", style="dark", max_size=54),
            Text((326, 292, 636, 334), "Zzz...", cover=(320, 288, 640, 336), max_size=36),
            Text((326, 588, 636, 628), "¿¡Pizza gratis!?", cover=(318, 584, 640, 631), max_size=36),
        ],
        kiro_at=(214, 548), kiro_h=72, kiro_rot=8,
    ),
    Meme(
        name="spot-instance",
        url="https://i.imgflip.com/392xtu.jpg",  # Spongebob Ight Imma Head Out
        texts=[
            Text((20, 18, 802, 228), "Yo cuando termina la última charla y anuncian: \"¡ahora viene el networking!\"",
                 style="dark", max_size=64),
            Text((10, 878, 812, 956), "Bueno, yo me voy", cover=(0, 872, 822, 960), max_size=64),
        ],
        kiro_at=(690, 300), kiro_h=130, kiro_rot=6,
    ),
    Meme(
        name="cloudfront-edge",
        url="https://i.imgflip.com/1ur9b0.jpg",  # Distracted Boyfriend
        texts=[
            Text((130, 540, 540, 770), "El evento más grande del año", max_size=64),
            Text((590, 380, 880, 520), "Yo", max_size=90),
            Text((890, 470, 1195, 660), "Los meetups chiquitos del martes", max_size=54),
        ],
        kiro_at=(40, 40), kiro_h=150, kiro_rot=-6,
    ),
    Meme(
        name="fresh-iam",
        url="https://i.imgflip.com/1o00in.jpg",  # Is This A Pigeon
        texts=[
            Text((40, 60, 760, 230), "Yo, nuevo en el grupo", max_size=110),
            Text((990, 450, 1587, 680), "Dos desconocidos hablando de la nube", max_size=96),
            Text((40, 1230, 1547, 1410), "¿Esto es networking?", max_size=130),
        ],
        kiro_at=(1330, 830), kiro_h=200, kiro_rot=8,
    ),
    Meme(
        name="auto-scaling",
        url="https://i.imgflip.com/43a45p.png",  # Buff Doge vs. Cheems
        texts=[
            Text((20, 540, 440, 706), "Yo cuando la charla es de IA", style="dark", max_size=48),
            Text((540, 548, 925, 706), "Yo cuando la charla es de facturación", style="dark", max_size=48),
        ],
        kiro_at=(450, 250), kiro_h=120, kiro_rot=-6,
    ),
    Meme(
        name="cloudwatch-lurker",
        url="https://i.imgflip.com/9yed5.jpg",  # Homer Simpson in Bush
        texts=[
            Text((8, 6, 304, 110), "En el grupo: \"¿Quién viene al meetup?\"", max_size=34),
            Text((316, 470, 616, 540), "Yo:", max_size=44),
        ],
        kiro_at=(340, 352), kiro_h=88, kiro_rot=-8,
    ),
    Meme(
        name="404-not-found",
        url="https://i.imgflip.com/2kbn1e.jpg",  # Surprised Pikachu
        texts=[
            Text((110, 80, 1790, 700),
                 "Yo: nunca me uní al Meetup\nYo: abro el Wrapped\nLa app: HTTP 404\nYo:",
                 style="dark", align="left", max_size=120),
        ],
        kiro_at=(90, 1560), kiro_h=280, kiro_rot=-8,
    ),
]

# ---------------------------------------------------------------------------------------------
# Fuentes (con respaldo para Linux/macOS)
# ---------------------------------------------------------------------------------------------

FONT_CANDIDATES = {
    "impact": [
        "C:/Windows/Fonts/impact.ttf",
        "/usr/share/fonts/truetype/msttcorefonts/Impact.ttf",
        "/Library/Fonts/Impact.ttf",
        "/System/Library/Fonts/Supplemental/Impact.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ],
    "dark": [
        "C:/Windows/Fonts/ariblk.ttf",
        "/Library/Fonts/Arial Black.ttf",
        "/System/Library/Fonts/Supplemental/Arial Black.ttf",
        "/usr/share/fonts/truetype/msttcorefonts/Arial_Black.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ],
}


def font_path(style: str) -> str:
    for p in FONT_CANDIDATES[style]:
        if Path(p).exists():
            return p
    raise SystemExit(f"[ERROR] No encontré una fuente para el estilo '{style}'. Instala Impact o DejaVu.")


def wrap(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    lines: list[str] = []
    for paragraph in text.split("\n"):
        words = paragraph.split()
        line = ""
        for w in words:
            candidate = f"{line} {w}".strip()
            if draw.textlength(candidate, font=font) <= max_w or not line:
                line = candidate
            else:
                lines.append(line)
                line = w
        lines.append(line)
    return lines


def draw_text(img: Image.Image, t: Text, scale: float) -> None:
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = (int(v * scale) for v in t.box)
    if t.cover:
        cx0, cy0, cx1, cy1 = (int(v * scale) for v in t.cover)
        draw.rectangle((cx0, cy0, cx1, cy1), fill=t.cover_fill)

    content = t.text.upper() if t.style == "impact" else t.text
    path = font_path(t.style)
    pad = int(6 * scale)
    max_w, max_h = (x1 - x0) - 2 * pad, (y1 - y0) - 2 * pad

    size = int(t.max_size * scale)
    while size > 8:
        font = ImageFont.truetype(path, size)
        stroke = max(2, size // 11) if t.style == "impact" else 0
        lines = wrap(draw, content, font, max_w - 2 * stroke)
        line_h = int(size * 1.12)
        widest = max(draw.textlength(line, font=font) for line in lines) + 2 * stroke
        if len(lines) * line_h <= max_h and widest <= max_w:
            break
        size -= 2

    total_h = len(lines) * line_h
    if t.valign == "top":
        y = y0 + pad
    else:
        y = y0 + pad + (max_h - total_h) // 2

    fill = (255, 255, 255) if t.style == "impact" else (17, 17, 17)
    for line in lines:
        w = draw.textlength(line, font=font)
        if t.align == "left":
            x = x0 + pad + stroke
        else:
            x = x0 + pad + (max_w - w) / 2
        draw.text((x, y), line, font=font, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))
        y += line_h


# ---------------------------------------------------------------------------------------------
# Kiro con gorrito navideño
# ---------------------------------------------------------------------------------------------


def load_kiro_paths() -> tuple[str, list[tuple[float, float, float, float]]]:
    """Lee el cuerpo del fantasma desde el SVG oficial. Si no se puede, usa la copia embebida."""
    try:
        if not KIRO_SVG.exists():
            RAW.mkdir(parents=True, exist_ok=True)
            urllib.request.urlretrieve(KIRO_SVG_URL, KIRO_SVG)
        svg = KIRO_SVG.read_text(encoding="utf-8")
        import re

        paths = re.findall(r'<path d="([^"]+)" fill="white"', svg)
        body = max(paths, key=len) if paths else KIRO_BODY
        return body, list(KIRO_EYES)
    except Exception:
        return KIRO_BODY, list(KIRO_EYES)


def sample_path(d: str, n: int = 600) -> list[tuple[float, float]]:
    p = parse_path(d)
    pts = [p.point(i / n) for i in range(n + 1)]
    return [(c.real, c.imag) for c in pts]


def densify(points: list[tuple[float, float]], step: float) -> list[tuple[float, float]]:
    """Puntos cada `step` px a lo largo del contorno cerrado (para estampar el borde)."""
    out: list[tuple[float, float]] = []
    closed = points + [points[0]]
    for (x0, y0), (x1, y1) in zip(closed, closed[1:]):
        dist = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
        n = max(1, int(dist / step))
        out.extend((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n))
    return out


def kiro_sticker(height: int, rotate: float = 0.0) -> Image.Image:
    """Dibuja Kiro con gorro de Santa en alta resolución y lo reduce (antialiasing por supermuestreo)."""
    body_d, eyes = load_kiro_paths()
    # Lienzo en unidades del SVG, ampliado para que quepan el gorro y la borla.
    ox, oy, W, H = 230, 40, 860, 1010   # origen y tamaño del recorte
    ss = 2.0                            # supermuestreo
    img = Image.new("RGBA", (int(W * ss), int(H * ss)), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def tx(pt: tuple[float, float]) -> tuple[float, float]:
        return ((pt[0] - ox) * ss, (pt[1] - oy) * ss)

    body = [tx(p) for p in sample_path(body_d)]

    # Gorro de Santa: cono caído hacia la derecha + banda de piel + borla.
    cone = [tx(p) for p in [
        (372, 338), (420, 230), (500, 150), (610, 104), (730, 104), (840, 140), (930, 210),
        (985, 290), (1012, 372), (968, 362), (930, 300), (880, 262), (906, 328),
    ]]
    band = (tx((346, 286)), tx((928, 384)))
    pompom_c, pompom_r = tx((1012, 382)), 58 * ss

    # El borde se dibuja centrado en el trazo, así que solo la mitad queda por fuera.
    # 90 unidades del SVG dejan ~45 visibles: se lee incluso en stickers de 60 px.
    outline = int(90 * ss)
    red, white, fur_shadow = (215, 38, 61, 255), (255, 255, 255, 255), (222, 222, 230, 255)

    # 1) Contorno morado de todo el conjunto, para que se lea sobre fondos blancos u oscuros.
    # Pillow dibuja el `outline` de polygon/ellipse HACIA ADENTRO, y el relleno lo taparía.
    # Por eso el contorno es un trazo centrado en el borde (polígonos) o una figura ampliada.
    half = outline / 2
    for shape in (body, cone):
        d.polygon(shape, fill=KIRO_PURPLE)
        # Estampar discos a lo largo del borde da un contorno liso (d.line deja bordes con pelusa).
        for x, y in densify(shape, step=half / 3):
            d.ellipse((x - half, y - half, x + half, y + half), fill=KIRO_PURPLE)
    (bx0, by0), (bx1, by1) = band
    d.rounded_rectangle((bx0 - half, by0 - half, bx1 + half, by1 + half), radius=48 * ss + half, fill=KIRO_PURPLE)
    pr = pompom_r + half
    d.ellipse((pompom_c[0] - pr, pompom_c[1] - pr, pompom_c[0] + pr, pompom_c[1] + pr), fill=KIRO_PURPLE)

    # 2) Relleno real.
    d.polygon(body, fill=white)
    for cx, cy, rx, ry in eyes:
        (x, y) = tx((cx, cy))
        d.ellipse((x - rx * ss, y - ry * ss, x + rx * ss, y + ry * ss), fill=(0, 0, 0, 255))
    d.polygon(cone, fill=red)
    d.rounded_rectangle(band, radius=48 * ss, fill=white)
    # sombra suave de la piel para dar volumen
    d.rounded_rectangle((bx0, by0 + (by1 - by0) * 0.62, bx1, by1), radius=40 * ss, fill=fur_shadow)
    d.ellipse((pompom_c[0] - pompom_r, pompom_c[1] - pompom_r, pompom_c[0] + pompom_r, pompom_c[1] + pompom_r),
              fill=white)

    if rotate:
        img = img.rotate(rotate, resample=Image.BICUBIC, expand=True)
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    w = max(1, int(img.width * height / img.height))
    return img.resize((w, height), Image.LANCZOS)


# ---------------------------------------------------------------------------------------------
# Pipeline
# ---------------------------------------------------------------------------------------------


def template_path(m: Meme) -> Path:
    ext = Path(m.url).suffix or ".jpg"
    return TEMPLATES / f"{m.name}{ext}"


def ensure_template(m: Meme) -> Path:
    p = template_path(m)
    if not p.exists():
        TEMPLATES.mkdir(parents=True, exist_ok=True)
        print(f"[DESCARGA] {m.name} <- {m.url}")
        req = urllib.request.Request(m.url, headers={"User-Agent": "aws-cloud-wrapped-meme-builder"})
        with urllib.request.urlopen(req, timeout=60) as r:
            p.write_bytes(r.read())
    return p


def build(m: Meme, preview_dir: Path | None) -> Path:
    src = Image.open(ensure_template(m)).convert("RGB")
    # Trabajamos al doble de MAX_SIDE para textos nítidos, luego reducimos.
    work_side = MAX_SIDE * 2
    scale = work_side / max(src.size)
    img = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)

    for t in m.texts:
        draw_text(img, t, scale)

    sticker = kiro_sticker(int(m.kiro_h * scale), m.kiro_rot)
    img.paste(sticker, (int(m.kiro_at[0] * scale), int(m.kiro_at[1] * scale)), sticker)

    out_scale = MAX_SIDE / max(img.size)
    final = img.resize((round(img.width * out_scale), round(img.height * out_scale)), Image.LANCZOS)

    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f"{m.name}.webp"
    quality = WEBP_QUALITY
    while True:
        final.save(dest, "WEBP", quality=quality, method=6)
        kb = dest.stat().st_size / 1024
        if kb <= MAX_KB or quality <= 50:
            break
        quality -= 6

    if preview_dir:
        preview_dir.mkdir(parents=True, exist_ok=True)
        final.save(preview_dir / f"{m.name}.png")

    print(f"[OK] {dest.relative_to(ROOT).as_posix()}  {final.width}x{final.height}  {kb:.0f} KB (q={quality})")
    return dest


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera los memes AWS del Wrapped con Kiro navideño")
    parser.add_argument("--only", help="Nombre de un meme (ej. ec2-reserved)")
    parser.add_argument("--preview", action="store_true", help="Guarda PNG de revisión en raw_memes/preview/")
    args = parser.parse_args()

    selected = [m for m in MEMES if not args.only or m.name == args.only]
    if not selected:
        raise SystemExit(f"[ERROR] No existe el meme '{args.only}'. Opciones: {', '.join(m.name for m in MEMES)}")

    preview = RAW / "preview" if args.preview else None
    for m in selected:
        build(m, preview)
    print(f"Generados {len(selected)} memes en public/assets/memes/.")


if __name__ == "__main__":
    main()
