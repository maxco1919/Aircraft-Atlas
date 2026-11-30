from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/icons'
OUT.mkdir(parents=True, exist_ok=True)

SCALE = 4
SIZE = 512 * SCALE
BG = (59, 99, 144, 255)
CREAM = (244, 241, 232, 255)
DARK = (43, 60, 82, 255)


def draw_icon() -> Image.Image:
    img = Image.new('RGBA', (SIZE, SIZE), BG)
    d = ImageDraw.Draw(img)

    s = SCALE
    # 机翼
    d.polygon(
        [(220 * s, 300 * s), (96 * s, 372 * s), (96 * s, 400 * s), (220 * s, 344 * s)],
        fill=CREAM,
    )
    d.polygon(
        [(292 * s, 300 * s), (416 * s, 372 * s), (416 * s, 400 * s), (292 * s, 344 * s)],
        fill=CREAM,
    )
    # 尾翼
    d.polygon(
        [(224 * s, 392 * s), (156 * s, 428 * s), (156 * s, 446 * s), (224 * s, 412 * s)],
        fill=CREAM,
    )
    d.polygon(
        [(288 * s, 392 * s), (356 * s, 428 * s), (356 * s, 446 * s), (288 * s, 412 * s)],
        fill=CREAM,
    )
    # 机身
    d.polygon(
        [
            (232 * s, 150 * s), (280 * s, 150 * s), (292 * s, 232 * s),
            (292 * s, 404 * s), (220 * s, 404 * s), (220 * s, 232 * s),
        ],
        fill=CREAM,
    )
    # 机头
    d.polygon([(232 * s, 150 * s), (256 * s, 96 * s), (280 * s, 150 * s)], fill=CREAM)
    # 座舱
    d.ellipse([244 * s, 186 * s, 268 * s, 246 * s], fill=DARK)

    return img.resize((512, 512), Image.LANCZOS)


icon = draw_icon()
icon512 = icon.resize((512, 512), Image.LANCZOS)
icon512.save(OUT / 'icon-512.png', 'PNG')
icon512.resize((192, 192), Image.LANCZOS).save(OUT / 'icon-192.png', 'PNG')
icon512.resize((96, 96), Image.LANCZOS).save(OUT / 'apple-touch-icon.png', 'PNG')
print('已生成 icon-192.png / icon-512.png / apple-touch-icon.png')
