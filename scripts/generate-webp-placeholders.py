import json
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMAGE_DIR = ROOT / 'public/images/planes'
IMAGE_DIR.mkdir(parents=True, exist_ok=True)

planes = json.loads((ROOT / 'src/data/aircraft.json').read_text(encoding='utf-8'))

sky = [(196, 216, 228), (214, 228, 232), (178, 202, 220), (222, 222, 208), (206, 214, 196)]
ink = (59, 99, 144)

font_path = Path('C:/Windows/Fonts/msyh.ttc')
font = ImageFont.truetype(str(font_path), 26) if font_path.exists() else ImageFont.load_default()
small_font = ImageFont.truetype(str(font_path), 16) if font_path.exists() else ImageFont.load_default()

rng = random.Random(20261130)

for i, plane in enumerate(planes):
    w, h = 640, 480
    top, bottom = sky[i % len(sky)], sky[(i + 2) % len(sky)]
    img = Image.new('RGB', (w, h), top)
    d = ImageDraw.Draw(img)

    # 天空渐变
    for y in range(h):
        t = y / h
        d.line(
            [(0, y), (w, y)],
            fill=(
                int(top[0] * (1 - t) + bottom[0] * t),
                int(top[1] * (1 - t) + bottom[1] * t),
                int(top[2] * (1 - t) + bottom[2] * t),
            ),
        )

    # 云
    for _ in range(3):
        cx, cy = rng.randint(60, 580), rng.randint(40, 150)
        rx, ry = rng.randint(50, 90), rng.randint(12, 22)
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(255, 255, 255))

    # 俯视飞机剪影
    cx, cy = w // 2, 250
    d.polygon([(cx - 36, cy + 50), (cx - 150, cy + 118), (cx - 150, cy + 144), (cx - 36, cy + 92)], fill=ink)
    d.polygon([(cx + 36, cy + 50), (cx + 150, cy + 118), (cx + 150, cy + 144), (cx + 36, cy + 92)], fill=ink)
    d.polygon([(cx - 32, cy + 138), (cx - 96, cy + 172), (cx - 96, cy + 188), (cx - 32, cy + 156)], fill=ink)
    d.polygon([(cx + 32, cy + 138), (cx + 96, cy + 172), (cx + 96, cy + 188), (cx + 32, cy + 156)], fill=ink)
    d.polygon(
        [
            (cx - 24, cy - 90), (cx + 24, cy - 90), (cx + 36, cy - 10),
            (cx + 36, cy + 160), (cx - 36, cy + 160), (cx - 36, cy - 10),
        ],
        fill=ink,
    )
    d.polygon([(cx - 24, cy - 90), (cx, cy - 140), (cx + 24, cy - 90)], fill=ink)
    d.ellipse([cx - 12, cy - 54, cx + 12, cy + 6], fill=(232, 238, 241))

    d.text((w // 2, 400), plane['name'], anchor='mm', font=font, fill=(30, 38, 30))
    d.text((w // 2, 440), f"{plane['year']} · 示意插图（待替换）", anchor='mm', font=small_font, fill=(90, 98, 84))

    out = IMAGE_DIR / f"{plane['id']}.webp"
    img.save(out, 'WEBP', quality=82)

print(f'已生成 {len(planes)} 张 WebP 占位图')
