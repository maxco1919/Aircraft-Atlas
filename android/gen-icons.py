from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / 'public/icons/icon-512.png'

SIZES = {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
}

with Image.open(SOURCE) as icon:
    icon = icon.convert('RGBA')
    for folder, size in SIZES.items():
        out = ROOT / 'res' / folder / 'ic_launcher.png'
        out.parent.mkdir(parents=True, exist_ok=True)
        icon.resize((size, size), Image.LANCZOS).save(out, 'PNG')
        print(f'{folder}: {size}x{size}')
