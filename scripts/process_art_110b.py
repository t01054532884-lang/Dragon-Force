"""1.1.0 도형 → 그림 36장(Higgsfield 본 생성) 처리: 투명 여백 자르기 → 긴 변 크기 맞추기 → WebP.
전투 물건은 화면 크기의 약 2배로 저장하고, 게임이 읽을 때 원래 도형 크기로 다시 그린다(src/battleArt.ts).
사용: python -I scripts/process_art_110b.py <원본 폴더(00-xx.png)> public/art/b110
"""
import sys, os
from PIL import Image

LONG = {  # 파일 이름 뒷부분 → 긴 변(px)
    'rl-wheel-rim': 640, 'rl-slice-ice': 320, 'rl-slice-snow': 320, 'rl-pointer': 192, 'rl-hub': 192,
    'sk-board-frame': 640, 'sk-cell': 224, 'sk-cell-main': 256, 'sk-banner': 720,
    'item-box': 112, 'item-magnet': 112, 'item-potion': 112, 'item-shield': 112,
    'gem-small': 64, 'gem-medium': 80, 'gem-large': 112, 'coin': 64,
    'ui-bar-frame': 512, 'ui-bar-fill': 512, 'ui-tab': 384, 'ui-alert-dot': 96, 'ui-close': 128,
    'bolt-lightning': 112, 'bolt-poison': 112, 'bolt-light': 112, 'bolt-dark': 112, 'bolt-rock': 112,
    'bolt-wind': 112, 'bolt-water': 112, 'bolt-crescent': 112, 'e-shot': 64, 'e-orb': 96,
    'fx-scale-aegis': 256, 'fx-petrify-beam': 512, 'dg-gauge-frame': 512, 'dg-needle': 192,
}
src, out = sys.argv[1], sys.argv[2]
for f in sorted(os.listdir(src)):
    if not f.endswith('.png') or f.startswith('contact'):
        continue
    name = f[3:-4]
    if name not in LONG:
        print('skip', f); continue
    im = Image.open(os.path.join(src, f)).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v > 8 else 0)
    box = a.getbbox()
    if box:
        im = im.crop(box)
    s = LONG[name] / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    dst = os.path.join(out, name + '.webp')
    im.save(dst, 'WEBP', quality=88, method=6)
    print(name, im.size, os.path.getsize(dst))
