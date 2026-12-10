"""1.1.0 로비 화로·하늘길 바위(2026-12-10 Higgsfield gpt_image_2_6 초안 8장 → 본 생성 4장, 약 8크레딧):
투명 여백 자르기 → 긴 변 맞추기 → WebP. 사용: python -I scripts/process_art_110c.py <원본 폴더> <저장소 루트>
"""
import sys, os
from PIL import Image

OUT = {  # 원본 파일 → (저장 경로, 긴 변 px)
    '0-brazier.png': ('public/art/ui/lobby-brazier.webp', 256),
    '1-rock1.png': ('public/art/dungeon/dg-sky-rock-1.webp', 192),
    '2-rock2.png': ('public/art/dungeon/dg-sky-rock-2.webp', 192),
    '3-rock3.png': ('public/art/dungeon/dg-sky-rock-3.webp', 192),
}
src, root = sys.argv[1], sys.argv[2]
for f, (dst, long) in OUT.items():
    im = Image.open(os.path.join(src, f)).convert('RGBA')
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if box:
        im = im.crop(box)
    s = long / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    path = os.path.join(root, dst)
    im.save(path, 'WEBP', quality=88, method=6)
    print(dst, im.size, os.path.getsize(path))
