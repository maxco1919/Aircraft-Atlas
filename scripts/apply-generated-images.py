"""把 AI 生成的原图裁掉右下角水印，统一转成 640×480 WebP。

生成顺序与 aircraft.json 的收录顺序一致，按修改时间配对即可。
"""
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / 'source-images/generated'
OUT = ROOT / 'public/images/planes'
OUT.mkdir(parents=True, exist_ok=True)

planes = json.loads((ROOT / 'src/data/aircraft.json').read_text(encoding='utf-8'))
files = sorted(GEN.glob('*.png'), key=lambda p: p.stat().st_mtime)

if len(files) != len(planes):
    raise SystemExit(f'图片数量 {len(files)} 与机型数量 {len(planes)} 不一致，请检查')

for plane, src in zip(planes, files):
    img = Image.open(src).convert('RGB')
    w, h = img.size
    # 裁掉底部 10%，去掉右下角「AI 生成」角标
    img = img.crop((0, 0, w, int(h * 0.90)))
    # 居中裁成 4:3 并缩放
    img = ImageOps.fit(img, (640, 480), method=Image.LANCZOS, centering=(0.5, 0.45))
    dest = OUT / f"{plane['id']}.webp"
    img.save(dest, 'WEBP', quality=84, method=6)
    print(f"{plane['id']:<24} <- {src.name}")

print(f'\n完成：{len(files)} 张 WebP 已写入 {OUT}')
