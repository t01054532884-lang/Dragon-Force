"""필살기 6종(옐로·윈드·스틸·크림슨·미러·크로노) 전장 연출 그림 처리(1.0.7, 관리자팀 승인 12/4).
drafts/ult6/final/<드래곤>-<이름>.png(Higgsfield 투명 PNG) → 여백 잘라 크기 맞춰 public/art/ult/fx6/ultx-<드래곤>-<이름>.webp
"""
import os
from PIL import Image
SRC = os.environ.get('ULT6_SRC', 'drafts/ult6/final')
OUT = 'public/art/ult/fx6'
# 긴 변 기준 크기(화면 720 폭에서 쓰는 크기에 맞춤)
SIZE = {'bolt': 512, 'orb': 256, 'tornado': 512, 'leaf': 96, 'sword': 256, 'sparks': 256, 'crescent': 768, 'aura': 640,
        'shard': 192, 'prism': 640, 'clock': 512, 'gear': 256, 'crack': 512}
os.makedirs(OUT, exist_ok=True)
total = 0
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.png') or f == 'sheet.png': continue
    name = f[:-4]; kind = name.split('-', 1)[1]
    im = Image.open(os.path.join(SRC, f)).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    s = SIZE[kind] / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    out = f'{OUT}/ultx-{name}.webp'
    im.save(out, 'WEBP', quality=88, method=6)
    total += os.path.getsize(out)
    print(name, im.size, os.path.getsize(out))
print('total', total)
